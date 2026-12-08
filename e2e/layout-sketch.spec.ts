import { expect, test, type Page } from '@playwright/test'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import bandsData from '../src/content/bands.json' with { type: 'json' }
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { REFERENCE, besideReference, deltaE2000, describe, hueGap, mean, meanColours, oklch, openShot, round, type Rect } from './sketch-measure.ts'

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

/** `--cols: 4; --rows: 3` of the game screen as `4 × 3`. */
const gridOf = (style: string | null) => style?.match(/--cols: (\d+); --rows: (\d+)/)?.slice(1).join(' × ') ?? ''

const LARGEST = largestGrid()
const SHOTS = [
  { name: 'l5-390x844', viewport: { width: 390, height: 844 }, port: campaign[0], level: 5, number: 5 },
  { name: 'l5-1920x1080', viewport: { width: 1920, height: 1080 }, port: campaign[0], level: 5, number: 5 },
  { name: 'max-1920x1080', viewport: { width: 1920, height: 1080 }, port: LARGEST.port, level: LARGEST.level, number: LARGEST.number },
]

test.beforeAll(() => mkdirSync(OUTPUT, { recursive: true }))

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

    await besideReference(page, png, shot.viewport, `${OUTPUT}/sketch2-${shot.name}.png`)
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
