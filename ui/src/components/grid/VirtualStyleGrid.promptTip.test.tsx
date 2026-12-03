/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Style } from '../../bridge'
import { __resetGridFocusForTests } from '../../lib/gridFocus'
import { isFocusVisible } from '../../lib/isFocusVisible'
import { __resetLayerStackForTests } from '../../lib/layerStack'
import { measureOverlayHeight, measureTileLabel } from '../../lib/tileLabelMetrics'
import { PROMPT_TIP_BODY_ID, __resetTileExpandForTests } from '../../lib/tileExpand'
import { useStylesStore } from '../../store/stylesStore'
import { StyleGrid } from '../StyleGrid'
import {
  CARD_HEIGHT_NORMAL_PX,
  GALLERY_LABEL_HEIGHT_PX,
  PROMPT_CARD_WIDTH_PX,
  PROMPT_TIP_SHOW_DELAY_MS,
  VIRTUALIZER_TEST_INITIAL_RECT,
  cardRowHeightPx,
  columnsForWidth,
  galleryCardWidthPx,
  galleryRowHeightPx,
  minCardWidthForViewPx,
} from './constants'
import { GridScroller } from './GridScroller'
import { VirtualStyleGrid } from './VirtualStyleGrid'

vi.mock('../../bridge', async () => {
  const actual = await vi.importActual<typeof import('../../bridge')>('../../bridge')
  return { ...actual, sendToHost: vi.fn() }
})

vi.mock('../../lib/tileLabelMetrics', () => ({
  measureTileLabel: vi.fn(),
  measureOverlayHeight: vi.fn(() => 0),
}))

vi.mock('../../lib/isFocusVisible', () => ({
  isFocusVisible: vi.fn(() => true),
}))

const GRID_W = VIRTUALIZER_TEST_INITIAL_RECT.width
const GAP = 8
const COLS = 5
const CARD_W = (GRID_W - GAP * (COLS - 1)) / COLS
const CHROME = 42
const ROW_H = cardRowHeightPx(false)

const TEXT_WIDTH: Record<string, number> = { 'Long Zero': 200.4 }

function style(name: string, prompt = `p:${name}`, negative = ''): Style {
  return {
    name: `BODY_${name}`,
    display_name: name,
    source_file: 'webui/demo_pack.csv',
    prompt,
    negative_prompt: negative,
    description: '',
    category: 'BODY',
  }
}

// 12 styles, 5 columns: rows 0..2.
const STYLES = [
  style('Long Zero'),
  style('Short', 'soft light', 'blur'),
  style('Empty', '', ''),
  style('Three'),
  style('Four'),
  style('Five'),
  style('Six'),
  style('Seven'),
  style('Eight'),
  style('Nine'),
  style('Ten'),
  style('Eleven'),
]

