/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  PROMPT_TIP_SHOW_DELAY_MS,
  PROMPT_TIP_SWITCH_GRACE_MS,
} from '../components/grid/constants'
import {
  PROMPT_TIP_BODY_ID,
  __resetTileExpandForTests,
  clearTileExpand,
  clearTileFocus,
  clearTileHover,
  getExpandedTile,
  hidePromptTip,
  setPromptTipEnabled,
  setTileFocus,
  setTileHover,
  type TileExpandEntry,
} from './tileExpand'

function entry(tile: HTMLElement, promptTip = true, truncated = false): TileExpandEntry {
  return { row: 0, col: 0, styleKey: tile.id, textWidth: 10, chrome: 10, ring: false, truncated, promptTip, tile }
}

function tileEl(id: string): HTMLElement {
  const el = document.createElement('button')
  el.id = id
  return el
}

describe('tileExpand prompt card timing', () => {
  beforeEach(() => {
    __resetTileExpandForTests()
    vi.useFakeTimers()
    setPromptTipEnabled(true)
  })
  afterEach(() => {
    __resetTileExpandForTests()
    vi.useRealTimers()
  })

  it('shows the card after the delay, with aria-describedby on the tile', () => {
    const a = tileEl('a')
    setTileHover(a, entry(a))
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    expect(a.hasAttribute('aria-describedby')).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS - 1)
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    vi.advanceTimersByTime(1)
    expect(getExpandedTile()?.bodyVisible).toBe(true)
    expect(a.getAttribute('aria-describedby')).toBe(PROMPT_TIP_BODY_ID)
    clearTileHover()
    expect(getExpandedTile()).toBeNull()
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })

  it('leaving before the delay cancels the show', () => {
    const a = tileEl('a')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS - 50)
    clearTileHover()
    vi.advanceTimersByTime(100)
    expect(getExpandedTile()).toBeNull()
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })

  it('hover within the grace after a visible card shows the next one at once', () => {
    const a = tileEl('a')
    const b = tileEl('b')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    clearTileHover()
    vi.advanceTimersByTime(PROMPT_TIP_SWITCH_GRACE_MS - 1)
    setTileHover(b, entry(b))
    expect(getExpandedTile()?.bodyVisible).toBe(true)
    expect(b.getAttribute('aria-describedby')).toBe(PROMPT_TIP_BODY_ID)
  })

  it('past the grace the next card waits for the full delay again', () => {
    const a = tileEl('a')
    const b = tileEl('b')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    clearTileHover()
    vi.advanceTimersByTime(PROMPT_TIP_SWITCH_GRACE_MS)
    setTileHover(b, entry(b))
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    expect(getExpandedTile()?.bodyVisible).toBe(true)
  })

  it('moving straight from a visible card to another tile shows it at once', () => {
    const a = tileEl('a')
    const b = tileEl('b')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    setTileHover(b, entry(b))
    expect(getExpandedTile()?.styleKey).toBe('b')
    expect(getExpandedTile()?.bodyVisible).toBe(true)
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })

  it('keyboard focus never gets the grace', () => {
    const a = tileEl('a')
    const b = tileEl('b')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    clearTileHover()
    setTileFocus(entry(b))
    expect(getExpandedTile()?.source).toBe('focus')
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    expect(getExpandedTile()?.bodyVisible).toBe(true)
    clearTileFocus(b)
    expect(getExpandedTile()).toBeNull()
  })

  it('clearTileExpand (scroll, blur, context menu, layout) drops a visible card', () => {
    const a = tileEl('a')
    setTileFocus(entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    clearTileExpand()
    expect(getExpandedTile()).toBeNull()
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })

  it('Escape (hidePromptTip) drops a visible hover card until the pointer moves to another tile', () => {
    const a = tileEl('a')
    const b = tileEl('b')
    expect(hidePromptTip()).toBe(false)
    setTileHover(a, entry(a))
    expect(hidePromptTip()).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    expect(hidePromptTip()).toBe(true)
    expect(getExpandedTile()).toBeNull()
    expect(a.hasAttribute('aria-describedby')).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS * 2)
    expect(getExpandedTile()).toBeNull()
    setTileHover(b, entry(b))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    expect(getExpandedTile()?.styleKey).toBe('b')
  })

  it('Escape drops a visible focus card', () => {
    const a = tileEl('a')
    setTileFocus(entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    expect(hidePromptTip()).toBe(true)
    expect(getExpandedTile()).toBeNull()
  })

  it('an entry without a prompt card shows at once and never gets a body', () => {
    const a = tileEl('a')
    setTileHover(a, entry(a, false, true))
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS * 2)
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })

  it('disabled: no timer, no body, no aria-describedby', () => {
    setPromptTipEnabled(false)
    const a = tileEl('a')
    setTileHover(a, entry(a))
    vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS * 2)
    expect(getExpandedTile()?.bodyVisible).toBe(false)
    expect(a.hasAttribute('aria-describedby')).toBe(false)
  })
})
