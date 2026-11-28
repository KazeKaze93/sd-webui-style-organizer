/**
 * Host prompt-presence helpers (javascript/style_grid/prompt-presence.js):
 * what keeps a style selected, and what selects one from typed text.
 */
import { describe, expect, it } from 'vitest'

import {
  appliedRecordPresent,
  detectPresentStyles,
  promptContext,
  removeTemplateTags,
  styleFullyPresent,
  tagKey,
} from '../../../javascript/style_grid/prompt-presence.js'

type S = { name: string; source_file: string; prompt: string; negative_prompt: string }
const style = (name: string, prompt: string, negative_prompt = '', source_file = 'styles/a.csv'): S =>
  ({ name, source_file, prompt, negative_prompt })

const record = (prompt: string | null, negative: string | null = '', wrapTemplate: string | null = null) => ({
  prompt, negative, wrapTemplate, negWrapTemplate: null,
})

describe('tagKey', () => {
  it('drops weight, paren layers and case', () => {
    expect(tagKey('(Hotel Room:1.3)')).toBe('hotel room')
    expect(tagKey('((full  body))')).toBe('full body')
    expect(tagKey('{sg:scene:Hotel_Room}')).toBe('{sg:scene:hotel_room}')
  })
})

describe('styleFullyPresent', () => {
  it('needs every tag on both sides, in any order and weight', () => {
    const s = style('Mating Press', 'mating press, (from above:1.2)', 'lowres')
    expect(styleFullyPresent(s, promptContext('from above, 1girl, mating press', 'lowres'))).toBe(true)
    expect(styleFullyPresent(s, promptContext('mating press', 'lowres'))).toBe(false)
    expect(styleFullyPresent(s, promptContext('from above, mating press', ''))).toBe(false)
  })

  it('never matches a style with nothing to look for', () => {
    expect(styleFullyPresent(style('Empty', ''), promptContext('a, b', ''))).toBe(false)
    expect(styleFullyPresent(style('Bare wrap', '{prompt}'), promptContext('a, b', ''))).toBe(false)
  })

  it('matches a {prompt} template by its prefix and suffix', () => {
    const s = style('Wrap', 'masterpiece, {prompt}, film grain')
    expect(styleFullyPresent(s, promptContext('masterpiece, 1girl, film grain', ''))).toBe(true)
    expect(styleFullyPresent(s, promptContext('1girl, film grain', ''))).toBe(false)
  })
})

describe('appliedRecordPresent', () => {
  it('stays while any added tag is left, leaves when all are gone', () => {
    const r = record('mating press, from above')
    expect(appliedRecordPresent(r, promptContext('1girl, from above', ''))).toBe(true)
    expect(appliedRecordPresent(r, promptContext('1girl', ''))).toBe(false)
    expect(appliedRecordPresent(r, promptContext('', ''))).toBe(false)
  })

  it('a negative left over does not keep a style whose positive tags are gone', () => {
    const r = record('(selfie:1.3), holding phone', 'tripod')
    expect(appliedRecordPresent(r, promptContext('full body', 'close-up, tripod'))).toBe(false)
  })

  it('a negative-only style is judged by its negative', () => {
    const r = record('', 'lowres, blurry')
    expect(appliedRecordPresent(r, promptContext('', 'lowres'))).toBe(true)
    expect(appliedRecordPresent(r, promptContext('', 'jpeg'))).toBe(false)
  })

  it('keeps a record that added nothing (its tags were already typed)', () => {
    expect(appliedRecordPresent(record('', ''), promptContext('', ''))).toBe(true)
  })

  it('wrap record leaves when neither prefix nor suffix is left', () => {
    const r = record(null, '', 'masterpiece, {prompt}, film grain')
    expect(appliedRecordPresent(r, promptContext('1girl, film grain', ''))).toBe(true)
    expect(appliedRecordPresent(r, promptContext('1girl', ''))).toBe(false)
  })
})

describe('detectPresentStyles', () => {
  const none = { sourceFile: '', isSelected: () => false, selected: [] as S[] }

  it('finds styles whose whole text is typed', () => {
    const cat = [style('Full Body', 'full body'), style('Selfie', 'selfie, phone')]
    const got = detectPresentStyles(cat, promptContext('1girl, full body, phone', ''), none)
    expect(got.map((s: S) => s.name)).toEqual(['Full Body'])
  })

  it('keeps to the active pack', () => {
    const cat = [style('Full Body', 'full body', '', 'styles/a.csv'), style('Wide', 'full body', '', 'styles/b.csv')]
    const got = detectPresentStyles(cat, promptContext('full body', ''), { ...none, sourceFile: 'styles\\b.csv' })
    expect(got.map((s: S) => s.name)).toEqual(['Wide'])
  })

  it('with all packs, skips a name found in more than one pack', () => {
    const cat = [style('Full Body', 'full body', '', 'styles/a.csv'), style('Full Body', 'full body', '', 'styles/b.csv')]
    expect(detectPresentStyles(cat, promptContext('full body', ''), none)).toEqual([])
  })

  it('skips selected styles and styles inside a larger one', () => {
    const big = style('Mating Press', 'mating press, full body')
    const small = style('Full Body', 'full body')
    const ctx = promptContext('mating press, full body', '')
    expect(detectPresentStyles([big, small], ctx, none).map((s: S) => s.name)).toEqual(['Mating Press'])
    const selected = { sourceFile: '', isSelected: (s: S) => s === big, selected: [big] }
    expect(detectPresentStyles([big, small], ctx, selected)).toEqual([])
  })
})

describe('removeTemplateTags', () => {
  it('removes scattered tags whatever their weight', () => {
    expect(removeTemplateTags('mating press, 1girl, (from above:1.2), smile', 'mating press, from above'))
      .toBe('1girl, smile')
  })
})
