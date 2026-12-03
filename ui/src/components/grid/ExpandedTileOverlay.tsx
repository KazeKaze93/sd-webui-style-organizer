import { memo, useLayoutEffect, useRef, useState } from 'react'
import type { Style } from '../../bridge'
import { measureOverlayHeight } from '../../lib/tileLabelMetrics'
import { PROMPT_TIP_BODY_ID, useExpandedTile, type ExpandedTile } from '../../lib/tileExpand'
import {
  styleRowKey,
  useCategoryColor,
  useIsSelected,
  usePreviewJob,
  useStylesStore,
} from '../../store/stylesStore'
import type { GridRow } from './buildGridRows'
import { CARD_HEIGHT_NORMAL_PX, CARD_HEIGHT_WINDOWED_PX, PROMPT_CARD_WIDTH_PX } from './constants'
import { GridTileFace } from './GridTileFace'
import { promptCardTop } from './promptCardPlacement'
import { PromptCardBody } from './PromptCardBody'

/** The tile's FOCUS_RING, drawn without :focus-visible (the overlay never takes focus). */
const OVERLAY_FOCUS_RING = 'outline-none ring-2 ring-sg-accent ring-offset-1 ring-offset-sg-bg'

export type ExpandedTileOverlayProps = {
  rows: readonly GridRow[]
  columns: number
  /** Grid content width (also the overlay's max width). */
  widthPx: number
  gapPx: number
  windowed: boolean
  /** Virtualizer total size: a wrapped overlay never extends the scroll height. */
  totalSize: number
  /** Top of a row inside the sized container (virtualizer measurements), or undefined. */
  getRowTop: (index: number) => number | undefined
  /** Prompt tooltip toggle (issue #109); off keeps decision 10 as it was. */
  promptTooltip?: boolean
  /** The grid's scroller (visible area for the prompt card flip). */
  scroller?: HTMLElement | null
  /** Offset of the sized container inside the scroller content. */
  scrollMargin?: number
}

function tileDisplayName(style: Style): string {
  return style.display_name || (style.name.includes('_')
    ? style.name.split('_').slice(1).join(' ')
    : style.name)
}

type BodyProps = {
  style: Style
  expanded: ExpandedTile
  windowed: boolean
  left: number
  rowTop: number
  width: number
  tileHeight: number
  wrap: boolean
  totalSize: number
  /** Draw the prompt card (head + body) instead of the name alone. */
  card: boolean
  scroller: HTMLElement | null
  scrollMargin: number
}

/** Subscribes to the same store state as the tile, so selection, favorite and preview update live. */
function ExpandedTileBody({
  style,
  expanded,
  windowed,
  left,
  rowTop,
  width,
  tileHeight,
  wrap,
  totalSize,
  card,
  scroller,
  scrollMargin,
}: BodyProps) {
  const key = expanded.styleKey
  const isSelected = useIsSelected(key)
  const fav = useStylesStore((s) => s.favorites.has(key))
  const previewJob = usePreviewJob(key)
  const categoryColor = useCategoryColor(style.category || 'OTHER')
  const ref = useRef<HTMLDivElement>(null)
  /** Height of a wrapped overlay; measured once per shown expansion. */
  const [wrapHeight, setWrapHeight] = useState<number | null>(null)

  /** Height of the prompt card; measured once it shows. */
  const [cardHeight, setCardHeight] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (card || !wrap || !ref.current) return
    setWrapHeight(measureOverlayHeight(ref.current))
  }, [wrap, card])

  useLayoutEffect(() => {
    if (!card || !ref.current) return
    setCardHeight(measureOverlayHeight(ref.current))
  }, [card])

  // Grows down from the tile; up (anchored to the tile's bottom) when it would pass the content end.
  // The prompt card also flips when it would pass the visible scroller area.
  const top = card
    ? promptCardTop({
        belowTop: rowTop,
        aboveTop: (h) => Math.max(0, rowTop + tileHeight - h),
        height: cardHeight,
        totalSize,
        scroller,
        scrollMargin,
      })
    : wrap && wrapHeight != null && rowTop + wrapHeight > totalSize
      ? Math.max(0, rowTop + tileHeight - wrapHeight)
      : rowTop

  const frame = isSelected
    ? 'border-sg-accent bg-sg-bg'
    : expanded.source === 'hover'
      ? 'border-sg-accent/50 bg-sg-surface'
      : 'border-sg-border bg-sg-surface'

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-sg-tile-expanded="true"
      className={[
        'pointer-events-none absolute z-[5] overflow-hidden rounded-lg border text-left select-none shadow-lg',
        windowed ? 'p-2' : 'p-3',
        frame,
        expanded.ring ? OVERLAY_FOCUS_RING : '',
      ].join(' ')}
      style={{
        left,
        top,
        width,
        height: wrap || card ? undefined : tileHeight,
        minHeight: tileHeight,
      }}
    >
      {/* Same tint as a selected tile, over an opaque base so nothing shows through. */}
      {isSelected && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-sg-accent/10" />
      )}
      <GridTileFace
        displayName={tileDisplayName(style)}
        windowed={windowed}
        isSelected={isSelected}
        fav={fav}
        previewJob={previewJob}
        categoryColor={categoryColor}
        labelMode={wrap ? 'wrap' : 'nowrap'}
      />
      {card && (
        <div className="mt-2 border-t border-sg-border pt-2">
          <PromptCardBody style={style} id={PROMPT_TIP_BODY_ID} />
        </div>
      )}
    </div>
  )
}