describe('prompt tooltip on tiles (issue #109)', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null

  const overlays = () => [...host!.querySelectorAll<HTMLElement>('[data-sg-tile-expanded]')]
  const popovers = () => [...host!.querySelectorAll<HTMLElement>('[data-sg-gallery-prompt-tip]')]
  const grid = () => host!.querySelector<HTMLElement>('[role="grid"]')!
  const scroller = () => host!.querySelector<HTMLElement>('[data-testid="scroller"]')!
  const tile = (label: string) =>
    [...host!.querySelectorAll<HTMLElement>('[data-sg-card]')].find((el) =>
      el.getAttribute('aria-label')?.startsWith(label),
    )!

  const hover = async (el: HTMLElement, pointerType?: string) => {
    await act(async () => {
      const ev = new MouseEvent('pointerover', { bubbles: true })
      if (pointerType) Object.defineProperty(ev, 'pointerType', { value: pointerType })
      el.dispatchEvent(ev)
    })
  }
  const leave = async (el: HTMLElement, to: Element | null) => {
    await act(async () => {
      el.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: to }))
    })
  }
  const wait = async (ms: number) => {
    await act(async () => {
      vi.advanceTimersByTime(ms)
    })
  }

  async function renderGrid(opts: { viewMode?: 'grid' | 'gallery' } = {}) {
    await act(async () => {
      root!.render(
        <GridScroller data-testid="scroller" style={{ height: '600px', overflowY: 'auto' }}>
          <VirtualStyleGrid
            groups={[['BODY', STYLES]]}
            collapsedCategories={new Set()}
            windowed={false}
            viewMode={opts.viewMode ?? 'grid'}
            includeHeaders={false}
            onToggleCollapse={() => {}}
            onSelectAll={() => {}}
          />
        </GridScroller>,
      )
    })
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    // Timers are faked only after the first render settled.
    vi.useFakeTimers()
  }

  beforeEach(() => {
    const isScroller = (el: Element) => el.getAttribute('data-testid') === 'scroller'
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return isScroller(this) ? VIRTUALIZER_TEST_INITIAL_RECT.height : 0
      },
    })
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return isScroller(this) ? VIRTUALIZER_TEST_INITIAL_RECT.width : 0
      },
    })
    __resetGridFocusForTests()
    __resetLayerStackForTests()
    __resetTileExpandForTests()
    vi.mocked(isFocusVisible).mockReset().mockReturnValue(true)
    vi.mocked(measureOverlayHeight).mockReset().mockReturnValue(0)
    vi.mocked(measureTileLabel)
      .mockReset()
      .mockImplementation((el: HTMLElement) => {
        const name = el.querySelector('[data-sg-grid-label]')?.textContent ?? ''
        const textWidth = TEXT_WIDTH[name] ?? 40
        const contentWidth = CARD_W - CHROME
        return { truncated: textWidth > contentWidth + 0.5, textWidth, contentWidth, chrome: CHROME }
      })
    useStylesStore.setState({
      styles: STYLES,
      duplicatesByName: new Map(STYLES.map((s) => [s.name, [s]])),
      selectedStyles: [],
      selectedKeySet: new Set(),
      favorites: new Set(),
      previewJobs: new Map(),
      activeSource: null,
      search: '',
      activeCategory: null,
      viewMode: 'grid',
      sliceMode: null,
      sliceSelection: [],
      thumbKeys: new Set(),
      thumbKeysLoaded: true,
      promptTooltip: true,
    })
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => {
      root?.unmount()
    })
    root = null
    host?.remove()
    host = null
    __resetTileExpandForTests()
    vi.useRealTimers()
    useStylesStore.setState({ promptTooltip: false })
    vi.restoreAllMocks()
  })

  describe('grid', () => {
    it('off: a name that fits shows nothing, a truncated one shows the name alone at once', async () => {
      useStylesStore.setState({ promptTooltip: false })
      await renderGrid()
      await hover(tile('Short'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(overlays()).toHaveLength(0)
      await leave(tile('Short'), tile('Long Zero'))
      await hover(tile('Long Zero'))
      expect(overlays()).toHaveLength(1)
      expect(overlays()[0].textContent).toBe('Long Zero')
      expect(host!.querySelector('[data-sg-prompt-tip-body]')).toBeNull()
    })

    it('on: a tile whose name fits gets a card after the delay, card width, grows down', async () => {
      await renderGrid()
      await hover(tile('Short'))
      expect(overlays()).toHaveLength(0)
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      const o = overlays()
      expect(o).toHaveLength(1)
      expect(o[0].querySelector('[data-sg-grid-label]')!.textContent).toBe('Short')
      expect(o[0].querySelector('[data-sg-prompt-tip-positive]')!.textContent).toBe('soft light')
      expect(o[0].querySelector('[data-sg-prompt-tip-negative]')!.textContent).toBe('− blur')
      expect(o[0].querySelector('[data-sg-prompt-tip-pack]')!.textContent).toBe('demo_pack')
      expect(o[0].style.width).toBe(`${PROMPT_CARD_WIDTH_PX}px`)
      expect(o[0].style.height).toBe('')
      expect(o[0].style.minHeight).toBe(`${CARD_HEIGHT_NORMAL_PX}px`)
      expect(o[0].style.top).toBe('0px')
      expect(o[0].getAttribute('aria-hidden')).toBe('true')
      expect(o[0].className).toContain('pointer-events-none')
      expect(o[0].className).toContain('z-[5]')
      expect(tile('Short').getAttribute('aria-describedby')).toBe(PROMPT_TIP_BODY_ID)
      expect(o[0].querySelector(`#${PROMPT_TIP_BODY_ID}`)!.getAttribute('role')).toBe('tooltip')
    })

    it('on: a truncated tile waits too, then shows name and body in one root', async () => {
      await renderGrid()
      await hover(tile('Long Zero'))
      expect(overlays()).toHaveLength(0)
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      const o = overlays()
      expect(o).toHaveLength(1)
      expect(o[0].querySelector('[data-sg-grid-label]')!.textContent).toBe('Long Zero')
      expect(o[0].querySelector('[data-sg-prompt-tip-body]')).not.toBeNull()
      expect(o[0].style.width).toBe(`${PROMPT_CARD_WIDTH_PX}px`)
    })

    it('on: both prompts empty shows nothing at all', async () => {
      await renderGrid()
      await hover(tile('Empty'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(overlays()).toHaveLength(0)
      expect(tile('Empty').hasAttribute('aria-describedby')).toBe(false)
    })

    it('on: last row flips up when the card would pass the content end', async () => {
      vi.mocked(measureOverlayHeight).mockReturnValue(120)
      await renderGrid()
      await hover(tile('Ten'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      const rowTop = 2 * ROW_H
      expect(overlays()[0].style.top).toBe(`${rowTop + CARD_HEIGHT_NORMAL_PX - 120}px`)
    })

    // Escape is handled by App (it must not also close the panel): App.promptTipEscape.test.tsx.
    it('on: scroll and context menu take the card down; the grid itself ignores Escape; touch never shows it', async () => {
      await renderGrid()
      await hover(tile('Short'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      await act(async () => {
        scroller().dispatchEvent(new Event('scroll'))
      })
      expect(overlays()).toHaveLength(0)
      expect(tile('Short').hasAttribute('aria-describedby')).toBe(false)

      await leave(tile('Short'), tile('Three'))
      await hover(tile('Three'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      await act(async () => {
        tile('Three').dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 }))
      })
      expect(overlays()).toHaveLength(0)

      await leave(tile('Three'), tile('Four'))
      await hover(tile('Four'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      expect(overlays()).toHaveLength(1)
      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
      })
      expect(overlays()).toHaveLength(1)

      await leave(tile('Four'), grid())
      await hover(tile('Five'), 'touch')
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(overlays()).toHaveLength(0)
    })

    it('slice mode shows no card', async () => {
      useStylesStore.getState().startSliceMode('BODY')
      await act(async () => {
        root!.render(
          <GridScroller>
            <StyleGrid />
          </GridScroller>,
        )
      })
      vi.useFakeTimers()
      const card = host!.querySelector<HTMLElement>('[data-sg-card]')!
      await hover(card)
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(overlays()).toHaveLength(0)
      expect(host!.querySelector('[data-sg-prompt-tip-body]')).toBeNull()
    })
  })

  describe('gallery', () => {
    const galleryCardW = () => {
      const cols = columnsForWidth(GRID_W, minCardWidthForViewPx(false, 'gallery'), GAP)
      return { cols, w: galleryCardWidthPx(GRID_W, cols, GAP) }
    }

    it('off: nothing on hover', async () => {
      useStylesStore.setState({ promptTooltip: false, viewMode: 'gallery' })
      await renderGrid({ viewMode: 'gallery' })
      await hover(host!.querySelector<HTMLElement>('[data-sg-card]')!)
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(popovers()).toHaveLength(0)
    })

    it('on: a popover under the tile after the delay, with the name; the tile itself is untouched', async () => {
      useStylesStore.setState({ viewMode: 'gallery' })
      await renderGrid({ viewMode: 'gallery' })
      await hover(tile('Short'))
      expect(popovers()).toHaveLength(0)
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      const p = popovers()
      expect(p).toHaveLength(1)
      expect(overlays()).toHaveLength(0)
      expect(measureTileLabel).not.toHaveBeenCalled()
      const { w } = galleryCardW()
      expect(p[0].style.top).toBe(`${w + GALLERY_LABEL_HEIGHT_PX + 4}px`)
      expect(p[0].style.width).toBe(`${PROMPT_CARD_WIDTH_PX}px`)
      expect(p[0].style.left).toBe(`${w + GAP}px`)
      expect(p[0].getAttribute('aria-hidden')).toBe('true')
      expect(p[0].className).toContain('pointer-events-none')
      expect(p[0].className).toContain('z-[5]')
      expect(p[0].querySelector('[data-sg-prompt-tip-name]')!.textContent).toBe('Short')
      expect(tile('Short').getAttribute('aria-describedby')).toBe(PROMPT_TIP_BODY_ID)
      expect(tile('Short').contains(p[0])).toBe(false)
    })

    it('on: the last column is clamped into the grid', async () => {
      useStylesStore.setState({ viewMode: 'gallery' })
      await renderGrid({ viewMode: 'gallery' })
      const { cols } = galleryCardW()
      const last = host!.querySelector<HTMLElement>(`[data-sg-card][data-cell-row="0"][data-cell-col="${cols - 1}"]`)!
      await hover(last)
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      expect(popovers()[0].style.left).toBe(`${GRID_W - PROMPT_CARD_WIDTH_PX}px`)
    })

    it('on: a pointerdown on the ★ / ⋯ cluster takes the popover down', async () => {
      useStylesStore.setState({ viewMode: 'gallery' })
      await renderGrid({ viewMode: 'gallery' })
      await hover(tile('Short'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS)
      expect(popovers()).toHaveLength(1)
      const actions = tile('Short').parentElement!.querySelector<HTMLElement>('[data-sg-tile-actions] button')!
      await act(async () => {
        actions.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }))
      })
      expect(popovers()).toHaveLength(0)
    })

    it('on: touch never shows it; empty prompts show nothing', async () => {
      useStylesStore.setState({ viewMode: 'gallery' })
      await renderGrid({ viewMode: 'gallery' })
      await hover(tile('Short'), 'touch')
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(popovers()).toHaveLength(0)
      await hover(tile('Empty'))
      await wait(PROMPT_TIP_SHOW_DELAY_MS * 2)
      expect(popovers()).toHaveLength(0)
    })

    it('row height constant is the gallery row height (geometry, not client rects)', () => {
      const { w } = galleryCardW()
      expect(galleryRowHeightPx(w)).toBe(w + GALLERY_LABEL_HEIGHT_PX + GAP)
    })
  })
})
