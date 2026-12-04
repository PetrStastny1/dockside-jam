// Canonical fingerprint of a level (BRIEF §5): the same puzzle after renaming colours, renaming pair codes,
// renumbering cars or mirroring and rotating the grid gives the same fingerprint, so the campaign never repeats it.

import { DIRECTIONS, type Direction, type Level } from '../../src/content/types.ts'

type Transform = (x: number, y: number, width: number, height: number) => [number, number]

/** The 8 symmetries of the grid: 4 rotations, each optionally mirrored. Rotation is 90° clockwise. */
const SYMMETRIES = [0, 1, 2, 3].flatMap((turns) => [false, true].map((mirror) => ({ turns, mirror })))

const rotate: Transform = (x, y, _width, height) => [height - 1 - y, x]
const mirrorX: Transform = (x, y, width) => [width - 1 - x, y]
const MIRRORED: Record<Direction, Direction> = { N: 'N', E: 'W', S: 'S', W: 'E' }

function transformer(turns: number, mirror: boolean, grid: readonly [number, number]) {
  return {
    grid: (turns % 2 === 0 ? [grid[0], grid[1]] : [grid[1], grid[0]]) as [number, number],
    cell(x: number, y: number): [number, number] {
      let [width, height] = grid
      if (mirror) [x, y] = mirrorX(x, y, width, height)
      for (let turn = 0; turn < turns; turn++) {
        ;[x, y] = rotate(x, y, width, height)
        ;[width, height] = [height, width]
      }
      return [x, y]
    },
    dir(dir: Direction): Direction {
      const start = mirror ? MIRRORED[dir] : dir
      return DIRECTIONS[(DIRECTIONS.indexOf(start) + turns) % DIRECTIONS.length]
    },
  }
}

const byCell = (a: readonly unknown[], b: readonly unknown[]) =>
  (a[1] as number) - (b[1] as number) || (a[0] as number) - (b[0] as number)

/** The smallest serialization over the 8 symmetries, with colours and pair codes named by first use in the schedules. */
export function fingerprint(level: Level): string {
  const colorName = new Map<string, string>()
  const pairName = new Map<string, string>()
  const berths = level.berths.map((schedule) =>
    schedule.map(([color, capacity, pair = null, low = capacity]) => {
      if (!colorName.has(color)) colorName.set(color, String.fromCharCode(97 + colorName.size))
      if (pair !== null && !pairName.has(pair)) pairName.set(pair, String(pairName.size))
      return [colorName.get(color), capacity, pair === null ? null : pairName.get(pair), low]
    }),
  )
  const tarps = new Set(level.tarps ?? [])
  let best: string | null = null
  for (const { turns, mirror } of SYMMETRIES) {
    const t = transformer(turns, mirror, level.grid)
    const cars = level.cars
      .map(([x, y, dir, color, size], id) => [
        ...t.cell(x, y),
        t.dir(dir),
        colorName.get(color),
        size,
        level.switches?.[String(id)] ?? null,
        level.ice?.[String(id)] ?? 0,
        tarps.has(id),
      ])
      .sort(byCell)
    const gates = (level.gates ?? []).map(([x, y, berth, parity]) => [...t.cell(x, y), berth, parity]).sort(byCell)
    const oneway = (level.oneway ?? []).map(([x, y, dir]) => [...t.cell(x, y), t.dir(dir)]).sort(byCell)
    const serialized = JSON.stringify([t.grid, berths, cars, gates, oneway, level.tide?.period ?? null])
    if (best === null || serialized < best) best = serialized
  }
  return best as string
}
