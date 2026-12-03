import { useSyncExternalStore } from 'react'
import { HEADER_NARROW_QUERY } from './headerLayout'

function mediaQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(HEADER_NARROW_QUERY)
}

function subscribe(onChange: () => void): () => void {
  const mq = mediaQuery()
  if (!mq) return () => {}
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

function getSnapshot(): boolean {
  return mediaQuery()?.matches ?? false
}

/** True at or below HEADER_NARROW_MAX_PX; false where matchMedia is missing (jsdom). */
export function useHeaderNarrow(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
