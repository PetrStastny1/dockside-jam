// Measures how well the ten car colours can be told apart on the drawn sprites (BRIEF v1.4, colours without symbols).
// Run: node tools/art/colourDistinctness.ts   (writes docs/design/v14/colour-distinctness.json)
//
// Body colour of a sprite: the sprite is decoded in the Playwright Chromium canvas like in sprites.ts. Only opaque pixels
// (alpha >= 250) count, which leaves out the soft shadow and the edge. The body is the largest single-coloured area of a
// vehicle (glass, wheels, lights and chrome are small), so the pixels are binned in CIE Lab cells of 10 units, the fullest
// cell is the body, and the body colour is the mean of the pixels within 25 CIE76 units of that cell's centre. That keeps
// the highlight and shade gradient of the paint but not the glass or the chrome. The mean is taken over every type and
// direction for the colour as a whole; the distances are measured per sprite set (type and direction) and the smallest
// of them is reported for each pair, so the worst case on screen is the one that is listed.

import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { COLOR_IDS, VEHICLE_TYPE_IDS, type ColorId } from '../../src/content/types.ts'
import { SPRITE_DIRECTIONS, vehicleSpriteFile } from '../../src/game/render/spriteNames.ts'

type Lab = [number, number, number]
type Rgb = [number, number, number]

const spriteDir = fileURLToPath(new URL('../../src/game/render/sprites/', import.meta.url))
const outFile = fileURLToPath(new URL('../../docs/design/v14/colour-distinctness.json', import.meta.url))
const TARP = '#8A8F98'
const CELL = 10
const BODY_RADIUS = 25

const srgbToLinear = (value: number) => {
  const channel = value / 255
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

function rgbToXyz([r, g, b]: Rgb): [number, number, number] {
  const [lr, lg, lb] = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)]
  return [0.4124564 * lr + 0.3575761 * lg + 0.1804375 * lb, 0.2126729 * lr + 0.7151522 * lg + 0.072175 * lb, 0.0193339 * lr + 0.119192 * lg + 0.9503041 * lb]
}

function rgbToLab(rgb: Rgb): Lab {
  const white = [0.95047, 1, 1.08883]
  const f = (value: number) => (value > 216 / 24389 ? Math.cbrt(value) : (24389 / 27 * value + 16) / 116)
  const [fx, fy, fz] = rgbToXyz(rgb).map((value, index) => f(value / white[index]))
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

function labToRgb([l, a, b]: Lab): Rgb {
  const fy = (l + 16) / 116
  const [fx, fz] = [fy + a / 500, fy - b / 200]
  const inverse = (value: number) => (value ** 3 > 216 / 24389 ? value ** 3 : (116 * value - 16) / (24389 / 27))
  const white = [0.95047, 1, 1.08883]
  const [x, y, z] = [inverse(fx) * white[0], inverse(fy) * white[1], inverse(fz) * white[2]]
  const linear = [3.2404542 * x - 1.5371385 * y - 0.4985314 * z, -0.969266 * x + 1.8760108 * y + 0.041556 * z, 0.0556434 * x - 0.2040259 * y + 1.0572252 * z]
  return linear.map((value) => Math.round(255 * Math.min(1, Math.max(0, value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055)))) as Rgb
}

const hex = (rgb: Rgb) => `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`
const parseHex = (value: string): Rgb => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16)) as Rgb

function oklch(rgb: Rgb) {
  const [lr, lg, lb] = rgb.map(srgbToLinear)
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const hue = (Math.atan2(b, a) * 180) / Math.PI
  return { l: +lightness.toFixed(3), c: +Math.hypot(a, b).toFixed(3), h: +(hue < 0 ? hue + 360 : hue).toFixed(1) }
}

