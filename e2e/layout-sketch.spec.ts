import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import bandsData from '../src/content/bands.json' with { type: 'json' }
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { berthView, createGame, exitCar, legalExits } from '../src/game/logic/game.ts'
import type { Game } from '../src/game/logic/types.ts'
import { campaignWins, gameScreen, idle, openLevel, openWith, playerProfile } from './shell-helpers.ts'

// Sketches of v1.4 for Petr beside the reference docs/game/reference/pristav-uroven.png at the same height, with
// measurements. The first round showed the layout (BRIEF, "Přestavba herní obrazovky podle předlohy s předností",
// point 6); the second shows the scene in one view with the add-ons A–D: level 5 (rovinj/5) on a phone and on a
// desktop, and the largest grid of the campaign on a desktop. Written to docs/design/v14/:
//   sketch2-<shot>.png   the screenshot (left) beside the reference (right)
//   measure2-<shot>.json bands or positions, ramps against the quay edge of the picture, cell, vehicle sizes, the
//                        vehicle against the ferry and the asphalt colour against the reference
// The first round's sketch-l5-* and bands-l5-* stay. Not part of the normal run:
//   SCREENS=1 E2E_PORT=43480 npx playwright test e2e/layout-sketch.spec.ts

test.skip(!process.env.SCREENS, 'Set SCREENS=1 to make the layout sketch.')
test.use({ reducedMotion: 'reduce' })

const OUTPUT = 'docs/design/v14'
const REFERENCE = 'docs/game/reference/pristav-uroven.png'
const REFERENCE_SIZE = { width: 941, height: 1672 }
/**
 * Measured on the reference by hand: the blue ferry is 313 px wide with its tyres (as the ferry sprite), a car on its
 * deck 65 px, the blue car facing up on the parking 88 px; the parking cells are 211.5 × 187 px in its middle. The
 * asphalt is sampled in the free parts of the parking and of the waiting row.
 */
const REFERENCE_MEASURED = {
  ferry: 313,
  deckCar: 65,
  parkingCar: 88,
  cell: { width: 211.5, height: 187 },
  asphalt: [
    { left: 60, top: 900, width: 820, height: 530 },
    { left: 90, top: 700, width: 770, height: 130 },
  ],
}
/** Quay edges of the backdrops in their own pixels (BRIEF v1.4 add-on D): portrait 614–620 of 1536, landscape 532 of 1024. */
const QUAY = { portrait: { from: 614, to: 620, of: 1536 }, landscape: { from: 532, to: 532, of: 1024 } }
const LEVELS_PER_PORT = bandsData.rhythm.length

/** The level with the most cells in the campaign, the first of them. */
function largestGrid(): { port: string; level: number; number: number; grid: number[] } {
  let best: { port: string; level: number; number: number; grid: number[] } | null = null
  campaign.forEach((port, index) => {
    for (let level = 1; level <= LEVELS_PER_PORT; level++) {
      const { grid } = JSON.parse(readFileSync(`src/content/ports/${port}/levels/${String(level).padStart(2, '0')}.json`, 'utf8')) as Level
      if (!best || grid[0] * grid[1] > best.grid[0] * best.grid[1]) best = { port, level, number: index * LEVELS_PER_PORT + level, grid }
    }
  })
  if (!best) throw new Error('no level')
  return best
}

/**
 * Taps after which one vehicle stands on a deck and as few as possible, at least one, wait in the row (one where the
 * level allows it; rovinj/5 has two at the least), the fewest such taps: a search over the legal taps of the level.
 */
