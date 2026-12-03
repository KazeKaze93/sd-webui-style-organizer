import { HEADER_CONTENT_HEIGHT_PX } from './constants'

export type VerticalPlacementInput = {
  /** Top of the card when it sits below (container px). */
  belowTop: number
  /** Top of the card when it flips above (container px), given its height. */
  aboveTop: (height: number) => number
  /** Measured card height; null before the first measurement (stay below). */
  height: number | null
  /** Virtualizer total size: the content end. */
  totalSize: number
  scroller: HTMLElement | null
  /** Offset of the sized container inside the scroller content. */
  scrollMargin: number
}

/**
 * Prompt card placement (issue #109): below by default; above when below would
 * pass the content end or the visible scroller area, and only if above still
 * clears the sticky category header. If neither side fits, it stays below.
 */
export function promptCardTop({
  belowTop,
  aboveTop,
  height,
  totalSize,
  scroller,
  scrollMargin,
}: VerticalPlacementInput): number {
  if (height == null) return belowTop
  const visibleTop = scroller ? scroller.scrollTop - scrollMargin : 0
  const visibleBottom = scroller
    ? scroller.scrollTop + scroller.clientHeight - scrollMargin
    : Number.POSITIVE_INFINITY
  const limit = Math.min(totalSize, visibleBottom)
  if (belowTop + height <= limit) return belowTop
  const up = aboveTop(height)
  const headerBottom = Math.max(0, visibleTop + HEADER_CONTENT_HEIGHT_PX)
  return up >= headerBottom ? up : belowTop
}
