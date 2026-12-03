/**
 * Header breakpoint (iframe width == panel width: the iframe fills the host
 * panel). At or below it the "Style Grid" text becomes sr-only, the tab
 * badge is hidden (and the gap before Close shrinks), and the prompt tooltip
 * toggle (#109) leaves the header for a checkbox item in the More menu, so
 * the header stays one row down to the host's PANEL_MIN_WIDTH (600px) with
 * the same width it had before the toggle. Raised from 719 (Grid / Gallery
 * toggle) and from 759 (header Clear): the widest case (LoRA view + globe +
 * a 24ch source label) no longer fits in wide mode below 800px.
 * Measured (bench, LoRA globe and a 24ch source label where they apply):
 * at 800px the widest case leaves the source dropdown at 96.2px against its
 * 95.5px 12ch floor, search at SEARCH_MIN_WIDTH_PX (110px), 12px gap; at
 * 600px the LoRA view leaves it at 98px (2.5px spare) and the normal view at
 * 136px, both with the full 12px gap to the search field.
 * Tailwind only emits literal utilities, so the classes spell it out as
 * `max-[799px]:`; keep them in step with this value.
 */
export const HEADER_NARROW_MAX_PX = 799

/** Media query that matches at or below HEADER_NARROW_MAX_PX. */
export const HEADER_NARROW_QUERY = `(max-width: ${HEADER_NARROW_MAX_PX}px)`
