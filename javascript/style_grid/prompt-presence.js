/**
 * Style Grid host — which styles the prompt text still holds (pure: no DOM, no state).
 * Used by handlers/prompt-sync.js to keep the selection in step with hand edits.
 */
"use strict";

import {
    splitTopLevelCommas,
    stripParenLayers,
    parseSegmentToTagged,
} from "./prompt-utils.js";

var WRAP_MARK = "{prompt}";

/** Comparable form of one prompt segment: weight and paren layers dropped, case folded. */
function tagKey(segment) {
    var parsed = parseSegmentToTagged(segment);
    if (!parsed) return "";
    return stripParenLayers(parsed.tag).replace(/\s+/g, " ").trim().toLowerCase();
}

function tagKeySet(text) {
    var keys = new Set();
    splitTopLevelCommas(text || "").forEach(function (seg) {
        var k = tagKey(seg);
        if (k) keys.add(k);
    });
    return keys;
}

function isWrapTemplate(template) {
    return !!template && template.indexOf(WRAP_MARK) !== -1;
}

/** Prefix/suffix of a {prompt} template, trimmed the same way stripWrapOrTagsFromText trims them. */
function wrapParts(template) {
    var parts = template.split(WRAP_MARK);
    return {
        prefix: (parts[0] || "").replace(/,\s*$/, "").trim(),
        suffix: (parts[1] || "").replace(/^,\s*/, "").trim(),
    };
}

function startsWithPart(text, part) {
    return !!part && text.indexOf(part) === 0;
}

function endsWithPart(text, part) {
    return !!part && text.length >= part.length &&
        text.lastIndexOf(part) === text.length - part.length;
}

/** Tags of a template, the {prompt} slot left out. */
function templateKeys(template) {
    var keys = tagKeySet(template || "");
    keys.delete(WRAP_MARK);
    return keys;
}

/**
 * Whether the whole template is in the text: every tag, or for a {prompt} template
 * both its prefix and its suffix. null when the template gives nothing to look for.
 */
function templateFullyPresent(text, textKeys, template) {
    if (!template) return null;
    if (isWrapTemplate(template)) {
        var wp = wrapParts(template);
        if (!wp.prefix && !wp.suffix) return null;
        var t = String(text || "").trim();
        return (!wp.prefix || startsWithPart(t, wp.prefix)) &&
            (!wp.suffix || endsWithPart(t, wp.suffix));
    }
    var keys = templateKeys(template);
    if (keys.size === 0) return null;
    var all = true;
    keys.forEach(function (k) {
        if (!textKeys.has(k)) all = false;
    });
    return all;
}

/**
 * Whether any part of what the template added is still in the text. null when the
 * template gives nothing to look for (e.g. every tag was already in the prompt on apply).
 */
function templateAnyPresent(text, textKeys, template, isWrap) {
    if (!template) return null;
    if (isWrap) {
        var wp = wrapParts(template);
        if (!wp.prefix && !wp.suffix) return null;
        var t = String(text || "").trim();
        return startsWithPart(t, wp.prefix) || endsWithPart(t, wp.suffix);
    }
    var keys = templateKeys(template);
    if (keys.size === 0) return null;
    var any = false;
    keys.forEach(function (k) {
        if (textKeys.has(k)) any = true;
    });
    return any;
}

/** Prompt text read once per check: raw strings plus their tag keys. */
function promptContext(prompt, negative) {
    return {
        prompt: prompt || "",
        negative: negative || "",
        promptKeys: tagKeySet(prompt || ""),
        negativeKeys: tagKeySet(negative || ""),
    };
}

/** A style is in the text when all of its positive and negative parts are. */
function styleFullyPresent(style, ctx) {
    var pos = templateFullyPresent(ctx.prompt, ctx.promptKeys, style.prompt || "");
    var neg = templateFullyPresent(ctx.negative, ctx.negativeKeys, style.negative_prompt || "");
    if (pos === null && neg === null) return false;
    return pos !== false && neg !== false;
}

/**
 * An applied record (state.applied value) stays selected while anything it added to the
 * positive prompt is still there. The negative side decides only for styles that added
 * nothing positive: shared negatives (lowres, tripod) would keep every style alive.
 * Records with nothing to look for stay selected.
 */
function appliedRecordPresent(record, ctx) {
    var pos = record.wrapTemplate
        ? templateAnyPresent(ctx.prompt, ctx.promptKeys, record.wrapTemplate, true)
        : templateAnyPresent(ctx.prompt, ctx.promptKeys, record.prompt || "", false);
    if (pos !== null) return pos;
    var neg = record.negWrapTemplate
        ? templateAnyPresent(ctx.negative, ctx.negativeKeys, record.negWrapTemplate, true)
        : templateAnyPresent(ctx.negative, ctx.negativeKeys, record.negative || "", false);
    return neg !== false;
}

function styleKeys(style) {
    return {
        pos: templateKeys(style.prompt || ""),
        neg: templateKeys(style.negative_prompt || ""),
    };
}

function isSubset(a, b) {
    var ok = true;
    a.forEach(function (k) {
        if (!b.has(k)) ok = false;
    });
    return ok;
}

/** True when b holds all of a's tags on both sides and more on at least one. */
function strictlySubsumes(b, a) {
    if (!isSubset(a.pos, b.pos) || !isSubset(a.neg, b.neg)) return false;
    return a.pos.size < b.pos.size || a.neg.size < b.neg.size;
}

function normalizeSource(source) {
    return String(source || "").replace(/\\/g, "/");
}

/**
 * Catalog styles whose text is fully in the prompt and that are not selected yet.
 *
 * opts.sourceFile  active pack (normalized path) or empty for all packs. With all
 *                  packs, a name found in more than one pack is skipped: which one
 *                  the user meant is unknown.
 * opts.isSelected  (style) => boolean
 * opts.selected    selected catalog styles; a found style whose tags are a strict
 *                  part of a selected (or another found) style is dropped.
 */
function detectPresentStyles(catalog, ctx, opts) {
    var sourceFile = normalizeSource(opts.sourceFile);
    var isSelected = opts.isSelected || function () { return false; };
    var found = (catalog || []).filter(function (s) {
        if (sourceFile && normalizeSource(s.source_file || s.source) !== sourceFile) return false;
        if (isSelected(s)) return false;
        return styleFullyPresent(s, ctx);
    });

    if (!sourceFile) {
        var sourcesByName = {};
        found.forEach(function (s) {
            var name = s.name;
            if (!sourcesByName[name]) sourcesByName[name] = new Set();
            sourcesByName[name].add(normalizeSource(s.source_file || s.source));
        });
        found = found.filter(function (s) { return sourcesByName[s.name].size === 1; });
    }

    var pool = found.concat(opts.selected || []).map(function (s) {
        return { style: s, keys: styleKeys(s) };
    });
    return found.filter(function (s, i) {
        var mine = pool[i].keys;
        for (var j = 0; j < pool.length; j++) {
            if (j !== i && strictlySubsumes(pool[j].keys, mine)) return false;
        }
        return true;
    });
}

/** Removes every segment whose tag key is one of the template's tags (order-independent unapply). */
function removeTemplateTags(text, template) {
    var drop = templateKeys(template);
    if (drop.size === 0) return text;
    return splitTopLevelCommas(text || "").filter(function (seg) {
        return !drop.has(tagKey(seg));
    }).join(", ");
}

export {
    tagKey,
    tagKeySet,
    promptContext,
    styleFullyPresent,
    appliedRecordPresent,
    detectPresentStyles,
    removeTemplateTags,
};
