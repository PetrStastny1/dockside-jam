// Arrow keys inside the parking grid (BRIEF §4): the nearest car in the pressed direction, ties broken by the lower ID.

import type { Direction } from '../../content/types.ts'

export interface GridCar {
  id: number
  x: number
  y: number
}

export const ARROW_KEYS: Record<string, Direction> = { ArrowUp: 'N', ArrowRight: 'E', ArrowDown: 'S', ArrowLeft: 'W' }

/** The car closest to `from` that lies in direction `dir`, or `null` when there is none. */
export function nearestCar(cars: readonly GridCar[], from: GridCar, dir: Direction): GridCar | null {
  const ahead = (car: GridCar) =>
    dir === 'N' ? car.y < from.y : dir === 'S' ? car.y > from.y : dir === 'E' ? car.x > from.x : car.x < from.x
  let best: GridCar | null = null
  let bestDistance = Infinity
  for (const car of cars) {
    if (car.id === from.id || !ahead(car)) continue
    const distance = (car.x - from.x) ** 2 + (car.y - from.y) ** 2
    if (distance < bestDistance || (distance === bestDistance && best !== null && car.id < best.id)) {
      best = car
      bestDistance = distance
    }
  }
  return best
}
