import { useSyncExternalStore } from 'react'
import {
  PROMPT_TIP_SHOW_DELAY_MS,
  PROMPT_TIP_SWITCH_GRACE_MS,
} from '../components/grid/constants'

/** Marker set on the source tile while its name is expanded (turns its hover scale off). */
export const TILE_EXPANDED_ATTR = 'data-sg-expanded'

/** Id of the prompt card body; one card at a time, so one id per document. */
export const PROMPT_TIP_BODY_ID = 'sg-prompt-tip-body'

/**
 * A grid tile the overlay draws: a truncated name (decision 10), or with the
 * prompt tooltip on (issue #109) any tile with a prompt. Measured when shown.
 */
export type TileExpandEntry = {
  row: number
  col: number
  styleKey: string
  /** Full name width, unscaled CSS px. */
  textWidth: number
  /** Tile width outside the name (border, paddings, right indicator space). */
  chrome: number
  /** Draw the tile's focus ring on the overlay. */
  ring: boolean
  /** The name does not fit the tile. */
  truncated: boolean
  /** A prompt card goes with this entry (tooltip on and the style has a prompt). */
  promptTip: boolean
  tile: HTMLElement
}

export type ExpandedTile = TileExpandEntry & {
  source: 'hover' | 'focus'
  /** The prompt card is showing (after PROMPT_TIP_SHOW_DELAY_MS, or at once within the grace). */
  bodyVisible: boolean
}

type Listener = () => void

/** Card under the pointer (truncated or not): while set, hover decides what is expanded. */
let hoverTile: HTMLElement | null = null
let hoverEntry: TileExpandEntry | null = null
let focusEntry: TileExpandEntry | null = null
let shownEntry: TileExpandEntry | null = null
let shown: ExpandedTile | null = null
const listeners = new Set<Listener>()

let promptTipEnabled = false
let showTimer: ReturnType<typeof setTimeout> | null = null
/** Date.now() when a visible prompt card was last hidden; -Infinity before the first. */
let lastCardHiddenAt = -Infinity

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function notify(): void {
  for (const listener of listeners) listener()
}

function cancelShowTimer(): void {
  if (showTimer !== null) {
    clearTimeout(showTimer)
    showTimer = null
  }
}

/** Takes the prompt card of `prev` down (aria link, grace clock); no notify. */
function dropCard(prev: ExpandedTile | null): void {
  cancelShowTimer()
  if (!prev?.bodyVisible) return
  prev.tile.removeAttribute('aria-describedby')
  lastCardHiddenAt = Date.now()
}

function showCard(): void {
  showTimer = null
  if (!shown || shown.bodyVisible) return
  shown = { ...shown, bodyVisible: true }
  shown.tile.setAttribute('aria-describedby', PROMPT_TIP_BODY_ID)
  notify()
}

/** One expanded tile at a time: hover wins over keyboard focus. */
function update(): void {
  const entry = hoverTile ? hoverEntry : focusEntry
  const source = hoverTile ? 'hover' : 'focus'
  if (entry === shownEntry && (entry === null || shown?.source === source)) return
  const prev = shown
  dropCard(prev)
  if (prev && prev.tile !== entry?.tile) prev.tile.removeAttribute(TILE_EXPANDED_ATTR)
  if (entry) entry.tile.setAttribute(TILE_EXPANDED_ATTR, 'true')
  shownEntry = entry
  shown = entry ? { ...entry, source, bodyVisible: false } : null
  if (shown && promptTipEnabled && shown.promptTip) {
    const withinGrace = source === 'hover' && Date.now() - lastCardHiddenAt < PROMPT_TIP_SWITCH_GRACE_MS
    if (withinGrace) {
      shown = { ...shown, bodyVisible: true }
      shown.tile.setAttribute('aria-describedby', PROMPT_TIP_BODY_ID)
    } else {
      showTimer = setTimeout(showCard, PROMPT_TIP_SHOW_DELAY_MS)
    }
  }
  notify()
}

/** Prompt tooltip toggle (issue #109). Off: entries never carry a prompt card. */
export function setPromptTipEnabled(on: boolean): void {
  if (promptTipEnabled === on) return
  promptTipEnabled = on
  clearTileExpand()
}

export function isPromptTipEnabled(): boolean {
  return promptTipEnabled
}

/**
 * Escape: take a visible prompt card down together with its entry. The hovered
 * tile stays the hover tile, so the card does not come back until the pointer
 * moves to another tile (or focus moves on).
 */
export function hidePromptTip(): boolean {
  if (!shown?.bodyVisible) return false
  if (hoverTile) hoverEntry = null
  else focusEntry = null
  update()
  return true
}

export function getHoverTile(): HTMLElement | null {
  return hoverTile
}

/** Pointer is over `tile`; `entry` is null when there is nothing to draw (name fits, no card). */
export function setTileHover(tile: HTMLElement, entry: TileExpandEntry | null): void {
  hoverTile = tile
  hoverEntry = entry
  update()
}

export function clearTileHover(): void {
  hoverTile = null
  hoverEntry = null
  update()
}

/** Keyboard focus on a tile (null: focus that does not expand). */
export function setTileFocus(entry: TileExpandEntry | null): void {
  focusEntry = entry
  update()
}

/** Focus left `tile`: drop its keyboard expansion. */
export function clearTileFocus(tile: Element): void {
  if (focusEntry?.tile !== tile) return
  focusEntry = null
  update()
}

export function clearTileExpand(): void {
  hoverTile = null
  hoverEntry = null
  focusEntry = null
  update()
}

export function getExpandedTile(): ExpandedTile | null {
  return shown
}

export function useExpandedTile(): ExpandedTile | null {
  return useSyncExternalStore(subscribe, getExpandedTile, getExpandedTile)
}

/** Test helper. */
export function __resetTileExpandForTests(): void {
  clearTileExpand()
  cancelShowTimer()
  promptTipEnabled = false
  lastCardHiddenAt = -Infinity
}
