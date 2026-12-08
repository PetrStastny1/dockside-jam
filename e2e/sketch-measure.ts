import { expect, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Level } from '../src/content/types.ts'
import { berthView, createGame, exitCar, legalExits } from '../src/game/logic/game.ts'
import type { Game } from '../src/game/logic/types.ts'
import { campaignWins, gameScreen, idle, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Shared by the sketches of v1.4 (layout-sketch.spec.ts, sketch4.spec.ts): the reference, the game state they
// show, colour sampling and colour differences, and the sketch beside the reference.

export const REFERENCE = 'docs/game/reference/pristav-uroven.png'
export const REFERENCE_SIZE = { width: 941, height: 1672 }

export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/**
 * Taps after which one vehicle stands on a deck and as few as possible, at least one, wait in the row (one where the
 * level allows it; rovinj/5 has two at the least), the fewest such taps: a search over the legal taps of the level.
 */
export function tapsFor(port: string, level: number, number: number): number[] {
  const data = JSON.parse(readFileSync(`src/content/ports/${port}/levels/${String(level).padStart(2, '0')}.json`, 'utf8')) as Level
  let layer: { game: Game; taps: number[] }[] = [{ game: createGame(data, { levelNumber: number, spaceLimit: 1 }), taps: [] }]
  const seen = new Set<string>()
  let best: { waiting: number; taps: number[] } | null = null
  for (let depth = 0; depth < 10 && layer.length > 0; depth++) {
    const next: typeof layer = []
    for (const { game, taps } of layer) {
      const waiting = game.board.queue.length
      if (berthView(game, 0).used + berthView(game, 1).used === 1 && waiting > 0 && (!best || waiting < best.waiting)) best = { waiting, taps }
      for (const carId of legalExits(game)) {
        const move = exitCar(game, carId)
        const key = move.ok ? JSON.stringify(move.game.board) : ''
        if (!move.ok || move.game.status.phase !== 'playing' || seen.has(key)) continue
        seen.add(key)
        next.push({ game: move.game, taps: [...taps, carId] })
      }
    }
    layer = next
  }
  if (!best) throw new Error(`no taps found for ${port}/${level}`)
  return best.taps
}

/** `search` with `reference` lays the reference over the screen on the development server (src/ui/game/referenceOverlay.ts). */
export async function openShot(page: Page, port: string, level: number, number: number, search?: string) {
  const profile = playerProfile(0, { levels: campaignWins(number, 2), coins: 340, settings: { language: 'cs', sound: false, music: false, vibration: false } })
  const errors = await openWith(page, profile, search)
  await openLevel(page, port, level)
  for (const carId of tapsFor(port, level, number)) {
    await idle(page)
    await page.locator(`.board .car[data-car="${carId}"]`).click()
  }
  await idle(page)
  await expect(page.locator('.deck-unit[data-filled]')).toHaveCount(1)
  await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
  return errors
}

export type Sampling = 'asphalt' | 'body'

/**
 * Mean colour of the pixels of each box in a PNG, of the kind `sampling` keeps: asphalt is neither a vehicle (low
 * chroma) nor paint or a dark gap; a body is the saturated paint of a vehicle.
 */
export function meanColours(page: Page, png: Buffer, boxes: Rect[], sampling: Sampling): Promise<[number, number, number][]> {
  return page.evaluate(
    async ({ data, boxes, sampling }) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      return boxes.map((box) => {
        const { data: pixels } = context.getImageData(Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height))
        const sum = [0, 0, 0]
        let count = 0
        for (let index = 0; index < pixels.length; index += 4) {
          const [r, g, b] = [pixels[index], pixels[index + 1], pixels[index + 2]]
          const [high, low, light] = [Math.max(r, g, b), Math.min(r, g, b), (r + g + b) / 3]
          const keep = sampling === 'asphalt' ? high - low < 45 && light > 70 && light < 185 : high - low > 90 && light > 60
          if (!keep) continue
          sum[0] += r
          sum[1] += g
          sum[2] += b
          count++
        }
        return sum.map((value) => value / count) as [number, number, number]
      })
    },
    { data: png.toString('base64'), boxes, sampling },
  )
}

// Colour: sRGB to OKLab / OKLCH (Björn Ottosson) and to CIE Lab D65, CIEDE2000 (Sharma, Wu, Dalal 2005).
const linear = (channel: number) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function oklch([r, g, b]: number[]) {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const [L, a, bb] = [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
  return { l: L, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

function lab([r, g, b]: number[]) {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)]
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116)
  const x = f((0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb) / 0.95047)
  const y = f(0.2126729 * lr + 0.7151522 * lg + 0.072175 * lb)
  const z = f((0.0193339 * lr + 0.119192 * lg + 0.9503041 * lb) / 1.08883)
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
}

