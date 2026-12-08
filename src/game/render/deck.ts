// Places on the open deck of a ferry (BRIEF v1.4, "Náčrt 6 schválen", 3): a grid of 2 columns and 2 rows, as in the
// reference, cut into as many places as the ferry takes, so the places always fill the whole deck. A vehicle of 2 lies
// along the deck in two places whose bays together make one bay of two rows: a column of two places, or the whole deck
// of a ferry of 2. Vehicles of 2 take their places first and single cars fill the places left, whatever order they
// boarded in.

import { DECK_ROWS } from './layout.ts'

export interface DeckPlace {
  column: number
  row: number
  /** Columns and rows of the deck grid its bay covers. */
  columns: number
  rows: number
  /** Index into the boarded vehicles, or `null` for an empty place. */
  vehicle: number | null
}

type Bay = Pick<DeckPlace, 'column' | 'row' | 'columns' | 'rows'>

/** The bays of a ferry of each capacity (1–4, content/validate.ts), in boarding order from the bow. */
const BAYS: Record<number, readonly Bay[]> = {
  1: [{ column: 0, row: 0, columns: 2, rows: 2 }],
  2: [
    { column: 0, row: 0, columns: 1, rows: 2 },
    { column: 1, row: 0, columns: 1, rows: 2 },
  ],
  3: [
    { column: 0, row: 0, columns: 1, rows: 1 },
    { column: 1, row: 0, columns: 1, rows: 2 },
    { column: 0, row: 1, columns: 1, rows: 1 },
  ],
  4: [
    { column: 0, row: 0, columns: 1, rows: 1 },
    { column: 1, row: 0, columns: 1, rows: 1 },
    { column: 0, row: 1, columns: 1, rows: 1 },
    { column: 1, row: 1, columns: 1, rows: 1 },
  ],
}

/** The bay of two bays together, when they make one bay of two rows (a vehicle of 2 lies along it). */
function joined(one: Bay, two: Bay): Bay | null {
  const [column, row] = [Math.min(one.column, two.column), Math.min(one.row, two.row)]
  const columns = Math.max(one.column + one.columns, two.column + two.columns) - column
  const rows = Math.max(one.row + one.rows, two.row + two.rows) - row
  const whole = columns * rows === one.columns * one.rows + two.columns * two.rows
  return whole && rows === DECK_ROWS ? { column, row, columns, rows } : null
}

/** Places for `capacity` units holding vehicles of the given sizes (1 or 2) in boarding order; they fit the capacity. */
export function deckPlaces(capacity: number, sizes: readonly number[]): DeckPlace[] {
  const free = [...BAYS[capacity]]
  const places: DeckPlace[] = []
  sizes.forEach((size, vehicle) => {
    if (size !== DECK_ROWS) return
    for (let one = 0; one < free.length; one++) {
      for (let two = one + 1; two < free.length; two++) {
        const bay = joined(free[one], free[two])
        if (bay === null) continue
        places.push({ ...bay, vehicle })
        free.splice(two, 1)
        free.splice(one, 1)
        return
      }
    }
  })
  sizes.forEach((size, vehicle) => {
    if (size === DECK_ROWS) return
    const bay = free.shift()
    if (bay) places.push({ ...bay, vehicle })
  })
  for (const bay of free) places.push({ ...bay, vehicle: null })
  return places.sort((a, b) => a.row - b.row || a.column - b.column)
}
