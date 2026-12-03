import { memo, useLayoutEffect, useRef, useState } from 'react'
import type { Style } from '../../bridge'
import { PROMPT_TIP_BODY_ID, useExpandedTile } from '../../lib/tileExpand'
import { styleRowKey } from '../../store/stylesStore'
import type { GridRow } from './buildGridRows'
import { PROMPT_CARD_WIDTH_PX } from './constants'
import { promptCardTop } from './promptCardPlacement'
import { PromptCardBody } from './PromptCardBody'

/** Gap between the gallery tile and its prompt card. */
const POPOVER_GAP_PX = 4

export type GalleryPromptPopoverProps = {
  rows: readonly GridRow[]
  columns: number
  /** Grid content width (also the popover's max width). */
  widthPx: number
  gapPx: number
  /** Gallery card width / height (thumbnail + name strip), from grid constants. */
  cardWidth: number
  cardHeight: number
  totalSize: number
  getRowTop: (index: number) => number | undefined
  scroller: HTMLElement | null
  scrollMargin: number
}

function tileDisplayName(style: Style): string {
  return style.display_name || (style.name.includes('_')
    ? style.name.split('_').slice(1).join(' ')
    : style.name)
}

type CardProps = {
  style: Style
  left: number
  width: number
  rowTop: number
  cardHeight: number
  totalSize: number
  scroller: HTMLElement | null
  scrollMargin: number
}

function GalleryPromptCard({ style, left, width, rowTop, cardHeight, totalSize, scroller, scrollMargin }: CardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (ref.current) setHeight(ref.current.offsetHeight)
  }, [])

  // Below the name strip; above the tile when below does not fit (see promptCardTop).
  const top = promptCardTop({
    belowTop: rowTop + cardHeight + POPOVER_GAP_PX,
    aboveTop: (h) => rowTop - POPOVER_GAP_PX - h,
    height,
    totalSize,
    scroller,
    scrollMargin,
  })

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-sg-gallery-prompt-tip="true"
      className="pointer-events-none absolute z-[5] select-none rounded-lg border border-sg-border bg-sg-popover p-2.5 shadow-lg"
      style={{ left, top, width }}
    >
      <PromptCardBody style={style} displayName={tileDisplayName(style)} id={PROMPT_TIP_BODY_ID} />
    </div>
  )
}

/**
 * Gallery prompt card (issue #109): under the hovered or focused tile, never
 * over it, so ★ / ⋯ (top right) and the selected dot (bottom right) stay clear.
 * Lives in the virtual list's sized container: z 5, below the sticky header.
 * Position comes from grid geometry, never from client rects.
 */
export const GalleryPromptPopover = memo(function GalleryPromptPopover({
  rows,
  columns,
  widthPx,
  gapPx,
  cardWidth,
  cardHeight,
  totalSize,
  getRowTop,
  scroller,
  scrollMargin,
}: GalleryPromptPopoverProps) {
  const expanded = useExpandedTile()
  if (!expanded || !expanded.promptTip || !expanded.bodyVisible) return null
  const row = rows[expanded.row]
  if (!row || row.kind !== 'cards') return null
  const style = row.styles[expanded.col]
  if (!style || styleRowKey(style) !== expanded.styleKey) return null
  const rowTop = getRowTop(expanded.row)
  if (rowTop == null) return null

  const cols = Math.max(1, columns)
  const tileLeft = Math.min(expanded.col, cols - 1) * (cardWidth + gapPx)
  const width = Math.min(PROMPT_CARD_WIDTH_PX, widthPx)
  const left = Math.max(0, Math.min(tileLeft, widthPx - width))

  return (
    <GalleryPromptCard
      key={`${expanded.styleKey}|${expanded.source}`}
      style={style}
      left={left}
      width={width}
      rowTop={rowTop}
      cardHeight={cardHeight}
      totalSize={totalSize}
      scroller={scroller}
      scrollMargin={scrollMargin}
    />
  )
})
