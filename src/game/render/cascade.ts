// Timing of one move (BRIEF §8 "Více akcí po jednom klepnutí"): the first two departures play at full length, the
// parts after them speed up so that the whole move takes at most the cascade maximum. Pure, so it is unit tested.

export interface Step {
  /** Full duration in ms. */
  duration: number
  /** Share of the duration after which the next step may start: 1 waits for the end, 0 runs alongside. */
  lead: number
  departure: boolean
}

/** Length of a sequence: the steps start one after another by their lead, the last one runs to its end. */
export function sequenceLength(steps: readonly Step[], durations: readonly number[]): number {
  let start = 0
  let end = 0
  steps.forEach((step, index) => {
    end = Math.max(end, start + durations[index])
    start += durations[index] * step.lead
  })
  return end
}

/** Durations for the steps of one move so the sequence fits into `maximum` ms. */
export function cascadeDurations(steps: readonly Step[], maximum: number): number[] {
  const full = steps.map((step) => step.duration)
  const total = sequenceLength(steps, full)
  if (total <= maximum) return full
  // Steps up to and including the second departure keep their length when they fit; the rest share what is left.
  let secondDeparture = -1
  let departures = 0
  steps.forEach((step, index) => {
    if (step.departure && ++departures === 2 && secondDeparture < 0) secondDeparture = index
  })
  const head = secondDeparture < 0 ? 0 : secondDeparture + 1
  const headLength = sequenceLength(steps.slice(0, head), full.slice(0, head))
  if (head === 0 || headLength >= maximum) return full.map((duration) => (duration * maximum) / total)
  const tailStart = steps.slice(0, head).reduce((start, step) => start + step.duration * step.lead, 0)
  const tailScale = (maximum - tailStart) / sequenceLength(steps.slice(head), full.slice(head))
  return full.map((duration, index) => (index < head ? duration : duration * Math.min(1, tailScale)))
}
