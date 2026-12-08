// Places on the open deck of a ferry (BRIEF v1.4, "Náčrt 6 schválen", 3; docs/decisions/LOG.md, "místa na palubách" and
// "pořadí otevřených míst na palubě"): always a grid of 2 columns and 2 rows of places the size of a car, as in the
// reference, of which exactly as many are open as the ferry takes, column by column from the bow: the left one at the
// bow, the left one at the stern, the right one at the bow, the right one at the stern. The others are closed and never
// taken. A vehicle of 2 lies along the deck in the two places of an open column; vehicles of 2 take their columns
// first, from the left, and single cars fill the open places left in that order, whatever order they boarded in.

import { DECK_ROWS } from './layout.ts'

/** Columns of places across a deck. */
export const DECK_COLUMNS = 2

export interface DeckPlace {
  column: number
  row: number
  /** Rows it covers: 2 for a vehicle of 2. */
  rows: 1 | 2
  /** Index into the boarded vehicles, or `null` for an empty place. */
  vehicle: number | null
  /** Whether the ferry takes a vehicle there; an empty closed place is beyond its capacity. */
  open: boolean
}

/** Places for `capacity` units (1–4) holding vehicles of the given sizes (1 or 2) in boarding order; they fit it. */
export function deckPlaces(capacity: number, sizes: readonly number[]): DeckPlace[] {
  const order = Array.from({ length: DECK_ROWS * DECK_COLUMNS }, (_, index) => ({ column: Math.floor(index / DECK_ROWS), row: index % DECK_ROWS }))
  const free = order.slice(0, capacity)
  const closed = order.slice(capacity)
  const places: DeckPlace[] = []
  sizes.forEach((size, vehicle) => {
    if (size !== DECK_ROWS) return
    const column = free.find((cell) => free.filter((other) => other.column === cell.column).length === DECK_ROWS)!.column
    for (const cell of free.filter((other) => other.column === column)) free.splice(free.indexOf(cell), 1)
    places.push({ column, row: 0, rows: 2, vehicle, open: true })
  })
  sizes.forEach((size, vehicle) => {
    if (size === DECK_ROWS) return
    const { column, row } = free.shift()!
    places.push({ column, row, rows: 1, vehicle, open: true })
  })
  for (const { column, row } of free) places.push({ column, row, rows: 1, vehicle: null, open: true })
  for (const { column, row } of closed) places.push({ column, row, rows: 1, vehicle: null, open: false })
  return places.sort((a, b) => a.row - b.row || a.column - b.column)
}
