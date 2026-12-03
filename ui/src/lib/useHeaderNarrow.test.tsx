/** @vitest-environment jsdom */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HEADER_NARROW_QUERY } from './headerLayout'
import { useHeaderNarrow } from './useHeaderNarrow'

let root: Root | null = null
let host: HTMLDivElement | null = null
let seen: boolean[] = []

function Probe() {
  seen.push(useHeaderNarrow())
  return null
}

const render = () =>
  act(() => {
    root!.render(<Probe />)
  })

beforeEach(() => {
  seen = []
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  vi.unstubAllGlobals()
})

describe('useHeaderNarrow', () => {
  it('returns false without matchMedia (jsdom)', () => {
    vi.stubGlobal('matchMedia', undefined)
    render()
    expect(seen.at(-1)).toBe(false)
  })

  it('reads the (max-width: 799px) query and follows its change event', () => {
    expect(HEADER_NARROW_QUERY).toBe('(max-width: 799px)')
    let matches = false
    const listeners = new Set<() => void>()
    const queries: string[] = []
    vi.stubGlobal('matchMedia', (query: string) => {
      queries.push(query)
      return {
        get matches() {
          return matches
        },
        media: query,
        addEventListener: (_: string, fn: () => void) => listeners.add(fn),
        removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
      }
    })
    render()
    expect(seen.at(-1)).toBe(false)
    expect(queries.every((q) => q === HEADER_NARROW_QUERY)).toBe(true)
    expect(listeners.size).toBe(1)

    matches = true
    act(() => listeners.forEach((fn) => fn()))
    expect(seen.at(-1)).toBe(true)

    matches = false
    act(() => listeners.forEach((fn) => fn()))
    expect(seen.at(-1)).toBe(false)

    act(() => root?.unmount())
    root = null
    expect(listeners.size).toBe(0)
  })
})