function tapsFor(port: string, level: number, number: number): number[] {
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

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

/** Positions, sizes and the boxes to sample colours in, read from the game screen. */
function readScreen(page: Page) {
  return page.evaluate(() => {
    const rect = (element: Element): Rect => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return { left, top, width, height }
    }
    const union = (elements: Element[]): Rect => {
      const boxes = elements.map((element) => element.getBoundingClientRect())
      const [left, top] = [Math.min(...boxes.map((box) => box.left)), Math.min(...boxes.map((box) => box.top))]
      return { left, top, width: Math.max(...boxes.map((box) => box.right)) - left, height: Math.max(...boxes.map((box) => box.bottom)) - top }
    }
    // The drawn sprite of an image with `object-fit: contain`.
    const drawn = (image: HTMLImageElement): Rect => {
      const box = image.getBoundingClientRect()
      const scale = Math.min(box.width / image.naturalWidth, box.height / image.naturalHeight)
      const [width, height] = [image.naturalWidth * scale, image.naturalHeight * scale]
      return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height }
    }
    const all = (selector: string) => [...document.querySelectorAll(selector)]
    const game = document.querySelector('section.game')!
    const style = getComputedStyle(game)
    const sprite = (selector: string) => {
      const image = document.querySelector<HTMLImageElement>(selector)
      return image ? drawn(image) : null
    }
    return {
      orientation: (game as HTMLElement).dataset.orientation ?? '',
      stage: rect(document.querySelector('.backdrop')!),
      fillShown: getComputedStyle(document.querySelector('.backdrop-fill')!).display !== 'none',
      header: union(all('.topbar > *')),
      ferries: all('.berth .ship-wrap').map(rect),
      ships: all('.berth .ship').map(rect),
      ramps: all('.berth .ramp').map(rect),
      queueZone: rect(document.querySelector('.queue')!),
      queue: rect(document.querySelector('.queue-slots')!),
      boardZone: rect(document.querySelector('.board-area')!),
      board: rect(document.querySelector('.board')!),
      toolsZone: rect(document.querySelector('.tools')!),
      buttons: union(all('.tools .tool-round')),
      cell: { width: Number.parseFloat(style.getPropertyValue('--cell')), height: Number.parseFloat(style.getPropertyValue('--cell-h')) },
      lot: rect(document.querySelector('.board .lot')!),
      // A car seen from behind (the sprite facing up) in each place, so the three are the same picture.
      cars: {
        parking: sprite('.board .car .vehicle-sprite[src*="car-up-"]'),
        queue: sprite('.queue .car .vehicle-sprite[src*="car-up-"]'),
        deck: sprite('.deck-unit[data-filled] .deck-sprite[src*="car-up-"]'),
      },
      bodies: all('.board .car[data-size="1"]')
        .map((car) => ({ color: (car as HTMLElement).dataset.color ?? '', box: car.querySelector<HTMLImageElement>('.vehicle-sprite') }))
        .filter(({ color, box }) => ['O', 'R', 'Y'].includes(color) && box)
        .map(({ color, box }) => ({ color, box: drawn(box!) })),
    }
  })
}

type Sampling = 'asphalt' | 'body'

/**
 * Mean colour of the pixels of each box in a PNG, of the kind `sampling` keeps: asphalt is neither a vehicle (low
 * chroma) nor paint or a dark gap; a body is the saturated paint of a vehicle.
 */
