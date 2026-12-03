/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { sendToHost } from './bridge'
import { PROMPT_TIP_SHOW_DELAY_MS } from './components/grid/constants'
import { __resetFocusSourceForTests } from './lib/focusSource'
import { __resetGridFocusForTests } from './lib/gridFocus'
import { __resetLayerStackForTests } from './lib/layerStack'
import {
  __resetTileExpandForTests,
  getExpandedTile,
  setPromptTipEnabled,
  setTileHover,
} from './lib/tileExpand'
import { useStylesStore } from './store/stylesStore'

vi.mock('./bridge', async () => {
  const actual = await vi.importActual<typeof import('./bridge')>('./bridge')
  return { ...actual, sendToHost: vi.fn() }
})

const sendToHostMock = vi.mocked(sendToHost)
const closeRequests = () =>
  sendToHostMock.mock.calls.filter(([msg]) => (msg as { type?: string }).type === 'SG_CLOSE_REQUEST')

describe('Escape with a visible prompt card (#109)', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null
  let tileEl: HTMLElement | null = null

  const pressEscape = async () => {
    await act(async () => {
      ;(document.activeElement ?? document.body).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
      )
    })
  }

  /** A prompt card as the grid would show it: hover entry with a card, after the delay. */
  const showCard = async () => {
    const tile = document.createElement('button')
    document.body.appendChild(tile)
    tileEl = tile
    vi.useFakeTimers()
    await act(async () => {
      setPromptTipEnabled(true)
      setTileHover(tile, {
        row: 0, col: 0, styleKey: 'webui/a.csv\0LIGHT_Soft', textWidth: 10, chrome: 10,
        ring: false, truncated: false, promptTip: true, tile,
      })
      vi.advanceTimersByTime(PROMPT_TIP_SHOW_DELAY_MS)
    })
    vi.useRealTimers()
    expect(getExpandedTile()?.bodyVisible).toBe(true)
    return tile
  }

  beforeEach(async () => {
    __resetGridFocusForTests()
    __resetLayerStackForTests()
    __resetFocusSourceForTests()
    __resetTileExpandForTests()
    useStylesStore.setState({ viewMode: 'grid', activeCategory: null, promptTooltip: true })
    sendToHostMock.mockClear()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ backups: [], thumbnails_bytes: 0 }), { status: 200 })),
    )
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    await act(async () => {
      root!.render(<App />)
    })
  })

  afterEach(() => {
    act(() => root?.unmount())
    root = null
    host?.remove()
    host = null
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    __resetTileExpandForTests()
    __resetLayerStackForTests()
    __resetFocusSourceForTests()
    useStylesStore.setState({ promptTooltip: false })
    tileEl?.remove()
    tileEl = null
  })

  it('the first Escape hides the card and keeps the panel; the second closes the panel', async () => {
    const tile = await showCard()
    sendToHostMock.mockClear()

    await pressEscape()
    expect(getExpandedTile()).toBeNull()
    expect(tile.hasAttribute('aria-describedby')).toBe(false)
    expect(closeRequests()).toHaveLength(0)

    await pressEscape()
    expect(closeRequests()).toHaveLength(1)
  })

  it('with no card, Escape closes the panel at once', async () => {
    sendToHostMock.mockClear()
    await pressEscape()
    expect(closeRequests()).toHaveLength(1)
  })
})
