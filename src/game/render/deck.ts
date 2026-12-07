// Places on the open deck of a ferry (BRIEF, revision of 7 Dec 2026): columns of `DECK_ROWS` cells side by side, as
// many as the capacity needs, every vehicle upright at the scale of the parking. A vehicle of 2 always lies in one
// column as one picture, so vehicles of 2 take whole columns first and single cars fill the places left, whatever order
// they boarded in.

import { DECK_ROWS } from './layout.ts'

export interface DeckPlace {
  column: number
  row: number
  /** Cells it covers down its column: 2 for a vehicle of 2. */
  span: number
  /** Index into the boarded vehicles, or `null` for an empty place. */
  vehicle: number | null
}

/** Places for `capacity` units holding vehicles of the given sizes (1 or 2) in boarding order; they fit the capacity. */
export function deckPlaces(capacity: number, sizes: readonly number[]): DeckPlace[] {
  const columns = Array.from({ length: Math.ceil(capacity / DECK_ROWS) }, (_, column) => Math.min(DECK_ROWS, capacity - column * DECK_ROWS))
  const taken = columns.map((rows) => Array<boolean>(rows).fill(false))
  const places: DeckPlace[] = []
  sizes.forEach((size, vehicle) => {
    if (size !== DECK_ROWS) return
    const column = taken.findIndex((rows) => rows.length === DECK_ROWS && !rows.includes(true))
    taken[column].fill(true)
    places.push({ column, row: 0, span: DECK_ROWS, vehicle })
  })
  const free = taken.flatMap((rows, column) => rows.flatMap((place, row) => (place ? [] : [{ column, row }])))
  sizes.forEach((size, vehicle) => {
    if (size === DECK_ROWS) return
    const place = free.shift()
    if (place) places.push({ ...place, span: 1, vehicle })
  })
  for (const place of free) places.push({ ...place, span: 1, vehicle: null })
  return places.sort((a, b) => a.column - b.column || a.row - b.row)
}
