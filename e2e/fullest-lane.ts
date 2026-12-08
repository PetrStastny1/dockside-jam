import { expect, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { CarData, Direction, Level } from '../src/content/types.ts'
import { LANE } from '../src/game/render/layout.ts'
import type { readScene } from './sketch-measure.ts'
import { campaignWins, gameScreen, idle, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// The fullest lane of the campaign (BRIEF v1.4, "Doplněk k WP21f: nejplnější pruh"): the row or column holding the most
// vehicles lying along it, counted from the levels on disk; between lanes with as many, the one with the most cells
// taken (a van is longer), then the first in the campaign. Measured on screen by `laneFit`.

export interface FullestLane {
  levelId: string
  port: string
  level: number
  /** The level's number in the campaign. */
  number: number
  line: 'row' | 'column'
  /** Index of the row (y) or column (x). */
  index: number
  /** Car IDs of the lane, from the start of the line (x or y 0). */
  carIds: number[]
  /** Cells along the line of each of them, in that order. */
  cells: number[][]
  directions: Direction[]
}

const alongRow = (dir: Direction) => dir === 'E' || dir === 'W'

/** The cells along the line of a vehicle: its head and, for a van, the cell behind it. */
function cellsOf([x, y, dir, , size]: CarData): number[] {
  const head = alongRow(dir) ? x : y
  const behind = dir === 'E' || dir === 'S' ? head - 1 : head + 1
  return size === 2 ? [head, behind].sort((a, b) => a - b) : [head]
}

export function fullestLane(): FullestLane {
  let best: FullestLane | null = null
  let bestTaken = 0
  for (const [portIndex, port] of campaign.entries()) {
    const files = readdirSync(`src/content/ports/${port}/levels`).filter((file) => /^\d+\.json$/.test(file)).sort()
    for (const file of files) {
      const level = Number.parseInt(file, 10)
      const data = JSON.parse(readFileSync(`src/content/ports/${port}/levels/${file}`, 'utf8')) as Level
      const lanes = new Map<string, number[]>()
      data.cars.forEach((car, carId) => {
        const key = alongRow(car[2]) ? `row ${car[1]}` : `column ${car[0]}`
        lanes.set(key, [...(lanes.get(key) ?? []), carId])
      })
      for (const [key, ids] of lanes) {
        const carIds = ids.sort((a, b) => cellsOf(data.cars[a])[0] - cellsOf(data.cars[b])[0])
        const cells = carIds.map((carId) => cellsOf(data.cars[carId]))
        const taken = cells.flat().length
        if (best && (carIds.length < best.carIds.length || (carIds.length === best.carIds.length && taken <= bestTaken))) continue
        const [line, index] = key.split(' ')
        best = {
          levelId: `${port}:${level}`,
          port,
          level,
          number: portIndex * LEVELS_PER_PORT + level,
          line: line as 'row' | 'column',
          index: Number(index),
          carIds,
          cells,
          directions: carIds.map((carId) => data.cars[carId][2]),
        }
        bestTaken = taken
      }
    }
  }
  if (!best) throw new Error('the campaign has no cars')
  return best
}

type Scene = Awaited<ReturnType<typeof readScene>>
type Box = { left: number; top: number; width: number; height: number }

/** The reference arrow is 68 of a free cell's 0.39 long, its head 25 of them; in a margin it takes 0.9 of the room. */
const ARROW = { ofCell: 0.39, head: 25 / 68, ofRoom: 0.9 }

/**
 * The lane `lane` as drawn in `scene`, in px on screen along it: what its vehicles need (their pictures, the gaps of
 * the reference between them, `LANE.apart` of the pitch there, and room for the head of an arrow pointing out of either
 * end) against the asphalt along its line, and whether it fits: as long as that, the gaps kept, the pictures and their
 * arrows on the asphalt and no arrow over a car.
 */
export function laneFit(scene: Scene, lane: FullestLane) {
  const column = lane.line === 'column'
  const middle = (x: number, y: number) => scene.cellMiddles[y * scene.cols + x]
  /** Position on screen along the line of the middle of its cell `step`; the pitch from the cell `from` to the next. */
  const at = (step: number) => (column ? middle(lane.index, step).y : middle(step, lane.index).x)
  const steps = column ? scene.rows : scene.cols
  const pitchAt = (from: number) => Math.abs(at(Math.min(from + 1, steps - 1)) - at(Math.min(from + 1, steps - 1) - 1))
  const pictures = lane.carIds.map((carId) => scene.cars.find((car) => car.id === String(carId))!.picture)
  const [start, end] = column ? (['top', 'height'] as const) : (['left', 'width'] as const)
  const lengths = pictures.map((picture) => picture[end])
  const gaps = pictures.slice(1).map((picture, index) => {
    const before = pictures[index]
    const between = lane.cells[index][lane.cells[index].length - 1]
    return { now: picture[start] - (before[start] + before[end]), reference: LANE.apart * pitchAt(between) }
  })
  // An arrow out of the first or last vehicle of the lane lies in the margin of the asphalt beyond it.
  const outward = [lane.directions[0] === (column ? 'N' : 'W') ? 0 : -1, lane.directions[lane.carIds.length - 1] === (column ? 'S' : 'E') ? lane.carIds.length - 1 : -1].filter((index) => index >= 0)
  const headOf = (step: number) => (ARROW.ofCell * ARROW.head * pitchAt(step) * scene.cell) / (scene.cell + scene.gap)
  const ends = outward.map((index) => {
    const cells = lane.cells[index]
    const step = index === 0 ? cells[0] : cells[cells.length - 1]
    const arrow = scene.arrows.find((painted) => painted.car === String(lane.carIds[index]))!
    return { car: lane.carIds[index], head: headOf(step), shown: arrow.length }
  })
  const needed = lengths.reduce((sum, length) => sum + length, 0) + gaps.reduce((sum, gap) => sum + gap.reference, 0) + ends.reduce((sum, arrow) => sum + arrow.head / ARROW.ofRoom, 0)
  // The asphalt narrows linearly up the screen from its near width to its far width; a box lies on it at its top.
  const { asphalt } = scene
  const centre = scene.board.left + scene.board.width / 2
  const halfAt = (y: number) => (asphalt.far + ((asphalt.near - asphalt.far) * (y - asphalt.top)) / (asphalt.bottom - asphalt.top)) / 2
  const available = column ? asphalt.bottom - asphalt.top : 2 * halfAt(middle(0, lane.index).y)
  const onAsphalt = (box: Box) =>
    box.top >= asphalt.top - 0.5 &&
    box.top + box.height <= asphalt.bottom + 0.5 &&
    box.left >= centre - halfAt(box.top) - 0.5 &&
    box.left + box.width <= centre + halfAt(box.top) + 0.5
  const arrows = scene.arrows.filter((arrow) => lane.carIds.map(String).includes(arrow.car))
  const outside = {
    cars: pictures.filter((picture) => !onAsphalt(picture)).length,
    arrows: arrows.filter((arrow) => !onAsphalt(arrow.box)).length,
  }
  const overCar = arrows.filter((arrow) => arrow.overCar).length
  const gapsKept = gaps.every((gap) => gap.now >= gap.reference - 0.5)
  const headsWhole = ends.every((arrow) => arrow.shown >= arrow.head - 0.5)
  return {
    levelId: lane.levelId,
    lane: `${lane.line} ${lane.index}`,
    cars: lane.carIds.length,
    fits: needed <= available + 0.5 && gapsKept && headsWhole && outside.cars === 0 && outside.arrows === 0 && overCar === 0,
    neededPx: needed,
    availablePx: available,
    carLengthsPx: lengths,
    gapsPx: gaps,
    endArrowsPx: ends,
    outside,
    overCar,
  }
}

/** Opens the level of `lane` with nothing moved yet, its pictures loaded. */
export async function openFullest(page: Page, lane: FullestLane) {
  const errors = await openWith(page, playerProfile(0, { levels: campaignWins(lane.number) }))
  await openLevel(page, lane.port, lane.level)
  await idle(page)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
  return errors
}
