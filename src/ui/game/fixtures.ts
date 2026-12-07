// Development and test fixtures of the game screen: levels that show the mechanics for visual checks. Loaded only
// behind `import.meta.env.DEV`, so they never reach a production build.

import type { Level, VehicleTypeId } from '../../content/types.ts'

export interface ScreenFixture {
  /** Port whose backdrop, skin and upgrades the fixture uses. */
  portId: string
  level: Level
  levelNumber: number
  vehicleTypes: VehicleTypeId[]
  /** Show the port skin in its gold variant and every upgrade as bought. */
  gold: boolean
  allUpgrades: boolean
}

/** All ten colours and every mechanic: van, gate, switch, pair, tarp, ice, tide and one-way lane. */
const mechanics: ScreenFixture = {
  portId: 'barcelona',
  levelNumber: 241,
  gold: true,
  allUpgrades: true,
  vehicleTypes: ['truck', 'car', 'caravan', 'car', 'car', 'car', 'caravan', 'car', 'car', 'car', 'car', 'bus', 'car', 'car', 'caravan', 'car'],
  level: {
    grid: [6, 6],
    cars: [
      [1, 2, 'E', 'R', 2],
      [1, 0, 'E', 'B', 1],
      [2, 0, 'N', 'Y', 1],
      [4, 0, 'W', 'G', 1],
      [5, 0, 'N', 'O', 1],
      [0, 1, 'W', 'V', 1],
      [1, 1, 'S', 'P', 1],
      [2, 1, 'E', 'T', 1],
      [4, 1, 'N', 'W', 1],
      [5, 1, 'E', 'K', 1],
      [0, 3, 'S', 'R', 1],
      [2, 3, 'E', 'B', 2],
      [3, 3, 'E', 'G', 1],
      [5, 4, 'S', 'B', 1],
      [1, 5, 'S', 'G', 1],
      [4, 5, 'W', 'Y', 1],
    ],
    berths: [
      [['R', 2, 'A'], ['B', 2, null, 1], ['Y', 1], ['G', 2], ['O', 1], ['V', 1], ['P', 1]],
      [['T', 1, 'A'], ['W', 2, null, 1], ['K', 1], ['R', 1], ['B', 2], ['Y', 1], ['G', 1]],
    ],
    gates: [[3, 0, 0, 1]],
    oneway: [[3, 1, 'W']],
    switches: { '6': 0 },
    tarps: [1, 11],
    ice: { '8': 2 },
    tide: { period: 2 },
  },
}

export const fixtures: Record<string, ScreenFixture> = { mechanics }
