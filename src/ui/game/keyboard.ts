// Arrow keys inside the parking grid (BRIEF §4): the nearest car in the pressed direction, ties broken by the lower ID.
// A van covers two cells; both count, so a car beside its tail is as near as one beside its head.

import type { Direction } from '../../content/types.ts'

export interface GridCar {
  id: number
  /** Every cell the car covers as `[x, y]`: one, or head and tail of a van. */
  cells: readonly (readonly [number, number])[]
}

export const ARROW_KEYS: Record<string, Direction> = { ArrowUp: 'N', ArrowRight: 'E', ArrowDown: 'S', ArrowLeft: 'W' }

/** How far `[x, y]` lies in direction `dir`, for comparing cells along the pressed axis. */
const along = ([x, y]: readonly [number, number], dir: Direction): number => (dir === 'N' ? -y : dir === 'S' ? y : dir === 'E' ? x : -x)

/**
 * The car closest to `from` with a cell beyond every cell of `from` in direction `dir`, or `null` when there is none.
 * The distance is the shortest one between a cell of `from` and such a cell of the other car.
 */
export function nearestCar(cars: readonly GridCar[], from: GridCar, dir: Direction): GridCar | null {
  const front = Math.max(...from.cells.map((cell) => along(cell, dir)))
  let best: GridCar | null = null
  let bestDistance = Infinity
  for (const car of cars) {
    if (car.id === from.id) continue
    for (const cell of car.cells) {
      if (along(cell, dir) <= front) continue
      for (const [x, y] of from.cells) {
        const distance = (cell[0] - x) ** 2 + (cell[1] - y) ** 2
        if (distance < bestDistance || (distance === bestDistance && best !== null && car.id < best.id)) {
          best = car
          bestDistance = distance
        }
      }
    }
  }
  return best
}
