import { describe, expect, it } from 'vitest'
import { truncatePrompt } from './promptPreview'

describe('truncatePrompt', () => {
  it('keeps short text as is (trimmed), without an ellipsis', () => {
    expect(truncatePrompt('  soft light, film grain  ', 120)).toBe('soft light, film grain')
  })

  it('text exactly at the limit is not cut', () => {
    expect(truncatePrompt('abcde', 5)).toBe('abcde')
  })

  it('cuts at the limit, drops trailing spaces of the cut and appends …', () => {
    expect(truncatePrompt('abcd efgh', 5)).toBe('abcd…')
    expect(truncatePrompt('abcdefgh', 5)).toBe('abcde…')
  })

  it('keeps wildcard references raw', () => {
    expect(truncatePrompt('__hair_color__, {red|blue} eyes', 120)).toBe('__hair_color__, {red|blue} eyes')
  })

  it('empty, whitespace and missing text give an empty string', () => {
    expect(truncatePrompt('', 10)).toBe('')
    expect(truncatePrompt('   ', 10)).toBe('')
    expect(truncatePrompt(undefined, 10)).toBe('')
  })
})
