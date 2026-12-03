/** True when the style has a positive or a negative prompt to preview. */
export function hasPromptPreview(style: {
  prompt?: string | null
  negative_prompt?: string | null
}): boolean {
  return Boolean((style.prompt ?? '').trim() || (style.negative_prompt ?? '').trim())
}

/**
 * Start of a prompt for the tile tooltip: trimmed, cut to `max` characters,
 * with "…" only when something was cut. Raw text: wildcard references such as
 * __name__ and {a|b} stay as written.
 */
export function truncatePrompt(text: string | null | undefined, max: number): string {
  const trimmed = (text ?? '').trim()
  if (trimmed.length <= max) return trimmed
  return `${trimmed.slice(0, Math.max(0, max)).trimEnd()}…`
}
