/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { Style } from '../../bridge'
import { hasPromptPreview } from '../../lib/promptPreview'
import { NEGATIVE_PREVIEW_MAX_CHARS, POSITIVE_PREVIEW_MAX_CHARS } from './constants'
import { PromptCardBody } from './PromptCardBody'

function style(over: Partial<Style> = {}): Style {
  return {
    name: 'LIGHT_Soft',
    display_name: 'Soft',
    source_file: 'data/demo/styles_light.csv',
    prompt: 'soft light, __lamp__, {warm|cool} tone',
    negative_prompt: 'harsh shadow',
    description: '',
    category: 'LIGHT',
    ...over,
  }
}

describe('PromptCardBody', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null
  const q = (sel: string) => host!.querySelector<HTMLElement>(sel)

  const render = async (node: React.ReactNode) => {
    await act(async () => root!.render(node))
  }

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => {
    act(() => root?.unmount())
    host?.remove()
    root = null
    host = null
  })

  it('grid: pack, raw positive, negative with a minus prefix; no name; role tooltip with the given id', async () => {
    await render(<PromptCardBody style={style()} id="tip" />)
    const body = q('[data-sg-prompt-tip-body]')!
    expect(body.getAttribute('role')).toBe('tooltip')
    expect(body.id).toBe('tip')
    expect(q('[data-sg-prompt-tip-name]')).toBeNull()
    expect(q('[data-sg-prompt-tip-pack]')!.textContent).toBe('styles_light')
    expect(q('[data-sg-prompt-tip-positive]')!.textContent).toBe('soft light, __lamp__, {warm|cool} tone')
    expect(q('[data-sg-prompt-tip-negative]')!.textContent).toBe('− harsh shadow')
  })

  it('gallery: the name row carries the pack', async () => {
    await render(<PromptCardBody style={style()} displayName="Soft" />)
    const name = q('[data-sg-prompt-tip-name]')!
    expect(name.textContent).toBe('Soft')
    expect(name.parentElement!.contains(q('[data-sg-prompt-tip-pack]'))).toBe(true)
    expect(q('[data-sg-prompt-tip-body]')!.id).not.toBe('')
  })

  it('truncates at the limits with an ellipsis', async () => {
    const longPos = 'a'.repeat(POSITIVE_PREVIEW_MAX_CHARS + 30)
    const longNeg = 'b'.repeat(NEGATIVE_PREVIEW_MAX_CHARS + 30)
    await render(<PromptCardBody style={style({ prompt: longPos, negative_prompt: longNeg })} />)
    expect(q('[data-sg-prompt-tip-positive]')!.textContent).toBe(`${'a'.repeat(POSITIVE_PREVIEW_MAX_CHARS)}…`)
    expect(q('[data-sg-prompt-tip-negative]')!.textContent).toBe(`− ${'b'.repeat(NEGATIVE_PREVIEW_MAX_CHARS)}…`)
  })

  it('omits empty parts', async () => {
    await render(<PromptCardBody style={style({ negative_prompt: '  ' })} />)
    expect(q('[data-sg-prompt-tip-negative]')).toBeNull()
    await render(<PromptCardBody style={style({ prompt: '' })} />)
    expect(q('[data-sg-prompt-tip-positive]')).toBeNull()
    expect(q('[data-sg-prompt-tip-negative]')).not.toBeNull()
  })

  it('both prompts empty: renders nothing', async () => {
    const empty = style({ prompt: '', negative_prompt: '' })
    expect(hasPromptPreview(empty)).toBe(false)
    await render(<PromptCardBody style={empty} displayName="Soft" />)
    expect(host!.innerHTML).toBe('')
  })

  it('colors only through sg-* tokens', async () => {
    await render(<PromptCardBody style={style()} displayName="Soft" />)
    expect(host!.innerHTML).not.toMatch(/(?:text|bg)-(?:slate|red|gray|white|black)\b/)
    expect(q('[data-sg-prompt-tip-negative]')!.className).toContain('text-sg-danger-text')
    expect(q('[data-sg-prompt-tip-positive]')!.className).toContain('text-sg-muted')
  })
})
