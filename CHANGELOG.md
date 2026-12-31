# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [5.7.1] - 2026-12-31

### Fixed

- **The grid opens with `--data-dir`**: with the extensions kept outside the WebUI's folder the panel stayed empty.
- With `--gradio-auth`, reading styles, presets and backups asks for the WebUI login too, as writing already did.

## [5.7.0] - 2026-12-04

### Added

- **Prompt on hover** ([#109](https://github.com/KazeKaze93/sd-webui-style-organizer/issues/109)): a **Show prompt on hover** switch in the header, off by default. When on, resting on a tile (or reaching it with the keyboard) shows a card with the style's name, pack, the start of its prompt and of its negative prompt; in the gallery it opens under the tile. Escape hides the card before it closes the panel. The choice is remembered in this browser.

### Fixed

- **Header at narrow panel widths:** below 800 px the Show prompt on hover switch is a checkbox item in the **⋯ More** menu, so the source dropdown is no longer covered by the search field (it was at the 600 px minimum width in the LoRA view).
- **Keys in the style editor** ([#114](https://github.com/KazeKaze93/sd-webui-style-organizer/issues/114)): pressing Space while editing a style toggled that style's selection and added or removed its prompt, and the arrow, Home and End keys did not move the text cursor in the editor fields. Keys typed in the editor no longer reach the grid's keyboard navigation.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs, presets and favorites are unchanged.

## [5.6.0] - 2026-11-29

### Added

- **Chips follow the prompt:** edit, erase or paste the prompt by hand, or bring it in with Send to txt2img or pasted infotext, and the selection tray follows within a moment. A style leaves the selection when all the tags it added to the positive prompt are gone. A style from the active pack joins it when its whole text, positive and negative, is in the prompt; with All Sources, a name found in more than one pack is not picked up, and a match that is part of a larger one is left out. Wildcard chips follow the `{sg:…}` tokens in the text.

### Changed

- **img2img source:** img2img uses the txt2img source until you pick one in the img2img panel (All Sources counts as a pick). Before, img2img stayed on All Sources and `{sg:…}` wildcards there drew same-named styles from every pack.
- **Wildcard chips for one style** show its name: `accessory: Bangles Stacked` instead of `accessory (1)`, so several of them in one category can be told apart.

### Fixed

- **✕ and reorder on a style whose tags are no longer side by side** in the prompt: ✕ left the text in place and reorder added it a second time. The tags are now removed one by one.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs, presets and favorites are unchanged. Styles from the active pack whose text you type by hand now show as selected, single-tag styles included (Girl, whose prompt is `1girl`, is selected whenever `1girl` is in the prompt).

## [5.5.0] - 2026-11-23

### Added

- **Gallery view:** a Grid / Gallery switch in the header. Gallery tiles show each style's preview with its name; selecting, favorites, the style menu and arrow keys work as in the grid. The choice is remembered in this browser.
- **Long names on grid tiles:** tiles stay one line high. Hovering a tile whose name is cut off, or reaching it with Tab or the arrow keys, shows the whole name on top of its neighbours without moving the grid; a name wider than the grid wraps. Clicks still go to the tile underneath. The gallery and the slice mode do not expand tiles.
- **Style dialogs inside the panel:** New style, Edit (including a new name), Duplicate, Move to category and Delete open in the panel. A renamed style keeps its thumbnail, favorite and preset entries.
- **Presets as cards:** the Presets view shows each set with its styles and wildcards (missing styles are marked), an **Apply** or **Applied · Remove** button and a ⋯ menu with Rename… and Delete…. The last tile saves the current selection as a new set.
- **Conflicts popover:** the amber **N conflicts** chip in the selection tray lists each pair of selected styles whose negative prompt removes the other's tags, with **Remove** for either style or **Keep both**.
- **Preview progress in the panel:** a category batch (**Generate previews…**) shows its progress in the category header and in the line at the bottom of the sidebar, with **Skip** and **Cancel**, then the result. A single preview shows a spinner on its tile. The separate progress window is gone.
- **Empty views explain themselves:** no styles, no favorites, no LoRAs, or nothing matching the search, source or category, each with the next step (Import CSV…, Clear search, Show all categories…).
- **Panel window:** resize it from any edge; its size and position are remembered.

### Changed

- **One-row header:** source, search, Grid / Gallery, **Clear prompts and selection**, New style, ⋯ More (Import / Export…, Backup & restore…), Fullscreen and Close. Compact mode and Expand / Collapse all are gone; each category still collapses on its own.
- **Category menu:** right-click a category in the sidebar (or press Shift+F10 on it) for Random, Shuffle, Pick styles… and Generate previews…. The line at the bottom of the sidebar shows the hint. Category headers in the grid no longer open a menu.
- **Slice bar:** "Wildcard from CATEGORY", a Random / Shuffle switch that keeps the picked styles, the picked count, then Select all, Clear, Cancel and Add wildcard.
- **Selection tray:** drag chips to reorder them; the tray has a height limit and its own Clear.
- **Style menu:** the style's name and pack on top, shorter item labels. In the gallery, ★ and ⋯ appear on a tile when you hover it.
- **Opening the panel** no longer puts keyboard focus on the first card, which showed a focus ring on the first open. Arrow keys work after one Tab or a click into the grid.

### Removed

- **Recent** view and the preview popup on hover. `recent.json` is still included in backups and exports.

### Fixed

- **Style Grid routes missing on reForge ("Not Found"):** write-route protection no longer adds an HTTP middleware while the server is running; on reForge that could leave every `/style_grid` route unregistered. The same checks now run on each write route.
- **Console SyntaxError on every Gradio page load:** removed legacy `javascript/sg_prompt_utils.js`, which used an ESM `import` while Forge injects top-level `*.js` as classic scripts (`Cannot use import statement outside a module`). Prompt helpers still load through `style_grid.mjs` → `main.js` → `prompt-utils-bridge.js`.
- **Previews of same-named styles:** generating a preview for a name that exists in several packs took the prompt of the last pack and saved the image there. It now uses the pack of the style you chose. Previews made under the wrong pack stay on disk; generate them again.
- **Presets with same-named styles:** a preset counts as applied only when the styles of its own packs are selected, and its members resolve to the exact pack when the name is shared.
- **Fewer library downloads:** the style library is loaded once per panel (was twice), once per change of a CSV file (was up to four times with both tabs) and once per Refresh or style rename (was twice).
- **Cancel during a preview batch** now ends the batch as cancelled, also in the short pause between styles.
- **Sticky category header** no longer covers the top of the first row of cards.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs, presets and favorites are unchanged. The Recent list is no longer shown.

## [5.4.2] - 2026-10-28

### Fixed

- **Updates take effect without a hard refresh:** the browser no longer keeps old copies of Style Grid's page scripts after an update. Before, the panel could keep running the previous version until you pressed Ctrl+F5.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged. Style Grid's page scripts are now served from `/style_grid/host/`.

## [5.4.1] - 2026-10-28

### Fixed

- **Thumbnails of same-named packs:** two packs with the same file name in different folders (for example a copy of a sample pack in `styles/` or next to `styles.csv`) no longer share one thumbnail. Existing thumbnails are linked to the new file names once at startup and the old files are kept. On NTFS and most Linux file systems a link takes no extra disk space; elsewhere the file is copied. Styles whose content differs between such packs generate their thumbnail again once.
- **Thumbnail list with large libraries:** pack folders are resolved once per request instead of once per style.
- **Sticky category header:** the header now sits on the top edge of the grid; cards no longer show above or under it while scrolling.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged. Folder size tools may count linked thumbnail files twice.

## [5.4.0] - 2026-10-28

### Added
- **Paired negatives:** a `{sg:…}` / `{sgd:…}` token in the positive prompt always adds the picked style’s negative prompt to the same image’s negative (after your text, in token order). The same token in the negative box reuses the positive pick, hires fix reuses both, and a negative tag that is also in the expanded positive is dropped. Infotext gains `Style Grid styles`. If your packs have noisy negative prompts, your images will change.
- **Backup and restore:** a backup now also contains `category_order.json`, `favorites.json` and `recent.json` next to your CSVs and `presets.json`; thumbnails are optional. **Restore** in the Backup / Restore window makes a safety snapshot of the current state first. API: `GET /style_grid/backups`, `POST /style_grid/restore`, optional `include_thumbnails` on `POST /style_grid/backup`.
- **Export / Import** include favorites and recent lists.
- **Crash recovery screen:** if the panel fails to render it shows a Reload button and a collapsible Details section instead of a blank area.

### Changed
- **Wildcard tokens:** the `sg` and `sgd` prefix is now case-insensitive, so `{SG:BODY}` and `{SGD:BODY}` work the same as the lowercase form. This matches the ComfyUI version, so prompts move between the two without edits.
- **Wildcards:** unknown or empty `{sg:…}` / `{sgd:…}` tokens are now stripped with a warning after nested resolution passes, instead of being left as raw text in the prompt. Empty style fields also resolve to an empty string (token not kept).
- **Random wildcards follow the seed:** `{sg:…}` picks are now drawn from the image seed, so a fixed seed repeats them (before: a new pick on every run).
- **Empty slices:** a slice such as `{sg:body:Name}` that matches no style now resolves to nothing instead of picking from the whole category, with a warning in the WebUI console.
- **Pack filter without silent fallback:** when the selected pack cannot be found, wildcards no longer pick from the whole library; the WebUI console shows a warning.
- **Favorites and Recent** are stored by the server in the Style Grid folder of the WebUI user data directory instead of browser localStorage. Older browser data is moved over once.
- **Stable pack ids:** packs are identified as `styles/<file>`, `samples/<file>`, `webui/<file>` or `shared/<folder>/<file>` instead of full disk paths, so favorites, Recent, presets and thumbnails stay linked after the WebUI folder is moved or renamed. Existing data is updated once at startup and nothing is deleted. A favorite whose name exists in several packs with identical content is starred in each; names whose content differs between packs are listed once in a notice so you can star the right pack.
- **Import:** styles whose names already exist are skipped and listed in a notice; the rest are imported.
- **Usage counters removed:** `usage.json` is no longer written or backed up.

### Fixed
- **Clear button:** Clear now empties both the positive and the negative prompt fields completely. Previously text you typed yourself was left behind.
- **Batch generation with wildcards:** `{sg:...}` and `{sgd:...}` tokens are now expanded once per batch instead of once per image. All images in a batch share the same picks, and different batches still differ. This fixes `RuntimeError: The expanded size of the tensor ... must match the existing size` on reForge when batch size is greater than 1. Batch size 1 behaves exactly as before, and the same seed still gives the same picks.
- **Hires fix:** in batches whose prompts differ per image, the hires pass now mirrors each image's own first-pass result.
- **Same file name in two folders:** editing, renaming and deleting a style now always target the pack it came from. An action that could match several packs by name shows a notice instead of picking one.
- **Selected pack after reload:** the pack chosen in the panel applies to generation right after a page reload, without reopening the panel.
- **Restore:** only style CSVs, data files and thumbnails are written back; anything else found in a snapshot is skipped.
- **Thumbnails:** the generation queue is limited, finished jobs are cleaned up, and oversized uploads are rejected before decoding.
- **Delete** reports "not found" when no row was removed.
- **Style Grid styles infotext** uses the correct index for each image in a batch.
- **Slice selection** shows the card grid with the right number of columns.
- **Faster panel open:** the catalog is loaded once per open and cached styles are no longer modified in place.
- Stricter checks on messages between the panel and the page.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged and still read from the WebUI folder. Style Grid data now lives in the WebUI user data directory.

## [5.3.0] - 2026-10-14

### Changed
- **Full keyboard navigation** (Tab into the grid, arrow keys, Home/End, Page Up/Down, Enter or Space to select, works across thousands of styles).
- **Context menus from the keyboard** (menu key or Shift+F10, arrow keys inside).
- **Escape does the right thing** (closes only the topmost layer, then clears the search, and only then closes the panel; no longer closes the panel on top of an open editor).
- **Dialogs keep focus** (Tab stays inside, focus returns when they close).
- **Visible focus ring** for keyboard users; mouse use looks as before.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged.

## [5.2.0] - 2026-10-13

### Changed
- **Much faster with big libraries** (5,000 styles: opens in about 0.4 s instead of 6.9 s, select/search respond in about 40 ms, only visible rows are rendered).
- **Smooth scrolling** with sticky category headers.
- **Intended font restored** (sans instead of serif fallback).
- **Selection dot is back** (instead of the check badge).
- **Cleaner cards** (the small usage counter under style names is gone, card rows keep an even gap).
- **Context menus stay on screen** (card menus and the source picker no longer get cut off at the panel edge).

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged, no thumbnail regeneration.

## [5.1.0] - 2026-10-11

### Changed
- **Follows your WebUI theme (light/dark):** no flash on open.
- **Higher contrast** for secondary text, notifications, and category colors.
- **Clearer selection** with a check badge and favorite star on the tile.
- **Conflicts on click:** conflict cues surface when you select a style.
- **Honest toolbar:** Compact/Expand-Collapse state and Fullscreen/Close labels match what the controls do.
- **Visible feedback** for copy, backup, export, duplicate, and import.
- **Helpful empty results** with one-click resets when nothing matches.
- **Reduced motion** respects the system preference.

### Fixed
- **Category drag-and-drop reordering** fixed.
- **Backup button** rejected by the server.

### Removed
- **Remove preview** in the card menu.

Compatibility: AUTOMATIC1111 1.1.0+, Forge, reForge; style packs unchanged, no thumbnail regeneration.

### Changed
- **Host `events.js` split by feature:** thin wiring in `javascript/style_grid/events.js`; handlers under `javascript/style_grid/handlers/` (wildcards, apply, panel, thumbnails, forge-tabs, iframe). Import-only move; no behavior change.
- **Minimum host version documented:** README + this changelog note that Style Grid requires WebUI/Forge builds that load `javascript/*.mjs` as ES modules — A1111 **≥ 1.1.0** (introduced in [`b90cad7f`](https://github.com/AUTOMATIC1111/stable-diffusion-webui/commit/b90cad7f3136bbe04efeee2a00e95d0cc6ce1a4a), merged [`e15c4f31`](https://github.com/AUTOMATIC1111/stable-diffusion-webui/commit/e15c4f31e3ec0d2d979832dede0f9b34f4631c7a) / PR [#8042](https://github.com/AUTOMATIC1111/stable-diffusion-webui/pull/8042); first tag `v1.1.0`). Forge/reForge: same loader from first Forge commit (A1111 ~1.7.0 base; no separate Forge `.mjs` change). Corrects the earlier imprecise **1.0.0+** claim (`v1.0.0` was never tagged; `v1.0.0-pre` lacks `.mjs`).

### Security
- **Persistence hardening:** wrong-shape JSON object maps (non-object values) raise `CorruptDataError` like parse failures; `load_presets` never rewrites disk (legacy normalize is in-memory only). Per-file reentrant locks wrap presets / usage / CSV load→modify→save cycles.
- **Write-route hardening:** mutating Style Grid routes always require `Content-Type: application/json` (blocks simple cross-site form CSRF on localhost). Localhost-only binds also require `Host` ∈ `localhost` / `127.0.0.1` / `[::1]` with the server port (DNS rebinding). Under `--listen` / `--share` / ngrok, requests need a per-session `X-StyleGrid-Token` (injected into Gradio/iframe HTML). With `--gradio-auth`, `GET /style_grid/ui` and mutating routes require a Gradio session cookie (`access-token` / `access-token-unsecure` on Gradio 3.x; newer builds may use `access-token-<id>`). Gradio only Depends-protects its own routes, so Style Grid re-checks the same cookies via `stylegrid/gradio_session.py` (anonymous or garbage token → **401**; login → **200**). `--share` without `--gradio-auth` logs a warning that write routes are reachable by anyone with the share link.

### Fixed
- **Rename preserves extra CSV columns:** `rename_style_in_csv` keeps trailing cells beyond the five canonical fields (same contract as save); only the name cell is replaced.
- **Corrupt `presets.json` no longer wiped on save:** unreadable or invalid presets raise `CorruptDataError` / HTTP **409** `corrupt_data` instead of treating the file as empty and overwriting it. The UI shows a blocking banner with the file path and `.bak` location and disables preset save/rename/delete until restored. Writes use atomic tmp→bak-rotation→replace (keeps last 3 backups).
- **Thumbnail identity:** on-disk thumbnails and host `sg_thumb_v_*` / `SG_THUMB_DONE` version maps use **`(source file, name)`**. Legacy name-only thumbnail files migrate automatically when the name is unique across loaded packs; ambiguous UNIVERSAL duplicates are left for regeneration (not guessed).

### Added
- **`stylegrid/safe_persistence.py`:** shared atomic JSON/CSV writer (`write_atomic`), corrupt-data load guards, and safe `out_dir` checks (kept in sync with the ComfyUI custom-node and csv-script copies).

### Added
- **Vitest UI suite:** `cd ui && npm test` (Vitest 5) covers `wildcardSlice` compact/resolve/chip-count (`wildcardSlice.test.ts`) and Python parity (`wildcardSlice.parity.test.ts`). `tsconfig.test.json` typechecks test files with Node types; `tsconfig.app.json` excludes `*.test.ts`.
- **Shared slice-grammar fixture:** `tests/fixtures/slice_grammar.json` drives `tests/test_slice_grammar_parity.py` and the Vitest parity file so `select_slice` and `resolveSliceNames` cannot drift silently.
- **Wildcard slices (PR #75):** `{sg:<category>:<spec>}` token form. Spec is a comma-separated list of style-name suffixes (category prefix omitted); entries support plain include, `-` exclude, and trailing `*` glob prefix match. `parse_sg_token` / `select_slice` in `stylegrid/wildcards.py` union includes first, then subtract excludes; an empty resulting pool falls back to the full category so a stale token never blocks generation. Plain `{sg:<category>}` behaviour is unchanged.
- **Slice-selection UI (PR #75):** sidebar category context menu gains **Select styles for wildcard…**, putting the grid into checkbox selection mode with Select all / Clear all / Add as wildcard / Cancel. Search and source filter stay active; **Select all** applies to currently visible (filtered) cards only. `ui/src/lib/wildcardSlice.ts` compacts the selection into the shortest correct spec (whole category → no spec; include vs exclude by string length; `Root_*` globs only when every category name under that root is selected).
- **Wildcard chips (PR #72, #74, #75):** active `{sg:…}` tokens render as removable chips keyed by **category + spec**, drag-reorderable; slice chips show the resolved pool size with member style names in the tooltip. Bridge messages `SG_WILDCARDS_ACTIVE`, `SG_REMOVE_WILDCARD`, and `SG_REORDER_WILDCARDS` carry `{ category, spec }` (`WildcardRef`); new outgoing `SG_WILDCARD_SLICE`.
- **Name+source identity (PR #67):** favorites, recent, presets, thumbnail files, conflict detection, silent Gradio payloads, and V2 bridge applies all key styles by **`name` + `source_file`** (composite / dual-format). Legacy bare-name favorites/recent/presets are migrated or dual-read on load. `SG_APPLY`, `SG_GENERATE_PREVIEW`, `SG_UPLOAD_PREVIEW`, and `SG_THUMB_DONE` require CSV identity (`source_file` / `source`).
- **Thumbnail job queue:** `ThumbnailGenerationManager` serializes SD preview generation through a FIFO single worker; `POST /thumbnail/generate` returns `job_id`, status is polled by `GET /thumbnail/gen_status?job_id=…`, and `POST /thumbnail/cancel` cancels queued/running jobs. Uploads are converted to real WebP via Pillow before atomic write.
- **Read-only samples pack:** `is_samples_source()`; `POST /style/save` and `POST /style/delete` return **403** when the resolved CSV is under `samples/`. Basename resolve prefers writable paths (`DATA_DIR`, then non-samples) over the demo pack.
- **Import name collisions:** `POST /import` rejects style imports whose names already exist in the non-LoRA library (**400** + `collisions`); the host surfaces the error (including colliding names). Already documented in `docs/API.md`.
- **LoRA as styles:** `stylegrid/lora_scan.py` scans `.safetensors` / `.pt` / `.ckpt` under auto-detected Forge/A1111 LoRA directories plus optional **`config/lora_roots.json`** (gitignored; see `config/lora_roots.json.example`). Roots are merged and deduplicated by **realpath** (junction/symlink-safe). Scan is fully recursive unless `max_depth` is set. Synthetic style rows use `source_file` / source marker `__style_grid_lora__`, apply as `<lora:stem:weight>` (+ activation text from sibling `.json`), and appear under the **🧬 LoRA** sidebar view grouped by relative folder. Previews are sibling image files only (never generated). `get_cached_styles()` appends scanned LoRAs after CSV styles. Read-only: UI hides mutate menu actions; `save_style_to_csv` / `delete_style_from_csv` reject `LORA_SOURCE`.
- **LoRA API:** `POST /style_grid/lora/rescan`, `GET /style_grid/lora/status`, `POST /style_grid/lora/fetch_titles`, `GET /style_grid/lora/fetch_titles/status`. `GET /style_grid/styles` ETag includes `lora_scan_status()` alongside CSV hashes. `GET /style_grid/thumbnail` serves LoRA sibling previews when `source` is `__style_grid_lora__` or `name` starts with `LORA_`; upload/generate endpoints refuse LoRA rows.
- **CivitAI titles (opt-in):** `stylegrid/lora_titles.py` fetches model names from `https://civitai.com/api/v1/models/{modelId}` only when the user clicks **🌐** in the LoRA view. Cache: `data/lora_titles.json`. Sequential requests (`MAX_WORKERS=1`), 1.5s throttle, HTTP 429 retries with `Retry-After` / backoff; error-only cache entries are retried on the next manual run. Successful titles set `display_name` (preserved by `categorize_styles`). Optional Bearer key from `opts.custom_api_key` when present.
- **V2 iframe entry:** `GET /style_grid/ui` (FastAPI in `stylegrid/routes.py`) serves `ui/dist/index.html`. Helper **`_get_ui_html()`** rewrites **every** relative asset URL (`src` / `href` with a `./…` path — scripts, stylesheets, favicon, etc.) to Gradio `/file=extensions/sd-webui-style-organizer/ui/dist/…` with a **fresh** cache-busting `?v=<unix time>` on **each** response so browser caches cannot serve stale chunks after rebuilds. The host sets the iframe `src` to `/style_grid/ui?t=<timestamp>` so the HTML document request stays busted as well.
- **Sidebar Presets (V2):** the **Presets** category in the React grid uses the same **`StyleCard`** tiles as style rows; click sends **`SG_LOAD_PRESET`** to the host. **`ThumbnailPreview`** accepts optional **`presetName`** and skips the hover thumbnail popup for those cards.
- CSV parse/load: optional `_source` field (basename, aligned with `source`) and tests for loading the same filename from different scan directories (`3488b64`).
- React iframe frontend (V2) integrated into Forge panel lifecycle (`dc5f544`, `589ca79`).
- Shadcn-based UI composition and component library (`ui/src/components/ui/*`) with typed frame bridge (`ui/src/bridge.ts`) (`dc5f544`, `e841334`).
- New V2 capabilities: favorites/recent, usage counters, conflict checks, toast notifications, thumbnail progress modal, random/backup/import-export actions (`3f042ba`, `5277f8f`, `c8c9c2b`, `9ffda9c`, `0641448`, `e98ab3b`).
- Category/source UX improvements: source filtering, persisted category ordering, and source-aware style dedup/source selection behavior (`e841334`, `6c2e8e4`, `af23d07`).
- Fullscreen/windowed interactions with outside-click handling and host scroll lock control (`930f6b6`, `fc9d9dc`, `72c77f2`).

### Changed
- **`shadcn` → `devDependencies`:** the UI only `@import "shadcn/tailwind.css"` at build time; the CLI (and its MCP/express/hono subtree) is not a runtime dependency. Production CSS/JS hashes unchanged.
- **`.gitattributes`:** `ui/dist/**` and `ui/public/**` marked `-text` so `core.autocrlf` cannot smudge the committed Vite bundle or the static assets Vite copies into `dist`.
- **npm audit triage:** non-force `npm audit fix` refreshed the Vite 8.3 / Rolldown 1.2 toolchain; committed `ui/dist` rebuilt to match. Residual finding is transitive **js-yaml** (high) via eslint.
- **Thumbnails (PR #67):** on-disk files and HTTP routes require **name + source**; legacy name-only hash resolution on GET is removed. `GET /thumbnails/list` returns `{name, source_file}` entries. `GET` / upload / generate / delete all require `source` for CSV styles (**400** if missing). Host + V2 pass style `source_file` on preview messages; `SG_THUMB_DONE` matches cards by name+source.
- **CSV save:** upsert updates **all** same-name rows in the target file (not first-match only). `source_file` paths are normalized to forward-slash abspaths for cross-platform host/JS matching.
- **Presets / silent mode:** preset `styles` normalize to `{name, source_file}` on load/save (disk rewrite only on save). Silent Gradio payload carries the same dual format, ordered by `selectedOrder`; `{sg:…}` wildcards resolve inside silently injected style text. Turning silent **on** converts live applies to silent records; reorder rebuilds from additive/wrap records (including wrap templates) without duplicating prompts.
- **Clear / silent / tab identity:** Clear restores `userPromptBase` / `userPromptBaseNeg` instead of wiping textareas. Every `SG_INIT` includes `silentMode`; V2 hydrates without echoing. Iframe tab identity follows `SG_INIT` only (`SG_HOST_TAB` no longer overwrites per-frame tab). V2 active source persists per tab (`sg_v2_last_source_*`) and always notifies the host (including All Sources).
- **Backup:** zip/folder members use collision-safe relative arcnames so same-basename CSVs from `styles/`, `samples/`, and external WebUI paths do not overwrite each other.
- **Usage:** `increment_usage` is serialized with a `threading.Lock`; silent `process()` increments from successfully resolved style names; V2 live-apply POST payload / reload parsing fixed.
- **Conflict detection (V2 + API):** exact-set token membership (aligned with server/V1); request entries accept bare names or `{name, source_file}`; recomputed after select-all and host-driven `SG_STYLE_APPLIED`.
- **Delete style:** missing CSV row → **404**; omit-source delete that only matches a LoRA raises the same read-only `ValueError` as an explicit LoRA source (**400**). Context menu **Remove preview image** restored with name+source identity.
- **Documentation (PR #67):** README / `docs/API.md` / `docs/DEVELOPMENT.md` / `docs/CSV_FORMAT.md` / `ui/README.md` updated for required thumbnail `source`, job_id queue, samples 403, import collisions, and name+source bridge/presets.
- **V2 React performance (store):** **`selectFilteredStyles(...)`** is a **standalone exported function** in `ui/src/store/stylesStore.ts` (pure filter/dedupe logic). **`StyleGrid`** and **`Sidebar`** use Zustand **`useShallow`** so they do not re-render on unrelated store updates (e.g. selection, toasts, conflicts). **`StyleGrid`** memoizes the filtered style list with **`useMemo`** from subscribed fields.
- **V2 iframe document cache (follow-up):** the floating panel iframe no longer uses `/file=…/ui/dist/index.html` directly; it uses **`/style_grid/ui`** (see **Added**). Older changelog notes about `index.html?sgui=…` refer to the previous host `src` pattern.
- **SG_LOAD_PRESET (host):** if the requested preset is not yet present in `state[tab].presets`, the message handler **`fetch`es `/style_grid/presets/list`**, assigns the result to host state, then runs the same **`loadPreset`** as the modal **Load** button.
- **Forge script `process()` inputs:** `StyleGridScript.ui()` passes hidden `style_grid_silent_*` and `style_grid_source_*` textboxes to the script runner; `process()` reads silent JSON from `args[0]` and active source filter from `args[1]` (wildcard expansion still runs first and respects selected source when present). `styles_data` / `selected_styles` / apply trigger remain in the DOM for the host script only (`a8819d6`).
- **Host toolbar:** icon row vertical alignment; Style Grid trigger button placement follows the target control row structure (`c0dff77`, `6ad888e`).
- **DOM helper `qs`:** optional root element with `gradioApp()` fallback for Gradio-scoped queries (`d0c135b`).
- **Host → iframe:** `SG_HOST_TAB` updates the React store when the visible txt2img/img2img context changes so non-init style pushes keep the correct tab (`c0dff77`).
- **Styles merge (`load_all_styles`):** uniqueness when combining CSVs is `(absolute source_file, style name)` instead of `(basename, name)`, so two `styles.csv` in different folders no longer drop each other’s rows (`3488b64`).
- **V2 deduplication by name** applies only when **All sources** is active: shared helper `dedupeStylesByNameForAllSources` drives **`selectFilteredStyles`** (grid) and search suggestions; a single selected CSV lists every row from that file (`3488b64`).
- **V2 host → iframe:** periodic refresh sends the full merged style list to the frame (no host-side name filter); `postSGInitToFrame` builds the initial list from API `categories` like other init paths (`3488b64`).
- V2 grid and search items use stable React keys from `source_file` + `name` so duplicate names within one CSV do not clash (`3488b64`).
- Production build artifacts under `ui/dist/` updated in-repo for the current V2 bundle (`8a38e31`).
- **V2 bundle:** `ui/dist/` rebuilt for conflict popover and conflict-list store fixes (PR #53, `51e19b8`).
- Style Grid host ↔ frame messaging flow refactored to SG_* postMessage contract and on-demand re-init/update pushes (`589ca79`, `e6276da`).
- Sidebar/category behavior refined for per-source ordering logic and All Sources fallback handling (`6c2e8e4`, `af23d07`).
- `docs/API.md` backend route definitions now originate from modular backend route registration (`stylegrid/routes.py` via `scripts/style_grid.py`) instead of monolithic script split assumptions.
- **Documentation:** README expanded (workflows, wildcards, search, fullscreen, img2img, testing); top-bar **Presets** / **Backup** rows note iframe sync and backup toasts; `docs/API.md` § `POST /backup` documents `ok` / `error` and skipped missing files; `docs/DEVELOPMENT.md` adds outside-click exclusions, `SG_BACKUP`, preset Load, and `SG_APPLY` host `selected` state; screenshots checklist (`docs/screenshots/README.md`); PNG assets under `docs/screenshots/` refreshed for the current UI.
- **Documentation (paths + API):** References to backend modules now use the `stylegrid/` package layout (`stylegrid/routes.py`, `stylegrid/wildcards.py`). Iframe routing notes and thumbnail/`source_file` docs live in `docs/API.md` / `docs/DEVELOPMENT.md` / `docs/CSV_FORMAT.md` (superseded again by **Documentation (PR #67)** above). Root `README.md` and `ui/README.md` wildcards/API paths aligned.
- **Documentation (V2 follow-up):** `README.md`, `ui/README.md`, `docs/API.md` § **GET `/ui`**, and `docs/DEVELOPMENT.md` updated for **`_get_ui_html()`** (per-request `?v=` on all relative assets), exported **`selectFilteredStyles`**, and **`useShallow`** in **StyleGrid** / **Sidebar**; dedupe changelog line now names **`selectFilteredStyles`** instead of the removed store method.
- **Documentation (test/hygiene):** `tests/README.md`, `docs/DEVELOPMENT.md`, `ui/README.md`, `docs/CSV_FORMAT.md`, and `docs/API.md` updated for Vitest, slice parity, dual `splitTopLevelCommas` copies, `.gitattributes`, and `shadcn` as a build-time dependency.
- **Repo hygiene:** `.gitignore` extended for Python virtualenvs, caches, and coverage output (`2a9d7b8`).
- **V2 store (pre–PR #67):** restoring `activeSource` from persistence matches stored values against loaded sources via basename-aware `resolveSourceInList`. **PR #67:** `setStyles` always notifies the host via `SG_SOURCE_CHANGE` (including All Sources / empty) so Gradio clears stale paths; see **Changed** name+source / tab persistence above.

### Removed
- **Silent mode (2026-09-19):** styles are now always applied to the visible prompt fields; usage tracking always fires on apply instead of being skipped and re-counted at generate time.
- **CSV table editor:** removed the disabled 📋 control from the React and host toolbars, the host stub / `SG_CSV_EDITOR` toast path, the bridge message type, and related CSS. Edit styles via the per-style editor or CSV on disk.
- **In-grid category context menu (PR #75):** duplicate category-header context menu removed from the React grid. The sidebar category menu is now the only entry point; its **Generate previews…** item no longer reports a missing-preview count.
- **V2 style cards:** inline favorite star control removed from tiles — add/remove **Favorites** only via the **style card context menu** (right‑click), reducing clutter and freeing space for labels.

### Fixed
- **CSV/route test retarget:** pytest fixtures and route tests patch **`get_all_styles_file_paths`** (the live discovery API after `0a0fcaa`), not the stale `get_styles_dirs` targets that left the suite red on master.
- **`sg_prompt_utils.js` brace sync:** Forge-injected `javascript/sg_prompt_utils.js` `splitTopLevelCommas` matched the brace-aware body already used inside `style_grid.js`; `tests/test_js.html` covers slice-token cases.
- **Brace-aware prompt splitting (PR #75):** `splitTopLevelCommas` tracks brace depth alongside parentheses, so `{sg:…}` tokens containing commas stay single segments. Fixes slice chip removal and slice reorder, and stops `parseStylePromptTags` / `scalePromptWeights` from shredding such tokens into bogus tags.
- **Reorder prompt loss (PR #73):** reorder no longer rebuilds prompts from the one-shot `userPromptBase` snapshot. `rebuildPromptFromOrder` derives the base from the live textareas by unwinding applied styles in reverse `appliedNestOrder`, so hand-typed text and `{sg:…}` tokens added after the first style apply survive reorder; nest order is re-recorded after each rebuild so repeated reorders stay correct.
- **Wrap templates (PR #70):** wrap-template application replaces **every** `{prompt}` occurrence (`split`/`join`), not just the first — in `rebuildPromptFromOrder` and `applyStyleImmediate`.
- **Thumbnail orphans (PR #68, #69):** deleting a style removes its thumbnail file. The client fires a best-effort `DELETE /style_grid/thumbnail` after the delete succeeds, and `api_del_style` also calls the shared thumbnail-removal helper server-side, so no orphan is left if the client request never lands.
- **Discovery / paths (PR #67):** `get_all_styles_file_paths` scans `styles/` when the directory exists (no longer inverted); wildcard source filter in `process()` normalizes Gradio/JS paths against `source_file` so Windows slash mismatches no longer fall back to the full pool.
- **Search (V2):** `matchesSearch` / `matchesNameSearch` replace plain name substring matching — whitespace-separated tokens must all match (AND). Full search includes description after stripping `Combos:` / `Conflicts:` blocks (`COMBOS_CONFLICTS_RE`). Autocomplete uses name-only matching. **Favorites**, **Recent**, and **presets** branches in `selectFilteredStyles` now apply `matchesSearch`, honor `activeSource` via `bySource`, and Favorites dedupes under All Sources like the main grid.
- **Style Grid panel (host):** capture-phase `mousedown` outside the floating frame no longer closes the panel when the user interacts with **host-spawned** UI (e.g. style editor / source picker) — clicks on `.sg-editor-overlay` or `.sg-source-picker` are ignored for auto-close.
- **Backup (`POST /style_grid/backup`):** server wraps `backup_csv_files()` in `try`/`except` and returns JSON `{ "error": "…" }` instead of an unhandled 500; `backup_csv_files()` skips paths that are not existing files (avoids crashes when a listed CSV is missing). Host `SG_BACKUP` fetch treats non-OK HTTP, JSON parse failures, and `{ ok: false }` / `{ error }` with toasts (including “Nothing to backup” when no CSV was copied).
- **Presets (host selection vs save):** `SG_APPLY` in non-silent mode no longer clears `state[tab].selected` to an empty set — it adds the applied style like silent mode, so **Save preset** records the real selection; `SG_UNAPPLY` removes the style from `selected` / `selectedOrder`. **Load preset** clears the iframe selection (`SG_CLEAR_SELECTION`) then posts `SG_STYLE_APPLIED` per loaded name so the **V2 selected bar** stays in sync.
- **Silent mode (V2):** fixed generate-time styles sticking after manual deselect — `SG_UNAPPLY` now clears the same host `selected` set that feeds `style_grid_silent_*` for `process()`, and silent iframe apply keeps `selectedOrder` aligned. Turning silent off clears host silent-only entries and notifies iframes (`SG_CLEAR_SELECTION`); **iframe highlight/chips may still appear selected until interaction** — that is cosmetic; generation follows the cleared host silent input. Follow-up: cross-tab silent toggling, `setSilentGradio`, and `process()` arg indexing aligned with the reduced `ui()` return tuple (`19918f1`, `c8d41d2`, `a8819d6`).
- **Wildcard pass:** positive/negative strings default to empty when null before `{sg:…}` resolution (`d0c135b`).
- Selecting one source (CSV) no longer hides styles that only collide **by name** with another file: backend keeps both rows, and the V2 refresh path no longer re-deduplicates by name before `SG_STYLES_UPDATE` (`3488b64`).
- Improved iframe close/escape behavior and minimized accidental host/page interaction conflicts while V2 panel is open (`930f6b6`, `72c77f2`).
- Fixed several V2 synchronization issues after backend refresh/update flows (`e6276da`, `589ca79`).
- **Search autocomplete:** suggestions respect the active source filter (matches only the selected CSV when one is chosen). With **All Sources**, the list spans loaded styles and **dedupes by style name** like the grid (`b93de7a`, `3488b64`).
- **V2 style conflicts (PR #53, `51e19b8`):** clearing **all** selections or **deselecting an entire category** now resets or recomputes conflicts — `clearAll` also clears `conflicts`, and the bulk-unapply branch in `selectAllInCategory` calls `detectConflicts()` after `SG_UNAPPLY`.
- **V2 conflict popover (PR #53, `51e19b8`):** each row shows a **✕** control to remove the conflicting style (`styleB`) via `toggleStyle`, resolving the `Style` from `selectedStyles` first then the full `styles` list; the panel uses `max-w-[min(20rem,calc(100vw-2.5rem))]`, wrapped text (`min-w-0`, `break-words`), and `pt-1` instead of `mt-1` so the action stays visible and easier to reach under hover.
- **V2 ↔ host (source + batch previews):** category batch thumbnail jobs use the iframe-posted `source` and a fresh `/style_grid/styles` list filtered by category and source; `window` `message` handlers for txt2img/img2img only handle events from their own iframe (`e.source === frame.contentWindow`); redundant `SG_SOURCE_CHANGE` updates with the same path are skipped after the tab state exists. Thumbnail GET/generate/upload/delete identity is name+source (see **Changed** PR #67).

### Security
- **npm audit:** build-only findings triaged; remaining high is transitive **js-yaml** via eslint (not a runtime `dependencies` import from `ui/src`).

## [5.0.0] - 2026-03-17

### Added
- Added smart deduplication in All Sources and source variant picker behavior (`a55c073`, `df7411a`).
- Added drag-and-drop category ordering with persistence to `data/category_order.json` (`c8cc8b5`, `0b29875`).
- Added per-category batch thumbnail generation with progress, skip, and cancel controls (`69e3f60`).
- Added persistent collapsed category state in the UI (`54b66dc`).
- Added extended export/import data handling for style fields (`1bf7864`).

### Changed
- Simplified search behavior to text matching and removed structured operators from active UI flow (`66e0e1d`, `962e430`).

### Fixed
- Improved source variant handling and selection behavior in deduplicated views (`fcb6520`).

### Removed
- None.

### Security
- None.

## [4.0.0] - 2026-03-09

### Added
- Added search autocomplete dropdown behavior for style discovery (`6c68f86`).
- Added thumbnail preview generation, upload, hover preview, and management flows (`dee2782`, `94eda49`, `ec9376f`).
- Added recommended combo parsing and combo chips from description metadata (`28604a4`).
- Added conflict detection and conflict suggestion handling for style tokens (`4ce223e`).
- Added server-side style caching with ETag support (`9b851ba`).
- Added CSV fields `description` and `category` support in style parsing and storage (`4d48c79`).

### Changed
- Improved UI modularity and readability in JavaScript structure and status messaging (`54d8bf0`).

### Fixed
- Fixed thumbnail generation reliability, caching, and error handling in repeated preview operations (`983d414`, `ff89603`, `d57a1cb`, `cf568c1`, `6210052`, `abde035`, `27ceb05`, `7e87b95`, `674c91b`).

### Removed
- None.

### Security
- Added CSV injection prevention when writing CSV cell values (`fd648cf`).
- Hardened style save/delete source-path handling by enforcing `.csv` extension normalization (`e0c78ab`).
- Reduced unsafe HTML assignment patterns in UI rendering paths (`74e973e`, `6003735`).

## [2.1.0] - 2026-02-25

### Added
- Added search clear button behavior (`62e9501`).
- Added source-aware random style selection (`0a51779`).
- Added category wildcard insertion from context menu (`ca4d8a1`).
- Added prompt/tag deduplication improvements for style application (`de4a9fd`).
- Added footer tag drag-and-drop ordering and prompt management improvements (`bbd15fc`).

### Changed
- Updated README to reflect the 2.1 feature set (`70a8cb2`).

### Fixed
- None.

### Removed
- None.

### Security
- None.

## [2.0.0] - 2026-02-20

### Added
- Added silent mode for applying styles at generation time (`5820add`, `6cc7ae6`).
- Added multi-source CSV loading and source switcher support (`2f85938`).
- Added sidebar categories, compact mode, favorites, and broader grid interaction refinements (`b3f8ded`, `151f154`).
- Added style toggle-off behavior for removing already applied styles (`fde52e7`).

### Changed
- Reworked UI away from Tailwind/React into vanilla modal + stylesheet integration (`7815403`).

### Fixed
- Fixed Gradio contract/timing issues around element injection and modal rendering (`eef45b6`).

### Removed
- Removed React/Tailwind frontend path from the active implementation (`7815403`).
- Removed the old `example_styles.csv` artifact from repository styles (`8fab29e`).

### Security
- None.

## [1.0.0] - 2026-02-14

### Added
- Created the initial project structure and extension scaffold (`2b8c25e`, `d571ba4`).
- Added early Style Grid UI and backend integration baseline (`a82679c`, `92755c2`, `0a4b111`).

### Changed
- Refactored repository organization and project layout (`ae1e041`).

### Fixed
- None.

### Removed
- None.

### Security
- None.
