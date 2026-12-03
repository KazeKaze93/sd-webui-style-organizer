import { useId } from 'react'
import type { Style } from '../../bridge'
import { truncatePrompt } from '../../lib/promptPreview'
import { sourceLabel } from '../../lib/sourceLabel'
import { NEGATIVE_PREVIEW_MAX_CHARS, POSITIVE_PREVIEW_MAX_CHARS } from './constants'

export type PromptCardBodyProps = {
  style: Style
  /** Gallery passes the name (its tile shows only the image); grid does not. */
  displayName?: string
  /** Element id for aria-describedby; a generated one when omitted. */
  id?: string
}

/**
 * Prompt tooltip content (issue #109): pack, start of the positive prompt, start
 * of the negative prompt. Presentational; renders nothing when both prompts are
 * empty. The surface (border, background) belongs to the caller.
 */
export function PromptCardBody({ style, displayName, id }: PromptCardBodyProps) {
  const generatedId = useId()
  const positive = truncatePrompt(style.prompt, POSITIVE_PREVIEW_MAX_CHARS)
  const negative = truncatePrompt(style.negative_prompt, NEGATIVE_PREVIEW_MAX_CHARS)
  if (!positive && !negative) return null
  const pack = style.source_file ? sourceLabel(style.source_file) : ''
  const packEl = pack ? (
    <span className="shrink-0 font-mono text-[10.5px] text-sg-muted" data-sg-prompt-tip-pack="true">
      {pack}
    </span>
  ) : null

  return (
    <div
      id={id ?? generatedId}
      role="tooltip"
      className="text-[11.5px] leading-snug text-left"
      data-sg-prompt-tip-body="true"
    >
      {displayName != null ? (
        <div className="flex items-baseline justify-between gap-2">
          <span className="min-w-0 font-semibold text-sg-text break-words" data-sg-prompt-tip-name="true">
            {displayName}
          </span>
          {packEl}
        </div>
      ) : (
        packEl && <div className="flex">{packEl}</div>
      )}
      {(displayName != null || packEl) && <div className="my-1.5 h-px bg-sg-border" />}
      {positive && (
        <div
          className="text-sg-muted line-clamp-3 [overflow-wrap:anywhere]"
          data-sg-prompt-tip-positive="true"
        >
          {positive}
        </div>
      )}
      {negative && (
        <div
          className={[
            'truncate rounded bg-sg-danger/10 px-1.5 py-0.5 text-sg-danger-text',
            positive ? 'mt-1' : '',
          ].join(' ')}
          data-sg-prompt-tip-negative="true"
        >
          {`− ${negative}`}
        </div>
      )}
    </div>
  )
}
