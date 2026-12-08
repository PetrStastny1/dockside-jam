// Places on the open deck of a ferry (BRIEF v1.4, "Po náčrtu 4", 4): in rows of two side by side from the bow, as in
// the reference, a single place in the middle of the deck; every vehicle upright at the scale of the deck. A vehicle of
// 2 lies along the deck as one picture over two rows of one column, so vehicles of 2 take whole columns first and single
// cars fill the places left, whatever order they boarded in. A ferry of 2 places with a vehicle of 2 aboard has one
// column of two rows in the middle.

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
  const across = capacity === 1 || (capacity === DECK_ROWS && sizes.includes(DECK_ROWS)) ? 1 : 2
  const units = Array.from({ length: capacity }, (_, unit) => ({ column: unit % across, row: Math.floor(unit / across), taken: false }))
  const places: DeckPlace[] = []
  sizes.forEach((size, vehicle) => {
    if (size !== DECK_ROWS) return
    const column = Array.from({ length: across }, (_, index) => index).find((index) => {
      const free = units.filter((unit) => unit.column === index && !unit.taken)
      return free.length >= DECK_ROWS
    })
    if (column === undefined) return
    const lane = units.filter((unit) => unit.column === column).slice(0, DECK_ROWS)
    for (const unit of lane) unit.taken = true
    places.push({ column, row: lane[0].row, span: DECK_ROWS, vehicle })
  })
  const free = units.filter((unit) => !unit.taken)
  sizes.forEach((size, vehicle) => {
    if (size === DECK_ROWS) return
    const unit = free.shift()
    if (unit) places.push({ column: unit.column, row: unit.row, span: 1, vehicle })
  })
  for (const unit of free) places.push({ column: unit.column, row: unit.row, span: 1, vehicle: null })
  return places.sort((a, b) => a.row - b.row || a.column - b.column)
}
