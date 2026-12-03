/** @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PROMPT_TOOLTIP_STORAGE_KEY, loadPromptTooltip, useStylesStore } from './stylesStore'

describe('prompt tooltip toggle', () => {
  beforeEach(() => {
    localStorage.clear()
    useStylesStore.setState({ promptTooltip: false })
  })
  afterEach(() => {
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('defaults to off when nothing is stored', () => {
    expect(loadPromptTooltip()).toBe(false)
  })

  it('a fresh store reads the stored value', async () => {
    localStorage.setItem(PROMPT_TOOLTIP_STORAGE_KEY, '1')
    vi.resetModules()
    const fresh = await import('./stylesStore')
    expect(fresh.useStylesStore.getState().promptTooltip).toBe(true)
  })

  it('setPromptTooltip updates the store and persists under sg_prompt_tooltip', () => {
    useStylesStore.getState().setPromptTooltip(true)
    expect(useStylesStore.getState().promptTooltip).toBe(true)
    expect(localStorage.getItem('sg_prompt_tooltip')).toBe('1')
    useStylesStore.getState().setPromptTooltip(false)
    expect(useStylesStore.getState().promptTooltip).toBe(false)
    expect(localStorage.getItem('sg_prompt_tooltip')).toBe('0')
  })

  it.each(['', '0', 'true', 'on', '{"on":true}'])('a stored value %j reads as off', (raw) => {
    localStorage.setItem(PROMPT_TOOLTIP_STORAGE_KEY, raw)
    expect(loadPromptTooltip()).toBe(false)
  })

  it('a throwing localStorage reads as off and setPromptTooltip still switches', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(loadPromptTooltip()).toBe(false)
    expect(() => useStylesStore.getState().setPromptTooltip(true)).not.toThrow()
    expect(useStylesStore.getState().promptTooltip).toBe(true)
  })
})
