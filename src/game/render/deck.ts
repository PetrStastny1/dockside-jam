// Places on the open deck of a ferry (BRIEF v1.4, "Náčrt 6 schválen", 3; docs/decisions/LOG.md, "místa na palubách"):
// always a grid of 2 columns and 2 rows of places the size of a car, as in the reference, of which exactly as many are
// open as the ferry takes, from the bow; the others are closed. A vehicle of 2 lies along the deck in the two places of a
// column. Vehicles of 2 take their columns first, from the left, and single cars fill the places left from the bow,
// whatever order they boarded in; the open places left over follow them.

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
  const free = Array.from({ length: DECK_ROWS * DECK_COLUMNS }, (_, index) => ({ column: index % DECK_COLUMNS, row: Math.floor(index / DECK_COLUMNS) }))
  const take = (column: number, row: number) => free.splice(free.findIndex((cell) => cell.column === column && cell.row === row), 1)
  const places: DeckPlace[] = []
  let units = capacity
  sizes.forEach((size, vehicle) => {
    if (size !== DECK_ROWS) return
    const column = free.find((cell) => cell.row === 0 && free.some((other) => other.column === cell.column && other.row === 1))!.column
    take(column, 0)
    take(column, 1)
    places.push({ column, row: 0, rows: 2, vehicle, open: true })
    units -= size
  })
  sizes.forEach((size, vehicle) => {
    if (size === DECK_ROWS) return
    const { column, row } = free.shift()!
    places.push({ column, row, rows: 1, vehicle, open: true })
    units -= size
  })
  free.forEach(({ column, row }, index) => places.push({ column, row, rows: 1, vehicle: null, open: index < units }))
  return places.sort((a, b) => a.row - b.row || a.column - b.column)
}