export function deltaE2000(one: number[], two: number[]): number {
  const [L1, a1, b1] = lab(one)
  const [L2, a2, b2] = lab(two)
  const rad = Math.PI / 180
  const C = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2
  const G = 0.5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7)))
  const [p1, p2] = [(1 + G) * a1, (1 + G) * a2]
  const [C1, C2] = [Math.hypot(p1, b1), Math.hypot(p2, b2)]
  const hue = (b: number, a: number) => (b === 0 && a === 0 ? 0 : ((Math.atan2(b, a) / rad) % 360 + 360) % 360)
  const [h1, h2] = [hue(b1, p1), hue(b2, p2)]
  const dh = C1 * C2 === 0 ? 0 : Math.abs(h2 - h1) <= 180 ? h2 - h1 : h2 - h1 > 180 ? h2 - h1 - 360 : h2 - h1 + 360
  const dL = L2 - L1
  const dC = C2 - C1
  const dH = 2 * Math.sqrt(C1 * C2) * Math.sin((dh / 2) * rad)
  const Lm = (L1 + L2) / 2
  const Cm = (C1 + C2) / 2
  const hm = C1 * C2 === 0 ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2
  const T = 1 - 0.17 * Math.cos((hm - 30) * rad) + 0.24 * Math.cos(2 * hm * rad) + 0.32 * Math.cos((3 * hm + 6) * rad) - 0.2 * Math.cos((4 * hm - 63) * rad)
  const SL = 1 + (0.015 * (Lm - 50) ** 2) / Math.sqrt(20 + (Lm - 50) ** 2)
  const SC = 1 + 0.045 * Cm
  const SH = 1 + 0.015 * Cm * T
  const RT = -2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * rad)
  return Math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))
}