function meanColours(page: Page, png: Buffer, boxes: Rect[], sampling: Sampling): Promise<[number, number, number][]> {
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

function oklch([r, g, b]: number[]) {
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

function deltaE2000(one: number[], two: number[]): number {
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

/** `--cols: 4; --rows: 3` of the game screen as `4 × 3`. */
const gridOf = (style: string | null) => style?.match(/--cols: (\d+); --rows: (\d+)/)?.slice(1).join(' × ') ?? ''
const round = (value: number, digits = 1) => Math.round(value * 10 ** digits) / 10 ** digits
const hex = (rgb: number[]) => `#${rgb.map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`
const describe = (rgb: number[]) => {
  const { l, c, h } = oklch(rgb)
  return { hex: hex(rgb), oklch: `oklch(${round(l * 100)}% ${round(c, 3)} ${round(h)})` }
}
const mean = (colours: number[][]) => [0, 1, 2].map((channel) => colours.reduce((sum, colour) => sum + colour[channel], 0) / colours.length)
const hueGap = (one: number, two: number) => Math.min(Math.abs(one - two), 360 - Math.abs(one - two))

const LARGEST = largestGrid()
const SHOTS = [
  { name: 'l5-390x844', viewport: { width: 390, height: 844 }, port: campaign[0], level: 5, number: 5 },
  { name: 'l5-1920x1080', viewport: { width: 1920, height: 1080 }, port: campaign[0], level: 5, number: 5 },
  { name: 'max-1920x1080', viewport: { width: 1920, height: 1080 }, port: LARGEST.port, level: LARGEST.level, number: LARGEST.number },
]

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

async function openShot(page: Page, port: string, level: number, number: number) {
  const profile = playerProfile(0, { levels: campaignWins(number, 2), coins: 340, settings: { language: 'cs', sound: false, music: false, vibration: false } })
  const errors = await openWith(page, profile)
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

for (const shot of SHOTS) {
  test(`${shot.name}: ${shot.port}/${shot.level} beside the reference, measured`, async ({ page }) => {
    await page.setViewportSize(shot.viewport)
    const errors = await openShot(page, shot.port, shot.level, shot.number)
    const screen = await readScreen(page)
    const png = await page.screenshot({ type: 'png' })
    expect(errors).toEqual([])
    const { width, height } = shot.viewport
    const orientation = screen.orientation as 'portrait' | 'landscape'
    const quay = QUAY[orientation]
    const quayAt = (y: number) => screen.stage.top + (y / quay.of) * screen.stage.height
    const percent = (value: number, of: number) => round((value / of) * 100)
    const vertical = (box: Rect) => [percent(box.top, height), percent(box.top + box.height, height)]
    const place = (box: Rect) => ({
      px: { left: round(box.left), top: round(box.top), width: round(box.width), height: round(box.height) },
      percent: { left: percent(box.left, width), top: percent(box.top, height), right: percent(box.left + box.width, width), bottom: percent(box.top + box.height, height) },
    })

    const referencePng = readFileSync(REFERENCE)
    const [asphaltOfReference, asphaltOfSketch] = await Promise.all([
      meanColours(page, referencePng, REFERENCE_MEASURED.asphalt, 'asphalt'),
      meanColours(page, png, [screen.board, screen.queue], 'asphalt'),
    ])
    const reference = mean(asphaltOfReference)
    const sketch = mean(asphaltOfSketch)
    const bodies = await meanColours(page, png, screen.bodies.map(({ box }) => box), 'body')
    const byColour = Object.fromEntries(['O', 'R', 'Y'].flatMap((colour) => {
      const found = bodies.filter((_, index) => screen.bodies[index].color === colour)
      return found.length > 0 ? [[colour, mean(found)]] : []
    })) as Record<string, number[]>
    const pairs = [['O', 'R'], ['O', 'Y'], ['R', 'Y']].filter(([a, b]) => byColour[a] && byColour[b])

    const { parking, queue, deck } = screen.cars
    const ship = screen.ships[0].width
    const measured = {
      shot: shot.name,
      level: `${shot.port}/${shot.level}`,
      waiting: await page.locator('.queue .car').count(),
      grid: gridOf(await page.locator('section.game').getAttribute('style')),
      window: shot.viewport,
      orientation,
      backdrop: {
        cover: place(screen.stage),
        cut: orientation === 'portrait' ? { sides: round((screen.stage.width - width) / 2) } : { top: round(-screen.stage.top), share: percent(-screen.stage.top, screen.stage.height) },
        blurredSidesShown: screen.fillShown,
      },
      ...(orientation === 'portrait'
        ? {
            bands: {
              header: vertical(screen.header),
              ferries: [percent(Math.min(...screen.ferries.map((box) => box.top)), height), percent(Math.max(...screen.ferries.map((box) => box.top + box.height)), height)],
              queue: vertical(screen.queueZone),
              board: vertical(screen.boardZone),
              tools: vertical(screen.toolsZone),
            },
          }
        : {}),
      positions: {
        header: place(screen.header),
        ferries: screen.ferries.map(place),
        queue: place(screen.queue),
        board: place(screen.board),
        buttons: place(screen.buttons),
      },
      ramps: {
        quayEdge: { picture: `${quay.from}–${quay.to} / ${quay.of}`, window: [round(quayAt(quay.from)), round(quayAt(quay.to))] },
        bottoms: screen.ramps.map((ramp) => round(ramp.top + ramp.height)),
        offsetPx: screen.ramps.map((ramp) => {
          const bottom = ramp.top + ramp.height
          return round(bottom < quayAt(quay.from) ? bottom - quayAt(quay.from) : bottom > quayAt(quay.to) ? bottom - quayAt(quay.to) : 0, 2)
        }),
      },
      cell: {
        width: screen.cell.width,
        depth: screen.cell.height,
        ratio: round(screen.cell.height / screen.cell.width, 3),
        lot: { width: round(screen.lot.width), height: round(screen.lot.height) },
        reference: round(REFERENCE_MEASURED.cell.height / REFERENCE_MEASURED.cell.width, 3),
      },
      vehicleWidth: { parking: parking && round(parking.width), queue: queue && round(queue.width), deck: deck && round(deck.width) },
      vehicleToFerry: {
        ferryWidth: round(ship),
        deck: deck && round(deck.width / ship, 3),
        parking: parking && round(parking.width / ship, 3),
        reference: { deck: round(REFERENCE_MEASURED.deckCar / REFERENCE_MEASURED.ferry, 3), parking: round(REFERENCE_MEASURED.parkingCar / REFERENCE_MEASURED.ferry, 3) },
        // Each car against the same car of the reference: on the deck, and on the parking.
        offFromReferencePercent: {
          deck: deck && round((deck.width / ship / (REFERENCE_MEASURED.deckCar / REFERENCE_MEASURED.ferry) - 1) * 100),
          parking: parking && round((parking.width / ship / (REFERENCE_MEASURED.parkingCar / REFERENCE_MEASURED.ferry) - 1) * 100),
        },
      },
      asphalt: {
        reference: describe(reference),
        sketch: describe(sketch),
        hueGapDegrees: round(hueGap(oklch(reference).h, oklch(sketch).h)),
        deltaE2000: round(deltaE2000(reference, sketch), 2),
      },
      orangeRedYellow: {
        bodies: Object.fromEntries(Object.entries(byColour).map(([colour, rgb]) => [colour, describe(rgb)])),
        deltaE2000: Object.fromEntries(pairs.map(([a, b]) => [`${a}-${b}`, round(deltaE2000(byColour[a], byColour[b]), 1)])),
      },
    }
    writeFileSync(`${OUTPUT}/measure2-${shot.name}.json`, `${JSON.stringify(measured, null, 2)}\n`)

    // The reference at the window height, beside the shot, rendered by the browser.
    const referenceWidth = Math.round((REFERENCE_SIZE.width * height) / REFERENCE_SIZE.height)
    const gap = 16
    const picture = (data: Buffer, pictureWidth: number) => `<img src="data:image/png;base64,${data.toString('base64')}" width="${pictureWidth}" height="${height}">`
    await page.setViewportSize({ width: width + gap + referenceWidth, height })
    await page.setContent(`<body style="margin: 0; display: flex; gap: ${gap}px; background: #222">${picture(png, width)}${picture(referencePng, referenceWidth)}</body>`)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    await page.screenshot({ path: `${OUTPUT}/sketch2-${shot.name}.png`, type: 'png' })
  })
}

// A window wider than 16:9 (LOG, add-ons A–D): the scene of a 16:9 window of its height, its blurred continuation at the
// sides. Only checked, not part of the sketch.
test('2560 × 1080: the scene of 1920 × 1080 in the middle, the blurred backdrop at the sides', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 2560, height: 1080 })
  await openShot(page, campaign[0], 5, 5)
  const screen = await readScreen(page)
  expect(screen.fillShown).toBe(true)
  expect(screen.stage.width).toBeCloseTo((1080 * 16) / 9, 0)
  expect(screen.stage.left).toBeCloseTo((2560 - (1080 * 16) / 9) / 2, 0)
  for (const ramp of screen.ramps) expect(ramp.top + ramp.height).toBeCloseTo(screen.stage.top + (532 / 1024) * screen.stage.height, 0)
  await page.screenshot({ path: testInfo.outputPath('wide-2560x1080.png'), type: 'png' })
})