/**
 * The full name of a truncated grid tile, drawn over its neighbors (hover or
 * keyboard focus). Lives in the virtual list's sized container: scrolls with
 * the content, above the rows (z 5), below the sticky header (z 10).
 * Position comes from grid geometry, never from the tile's client rect.
 * With the prompt tooltip on (issue #109) it is the whole prompt card: the
 * tile head plus PromptCardBody, shown at once after the delay.
 */
export const ExpandedTileOverlay = memo(function ExpandedTileOverlay({
  rows,
  columns,
  widthPx,
  gapPx,
  windowed,
  totalSize,
  getRowTop,
  promptTooltip = false,
  scroller = null,
  scrollMargin = 0,
}: ExpandedTileOverlayProps) {
  const expanded = useExpandedTile()
  if (!expanded) return null
  // Prompt card (issue #109): nothing until it shows, then name + body at once.
  const card = promptTooltip && expanded.promptTip
  if (card && !expanded.bodyVisible) return null
  // The cell must still hold the same style (virtualizer recycling, new rows).
  const row = rows[expanded.row]
  if (!row || row.kind !== 'cards') return null
  const style = row.styles[expanded.col]
  if (!style || styleRowKey(style) !== expanded.styleKey) return null
  const rowTop = getRowTop(expanded.row)
  if (rowTop == null) return null

  const cols = Math.max(1, columns)
  const cardWidth = (widthPx - gapPx * (cols - 1)) / cols
  const tileLeft = expanded.col * (cardWidth + gapPx)
  const tileHeight = windowed ? CARD_HEIGHT_WINDOWED_PX : CARD_HEIGHT_NORMAL_PX
  const natural = expanded.chrome + Math.ceil(expanded.textWidth)
  const wrap = natural > widthPx
  const width = card
    ? Math.max(Math.min(natural, widthPx), Math.min(PROMPT_CARD_WIDTH_PX, widthPx))
    : Math.min(natural, widthPx)
  // Grows right from the tile's left edge; past the grid's right edge it grows left from the tile's right edge.
  const left = tileLeft + width > widthPx ? Math.max(0, tileLeft + cardWidth - width) : tileLeft

  return (
    <ExpandedTileBody
      key={`${expanded.styleKey}|${expanded.source}`}
      style={style}
      expanded={expanded}
      windowed={windowed}
      left={left}
      rowTop={rowTop}
      width={width}
      tileHeight={tileHeight}
      wrap={wrap}
      totalSize={totalSize}
      card={card}
      scroller={scroller}
      scrollMargin={scrollMargin}
    />
  )
})