export const round = (value: number, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits
export const hex = (rgb: number[]) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
export const describe = (rgb: number[]) => {
  const { l, c, h } = oklch(rgb)
  return { hex: hex(rgb), oklch: `oklch(${round(l * 100)}% ${round(c, 3)} ${round(h)})` }
}
export const mean = (colours: number[][]) => [0, 1, 2].map((channel) => colours.reduce((sum, colour) => sum + colour[channel], 0) / colours.length)
export const hueGap = (one: number, two: number) => Math.min(Math.abs(one - two), 360 - Math.abs(one - two))


/** The shot `png` of a window `viewport` beside the reference at the same height, rendered by the browser, saved to `path`. */
export async function besideReference(page: Page, png: Buffer, viewport: { width: number; height: number }, path: string) {
  const { width, height } = viewport
  const referenceWidth = Math.round((REFERENCE_SIZE.width * height) / REFERENCE_SIZE.height)
  const gap = 16
  const picture = (data: Buffer, pictureWidth: number) => `<img src="data:image/png;base64,${data.toString('base64')}" width="${pictureWidth}" height="${height}">`
  await page.setViewportSize({ width: width + gap + referenceWidth, height })
  await page.setContent(`<body style="margin: 0; display: flex; gap: ${gap}px; background: #222">${picture(png, width)}${picture(readFileSync(REFERENCE), referenceWidth)}</body>`)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
  await page.screenshot({ path, type: 'png' })
}

/**
 * Measured on the reference (941 × 1672 px) from its pixels:
 * - the asphalt of the parking from y 871 to 1467, x 57–884 at its top and about 11–930 at its bottom (under the
 *   flowers at the left, so taken by the right edge);
 * - its outer white line 778.8 px wide at the top (y 885.5) and 907.3 px at the bottom (y 1446.5), 789 px at the middle
 *   of the far row (y 963) and 887 px at the middle of the near row (y 1370);
 * - the white lines 7 px thick; the arrows 68 px long, their head 34 px wide;
 * - cars across the rows 173 px long in the far row (yellow), 185 and 197 px in the near row (green, blue), 31 px
 *   apart nose to tail (x 227 and 258); cars along the rows 91 px wide in the far row (green), 92 and 99 px in the
 *   middle row (red, blue), 100 px in the near row (yellow);
 * - the ferries 313 px wide, x 157–470 and 534–846, their ramps from x 225–400 and 609–790 down to the quay at y 661,
 *   the two chevrons on a ramp 50 × 45 px;
 *   a car on a deck 63.5 px, the places of a deck in 2 columns;
 * - the round boosters 141 px across, their middles at x 360 and 573, y 1577.
 */
export const REFERENCE6 = {
  asphalt: { top: 827, bottom: 919, from: 871, to: 1467 },
  lines: { top: 778.8, bottom: 907.3 },
  rows: { far: 789, near: 887 },
  line: 7,
  arrow: { length: 68, head: 34 },
  across: { far: 173, near: 191, apart: 31 },
  along: { far: 91, near: 100 },
  ferries: [
    { left: 157, right: 470 },
    { left: 534, right: 846 },
  ],
  ramps: [
    { left: 225, right: 400 },
    { left: 609, right: 790 },
  ],
  quay: 661,
  rampChevrons: { width: 50, height: 45 },
  deckCar: 63.5,
  boosters: { size: 141, middles: [360, 573], middle: 1577 },
}

export function readScene(page: Page) {
  return page.evaluate(() => {
    const project = (element: HTMLElement, points: [number, number][]) => {
      const style = getComputedStyle(element)
      const matrix = new DOMMatrix(style.transform)
      const [originX, originY] = style.transformOrigin.split(' ').map(Number.parseFloat)
      element.style.transform = 'none'
      const box = element.getBoundingClientRect()
      element.style.transform = ''
      return points.map(([x, y]) => {
        const point = matrix.transformPoint(new DOMPoint(x - originX, y - originY, 0, 1))
        return { x: box.left + originX + point.x / point.w, y: box.top + originY + point.y / point.w }
      })
    }
    /** Boxes of `parts` in the plane `element` (px from the top left of its box), read with the plane laid flat. */
    const flat = (element: HTMLElement, parts: Element[]) => {
      element.style.transform = 'none'
      const origin = element.getBoundingClientRect()
      const boxes = parts.map((part) => {
        const box = part.getBoundingClientRect()
        return { left: box.left - origin.left, top: box.top - origin.top, right: box.right - origin.left, bottom: box.bottom - origin.top }
      })
      element.style.transform = ''
      return boxes
    }
    /** Far and near width on screen of a box in a plane, and its top and bottom on screen. */
    const trapezoid = (plane: HTMLElement, box: { left: number; top: number; right: number; bottom: number }) => {
      const [topLeft, topRight, bottomLeft, bottomRight] = project(plane, [
        [box.left, box.top],
        [box.right, box.top],
        [box.left, box.bottom],
        [box.right, box.bottom],
      ])
      return { far: topRight.x - topLeft.x, near: bottomRight.x - bottomLeft.x, top: topLeft.y, bottom: bottomLeft.y }
    }
    /** The picture of a sprite on screen: its box (`object-fit: fill`) or the picture contained in it at its bottom,
     * through the transforms of the sprite and its planes. */
    const pictureOf = (image: HTMLImageElement) => {
      const box = image.getBoundingClientRect()
      if (getComputedStyle(image).objectFit === 'fill') return { left: box.left, top: box.top, width: box.width, height: box.height }
      const [laidWidth, laidHeight] = [image.offsetWidth, image.offsetHeight]
      const scale = Math.min(laidWidth / image.naturalWidth, laidHeight / image.naturalHeight)
      const [width, height] = [(image.naturalWidth * scale * box.width) / laidWidth, (image.naturalHeight * scale * box.height) / laidHeight]
      return { left: box.left + (box.width - width) / 2, top: box.bottom - height, width, height }
    }
    const boxOf = (element: Element) => {
      const { left, top, right, bottom, width, height } = element.getBoundingClientRect()
      return { left, top, right, bottom, width, height }
    }
    const board = document.querySelector<HTMLElement>('.board')!
    const style = getComputedStyle(document.querySelector<HTMLElement>('section.game')!)
    const cols = Number(style.getPropertyValue('--cols'))
    const gap = Number.parseFloat(style.getPropertyValue('--grid-gap'))
    const lots = [...board.querySelectorAll<HTMLElement>('.lot')]
    const rows = lots.length / cols
    const lotBoxes = flat(board, lots)
    const [first, last] = [lotBoxes[0], lotBoxes[lotBoxes.length - 1]]
    // The outer white line on the middle of the gap around the grid (game.css `.board::after`).
    const lines = trapezoid(board, { left: first.left - gap / 2, top: first.top - gap / 2, right: last.right + gap / 2, bottom: last.bottom + gap / 2 })
    /** Width on screen of the outer line at the middle of a row. */
    const rowWidth = (row: number) => {
      const [left, right] = [lotBoxes[row * cols], lotBoxes[row * cols + cols - 1]]
      const middle = (left.top + left.bottom) / 2
      const [a, b] = project(board, [
        [left.left - gap / 2, middle],
        [right.right + gap / 2, middle],
      ])
      return b.x - a.x
    }
    const cars = [...board.querySelectorAll<HTMLElement>('.car')].map((car) => {
      const dir = car.dataset.dir ?? ''
      const picture = pictureOf(car.querySelector<HTMLImageElement>('.vehicle-sprite')!)
      const image = car.querySelector<HTMLImageElement>('.vehicle-sprite')!
      return { id: car.dataset.car ?? '', dir, aspect: image.naturalWidth / image.naturalHeight, way: dir === 'N' || dir === 'S' ? 'along' : 'across', row: Number.parseInt(car.style.gridRow, 10) - 1, column: Number.parseInt(car.style.gridColumn, 10) - 1, size: Number(car.dataset.size), picture, tap: boxOf(car) }
    })
    // Every painted arrow in front of a car, and whether it reaches over the picture of any car.
    // In a free cell the arrow picture, elsewhere its head with as much stem as fits (game.css `.car-chevron`).
    const arrows = [...board.querySelectorAll<HTMLElement>('.car:not([data-moving])')].flatMap((car) => {
      const arrow = car.querySelector(car.dataset.front === 'free' ? '.arrow-paint' : '.car-chevron')
      if (!arrow) return []
      const box = arrow.getBoundingClientRect()
      const dir = car.dataset.dir
      const overCar = cars.some(({ picture }) => box.right > picture.left + 0.5 && box.left < picture.left + picture.width - 0.5 && box.bottom > picture.top + 0.5 && box.top < picture.top + picture.height - 0.5)
      const [length, head] = dir === 'N' || dir === 'S' ? [box.height, box.width] : [box.width, box.height]
      return [{ car: car.dataset.car ?? '', front: car.dataset.front ?? '', length, head, overCar, box: boxOf(arrow) }]
    })
    const lane = board.querySelector('.lane')
    // The middle of each cell on screen, row by row.
    const cellMiddles = project(
      board,
      lotBoxes.map((box) => [(box.left + box.right) / 2, (box.top + box.bottom) / 2]),
    )
    const [farTop, farBottom] = project(board, [
      [first.left, first.top],
      [first.left, first.bottom],
    ])
    return {
      window: { width: document.documentElement.clientWidth, height: document.documentElement.clientHeight },
      rows,
      cols,
      gap,
      target: Number.parseFloat(style.getPropertyValue('--target-min')),
      // The asphalt as seen: as wide as the plane at its near edge, its layer wider at its far edge (game.css).
      asphalt: { ...trapezoid(board, { left: 0, top: 0, right: board.offsetWidth, bottom: board.offsetHeight }), far: trapezoid(board, flat(board, [board.querySelector('.asphalt')!])[0]).far },
      lines,
      rowWidths: { far: rowWidth(0), near: rowWidth(rows - 1) },
      line: lane ? Math.max(...(['borderLeftWidth', 'borderTopWidth'] as const).map((side) => Number.parseFloat(getComputedStyle(lane, '::before')[side]))) : 0,
      cars,
      arrows,
      // A deck shows a place per unit of the capacity of its ferry, in 2 columns where it has more than one.
      decks: [...document.querySelectorAll<HTMLElement>('.berth .deck')].map((deck) => {
        const units = [...deck.querySelectorAll<HTMLElement>('.deck-unit')]
        return { places: units.length, columns: new Set(units.map((unit) => unit.style.gridColumn)).size }
      }),
      deckCars: [...document.querySelectorAll<HTMLElement>('.deck-unit[data-filled] .deck-sprite')].map((image) => pictureOf(image as HTMLImageElement).width),
      // The bays of each deck as drawn and the pictures standing in them.
      deckBays: [...document.querySelectorAll<HTMLElement>('.berth .deck')].map((deck) => [...deck.querySelectorAll('.deck-unit')].map(boxOf)),
      deckPictures: [...document.querySelectorAll<HTMLElement>('.berth .deck')].map((deck) => [...deck.querySelectorAll<HTMLImageElement>('.deck-sprite')].map(pictureOf)),
      queueCars: [...document.querySelectorAll<HTMLImageElement>('.queue .car .vehicle-sprite')].map(pictureOf),
      slots: [...document.querySelectorAll('.queue .slot')].map(boxOf),
      stage: boxOf(document.querySelector('.game .backdrop')!),
      orientation: document.querySelector<HTMLElement>('section.game')!.dataset.orientation ?? '',
      topBar: [...document.querySelector('.game .topbar')!.children].map(boxOf),
      board: boxOf(board),
      queue: boxOf(document.querySelector('.game .queue')!),
      tools: boxOf(document.querySelector('.game .tools')!),
      ferries: [...document.querySelectorAll<HTMLElement>('.berth .hull-sprite')].map((image) => pictureOf(image as HTMLImageElement)),
      ramps: [...document.querySelectorAll('.berth .ramp-body')].map(boxOf),
      boosters: [...document.querySelectorAll('.tools > .tool-round')].map(boxOf),
      more: boxOf(document.querySelector('[data-tool="more"]')!),
      rampChevrons: [...document.querySelectorAll('.berth .ramp-chevrons .chevron-paint')].map(boxOf),
      farRow: farBottom.y - farTop.y,
      cell: Number.parseFloat(style.getPropertyValue('--cell')),
      cellMiddles,
    }
  })
}
