// The one clock of the meta layer (BRIEF §14): the system time, or in development and test builds a start time from
// `?now=<ISO date>` that stands still, so tests see the same day and time throughout. Production builds ignore it.

import { settableClock } from '../game/meta/session.ts'
import type { Clock } from '../game/meta/types.ts'

export interface ClockSource {
  /** `location.search`. */
  search: string
  /** `?now=` is honoured (development server and test builds). */
  allowOverride: boolean
  systemNow(): number
}

/** Start time asked for by `?now=`, or `null` when there is none, it is not allowed or it is not a date. */
export function requestedNow({ search, allowOverride }: Omit<ClockSource, 'systemNow'>): number | null {
  if (!allowOverride) return null
  const value = new URLSearchParams(search).get('now')
  if (value === null) return null
  const ms = Date.parse(value)
  return Number.isNaN(ms) ? null : ms
}

export function appClock(source: ClockSource): Clock {
  const start = requestedNow(source)
  return start === null ? { now: source.systemNow } : settableClock(start)
}
