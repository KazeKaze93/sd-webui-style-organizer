/**
 * Style Grid host — keeps the selection and the wildcard chips in step with the prompt
 * text when it changes outside Style Grid (typing, paste, infotext, other extensions).
 *
 * Polls instead of listening to "input": Gradio sets the textarea from Python
 * (send-to-txt2img, paste infotext) without firing input events.
 */
"use strict";

import { state, styleIdentityKey } from "../state.js";
import { qs, syncSelectionChrome } from "../render.js";
import {
    promptContext,
    appliedRecordPresent,
    detectPresentStyles,
} from "../prompt-presence.js";
import { syncWildcards } from "./wildcards.js";
import { postToFrame } from "../post-message.js";

var POLL_MS = 250;
var TABS = ["txt2img", "img2img"];

/** Per tab: text last reconciled, and text seen on the previous tick (changes settle first). */
var lastText = {};
var pendingText = {};
var timer = null;

function readTab(tab) {
    var promptEl = qs("#" + tab + "_prompt textarea");
    var negEl = qs("#" + tab + "_neg_prompt textarea");
    if (!promptEl || !negEl) return null;
    return {
        prompt: promptEl.value || "",
        negative: negEl.value || "",
        hostPrompt: promptEl.__sgHostValue,
        hostNegative: negEl.__sgHostValue,
        els: [promptEl, negEl],
    };
}

/** The write marks are one-shot: a later hand edit back to the same text is a hand edit. */
function settle(tab, text) {
    lastText[tab] = { prompt: text.prompt, negative: text.negative };
    pendingText[tab] = null;
    text.els.forEach(function (el) { delete el.__sgHostValue; });
}

/** Every changed field holds what Style Grid wrote last: its own handlers already synced. */
function isHostWrite(text, last) {
    return (text.prompt === last.prompt || text.prompt === text.hostPrompt) &&
        (text.negative === last.negative || text.negative === text.hostNegative);
}

function sameText(a, b) {
    return !!a && !!b && a.prompt === b.prompt && a.negative === b.negative;
}

function catalogStyles(tab) {
    var seen = {};
    var out = [];
    Object.values((state[tab] && state[tab].categories) || {}).forEach(function (styles) {
        (styles || []).forEach(function (s) {
            var key = styleIdentityKey(s.name, s.source_file || s.source || "");
            if (seen[key]) return;
            seen[key] = true;
            out.push(s);
        });
    });
    return out;
}

function catalogStyleFor(catalogByKey, key, record) {
    return catalogByKey[key] || {
        name: record ? record.name : key,
        source_file: record ? record.source_file || "" : "",
        prompt: record ? record.wrapTemplate || record.prompt || "" : "",
        negative_prompt: record ? record.negWrapTemplate || record.negative || "" : "",
        category: "OTHER",
    };
}

function dropSelection(st, key) {
    st.applied.delete(key);
    st.selected.delete(key);
    st.appliedNestOrder = (st.appliedNestOrder || []).filter(function (k) { return k !== key; });
    st.selectedOrder = (st.selectedOrder || []).filter(function (k) { return k !== key; });
}

function addDetected(st, style) {
    var key = styleIdentityKey(style.name, style.source_file || style.source || "");
    var pos = style.prompt || "";
    var neg = style.negative_prompt || "";
    var posWrap = pos.indexOf("{prompt}") !== -1;
    var negWrap = neg.indexOf("{prompt}") !== -1;
    // Same record shape as applyStyleImmediate; the text is already in the prompt,
    // so ✕ strips all of the style's tags.
    st.applied.set(key, {
        prompt: posWrap ? null : pos,
        negative: negWrap ? null : neg,
        wrapTemplate: posWrap ? pos : null,
        negWrapTemplate: negWrap ? neg : null,
        originalPrompt: posWrap ? "" : null,
        originalNeg: negWrap ? "" : null,
        source_file: style.source_file || "",
        name: style.name,
    });
    st.selected.add(key);
    st.appliedNestOrder = (st.appliedNestOrder || []).concat([key]);
    st.selectedOrder = (st.selectedOrder || []).concat([key]);
}

/** Re-sends the whole selection: the iframe has no message for removing one style. */
function postSelection(tab, catalogByKey) {
    var frame = document.getElementById("sg-frame-" + tab);
    if (!frame || !frame.contentWindow) return;
    var st = state[tab];
    postToFrame(frame, { type: "SG_CLEAR_SELECTION" });
    (st.selectedOrder || []).forEach(function (key) {
        if (!st.selected.has(key)) return;
        postToFrame(frame, {
            type: "SG_STYLE_APPLIED",
            style: catalogStyleFor(catalogByKey, key, st.applied.get(key)),
        });
    });
}

function reconcileTab(tab, text) {
    var st = state[tab];
    if (!st || !st.applied || !st.selected) return;
    var ctx = promptContext(text.prompt, text.negative);
    var changed = false;

    // 1. Styles whose added text is all gone leave the selection.
    Array.from(st.applied.keys()).forEach(function (key) {
        if (!appliedRecordPresent(st.applied.get(key), ctx)) {
            dropSelection(st, key);
            changed = true;
        }
    });

    // 2. Catalog styles whose whole text is in the prompt join it.
    var catalog = catalogStyles(tab);
    var catalogByKey = {};
    catalog.forEach(function (s) {
        catalogByKey[styleIdentityKey(s.name, s.source_file || s.source || "")] = s;
    });
    if (catalog.length) {
        var selectedStyles = [];
        st.selected.forEach(function (key) {
            if (catalogByKey[key]) selectedStyles.push(catalogByKey[key]);
        });
        detectPresentStyles(catalog, ctx, {
            sourceFile: st.selectedSourceFile || "",
            isSelected: function (s) {
                return st.selected.has(styleIdentityKey(s.name, s.source_file || s.source || ""));
            },
            selected: selectedStyles,
        }).forEach(function (s) {
            addDetected(st, s);
            changed = true;
        });
    }

    if (changed) {
        syncSelectionChrome(tab);
        postSelection(tab, catalogByKey);
    }
    // After SG_CLEAR_SELECTION too: it empties the iframe's wildcard chips.
    syncWildcards(tab);
}

function tick() {
    TABS.forEach(function (tab) {
        var text = readTab(tab);
        if (!text) return;
        if (!lastText[tab]) {
            // First sight: take the text as the baseline, nothing to reconcile against.
            settle(tab, text);
            return;
        }
        if (sameText(text, lastText[tab])) {
            pendingText[tab] = null;
            return;
        }
        if (isHostWrite(text, lastText[tab])) {
            settle(tab, text);
            return;
        }
        if (!sameText(text, pendingText[tab])) {
            // Still changing (typing): wait one more tick.
            pendingText[tab] = { prompt: text.prompt, negative: text.negative };
            return;
        }
        settle(tab, text);
        reconcileTab(tab, text);
    });
}

function startPromptSync() {
    if (timer) return;
    timer = setInterval(tick, POLL_MS);
}

export {
    reconcileTab,
    startPromptSync,
};