/** CIEDE2000 (Sharma, Wu, Dalal 2005). */
export function deltaE2000([l1, a1, b1]: Lab, [l2, a2, b2]: Lab): number {
  const rad = Math.PI / 180
  const c1 = Math.hypot(a1, b1)
  const c2 = Math.hypot(a2, b2)
  const cMean = (c1 + c2) / 2
  const g = 0.5 * (1 - Math.sqrt(cMean ** 7 / (cMean ** 7 + 25 ** 7)))
  const [ap1, ap2] = [(1 + g) * a1, (1 + g) * a2]
  const [cp1, cp2] = [Math.hypot(ap1, b1), Math.hypot(ap2, b2)]
  const hueOf = (b: number, a: number) => (b === 0 && a === 0 ? 0 : ((Math.atan2(b, a) / rad) + 360) % 360)
  const [hp1, hp2] = [hueOf(b1, ap1), hueOf(b2, ap2)]
  const dl = l2 - l1
  const dc = cp2 - cp1
  let dh = 0
  if (cp1 * cp2 !== 0) {
    dh = hp2 - hp1
    if (dh > 180) dh -= 360
    else if (dh < -180) dh += 360
  }
  const dH = 2 * Math.sqrt(cp1 * cp2) * Math.sin((dh * rad) / 2)
  const lMean = (l1 + l2) / 2
  const cpMean = (cp1 + cp2) / 2
  let hMean = hp1 + hp2
  if (cp1 * cp2 !== 0) hMean = Math.abs(hp1 - hp2) <= 180 ? (hp1 + hp2) / 2 : hp1 + hp2 < 360 ? (hp1 + hp2 + 360) / 2 : (hp1 + hp2 - 360) / 2
  const t = 1 - 0.17 * Math.cos((hMean - 30) * rad) + 0.24 * Math.cos(2 * hMean * rad) + 0.32 * Math.cos((3 * hMean + 6) * rad) - 0.2 * Math.cos((4 * hMean - 63) * rad)
  const sl = 1 + (0.015 * (lMean - 50) ** 2) / Math.sqrt(20 + (lMean - 50) ** 2)
  const sc = 1 + 0.045 * cpMean
  const sh = 1 + 0.015 * cpMean * t
  const rt = -2 * Math.sqrt(cpMean ** 7 / (cpMean ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hMean - 275) / 25) ** 2)) * rad)
  return Math.sqrt((dl / sl) ** 2 + (dc / sc) ** 2 + (dH / sh) ** 2 + rt * (dc / sc) * (dH / sh))
}

function bodyColour(pixels: Uint8ClampedArray): Rgb {
  const labs: Lab[] = []
  const cells = new Map<string, number>()
  for (let at = 0; at < pixels.length; at += 4) {
    if (pixels[at + 3] < 250) continue
    const lab = rgbToLab([pixels[at], pixels[at + 1], pixels[at + 2]])
    labs.push(lab)
    const key = lab.map((value) => Math.floor(value / CELL)).join(',')
    cells.set(key, (cells.get(key) ?? 0) + 1)
  }
  const [fullest] = [...cells.entries()].sort((a, b) => b[1] - a[1])[0]
  const centre = fullest.split(',').map((value) => (Number(value) + 0.5) * CELL) as Lab
  const sum: Lab = [0, 0, 0]
  let count = 0
  for (const lab of labs) {
    if (Math.hypot(lab[0] - centre[0], lab[1] - centre[1], lab[2] - centre[2]) > BODY_RADIUS) continue
    for (let index = 0; index < 3; index++) sum[index] += lab[index]
    count++
  }
  return labToRgb(sum.map((value) => value / count) as Lab)
}

const names: { type: string; direction: string; color: ColorId; file: string }[] = VEHICLE_TYPE_IDS.flatMap((type) =>
  SPRITE_DIRECTIONS.flatMap((direction) => COLOR_IDS.map((color) => ({ type, direction, color, file: vehicleSpriteFile(type, direction, color) }))),
)

const measured = new Map<string, Rgb>()
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const { file } of names) {
    const base64 = readFileSync(spriteDir + file).toString('base64')
    const pixels = await page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/webp;base64,${data}`
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(image, 0, 0)
      const raw = context.getImageData(0, 0, canvas.width, canvas.height).data
      let binary = ''
      for (let at = 0; at < raw.length; at += 0x8000) binary += String.fromCharCode(...raw.subarray(at, at + 0x8000))
      return btoa(binary)
    }, base64)
    measured.set(file, bodyColour(new Uint8ClampedArray(Buffer.from(pixels, 'base64'))))
  }
} finally {
  await browser.close()
}

const sets = VEHICLE_TYPE_IDS.flatMap((type) => SPRITE_DIRECTIONS.map((direction) => ({ type, direction })))
const body = (type: string, direction: string, color: ColorId) => measured.get(vehicleSpriteFile(type as never, direction as never, color))!

// A sprite whose body is nearer to another colour than to its own (measured on the CAR sheets) sits in the wrong place
// of its sheet. It is listed and left out of the means and the pair minima, which would otherwise measure the mix-up.
const reference = Object.fromEntries(
  COLOR_IDS.map((color) => {
    const labs = SPRITE_DIRECTIONS.map((direction) => rgbToLab(body('car', direction, color)))
    return [color, [0, 1, 2].map((index) => labs.reduce((total, lab) => total + lab[index], 0) / labs.length) as Lab]
  }),
) as Record<ColorId, Lab>
const nearest = (rgb: Rgb) => COLOR_IDS.reduce((best, color) => (deltaE2000(rgbToLab(rgb), reference[color]) < deltaE2000(rgbToLab(rgb), reference[best]) ? color : best))
const mislabelled = sets.flatMap(({ type, direction }) =>
  COLOR_IDS.filter((color) => nearest(body(type, direction, color)) !== color).map((color) => ({
    file: vehicleSpriteFile(type, direction, color),
    looksLike: nearest(body(type, direction, color)),
    bodyHex: hex(body(type, direction, color)),
  })),
)
const isMislabelled = (type: string, direction: string, color: ColorId) => mislabelled.some((entry) => entry.file === vehicleSpriteFile(type as never, direction as never, color))

const mean: Record<string, { hex: string; oklch: ReturnType<typeof oklch> }> = {}
for (const color of COLOR_IDS) {
  const colours = sets.filter(({ type, direction }) => !isMislabelled(type, direction, color)).map(({ type, direction }) => rgbToLab(body(type, direction, color)))
  const average = [0, 1, 2].map((index) => colours.reduce((total, lab) => total + lab[index], 0) / colours.length) as Lab
  const rgb = labToRgb(average)
  mean[color] = { hex: hex(rgb), oklch: oklch(rgb) }
}

const round = (value: number) => +value.toFixed(1)
const carUp: Record<string, Record<string, number>> = {}
for (const a of COLOR_IDS) {
  carUp[a] = {}
  for (const b of COLOR_IDS) carUp[a][b] = round(deltaE2000(rgbToLab(body('car', 'up', a)), rgbToLab(body('car', 'up', b))))
}

const pairs = COLOR_IDS.flatMap((a, index) => COLOR_IDS.slice(index + 1).map((b) => [a, b] as const))
const pairMinimum = (colourOf: (set: (typeof sets)[number]) => [Lab, Lab], names: [string, string]) => {
  let worst = { delta: Infinity, set: sets[0], first: '', second: '' }
  for (const set of sets) {
    if (names.slice(0, 2).some((color) => color !== 'tarp' && isMislabelled(set.type, set.direction, color as ColorId))) continue
    const [first, second] = colourOf(set)
    const delta = deltaE2000(first, second)
    if (delta < worst.delta) worst = { delta, set, first: hex(labToRgb(first)), second: hex(labToRgb(second)) }
  }
  return { pair: names.join('/'), minDeltaE: round(worst.delta), sheet: `${worst.set.type.toUpperCase()}-${worst.set.direction.toUpperCase()}`, [names[0]]: worst.first, [names[1]]: worst.second }
}
const pairMinima = pairs.map(([a, b]) => pairMinimum((set) => [rgbToLab(body(set.type, set.direction, a)), rgbToLab(body(set.type, set.direction, b))], [a, b]))
const tarpLab = rgbToLab(parseHex(TARP))
const tarpMinima = COLOR_IDS.map((color) => pairMinimum((set) => [rgbToLab(body(set.type, set.direction, color)), tarpLab], [color, 'tarp']))

const result = {
  note: 'Body colour per sprite: the fullest 10-unit Lab cell of the opaque pixels, mean of the pixels within 25 CIE76 units of it. See tools/art/colourDistinctness.ts.',
  tarp: TARP,
  mislabelledSprites: mislabelled,
  meanColours: mean,
  carUpDeltaE2000: carUp,
  pairMinimum: pairMinima,
  tarpMinimum: tarpMinima,
}
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`)
process.stdout.write(`${mislabelled.length} mislabelled sprites: ${mislabelled.map((entry) => entry.file).join(' ')}\n`)
const below = [...pairMinima, ...tarpMinima].filter((entry) => entry.minDeltaE < 20)
process.stdout.write(`${below.length} pairs below 20 of ${pairMinima.length + tarpMinima.length}; written ${outFile}\n`)
