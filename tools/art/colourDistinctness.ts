// Measures how well the ten car colours can be told apart on the drawn sprites (BRIEF v1.4, colours without symbols).
// Run: node tools/art/colourDistinctness.ts   (writes docs/design/v14/colour-distinctness.json)
//
// The body colour of a sprite is explained in spriteColours.ts. The mean is taken over every type and direction for the
// colour as a whole; the distances are measured per sprite set (type and direction) and the smallest of them is reported
// for each pair, so the worst case on screen is the one that is listed.

import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { COLOR_IDS, VEHICLE_TYPE_IDS, type ColorId, type VehicleTypeId } from '../../src/content/types.ts'
import { SPRITE_DIRECTIONS, vehicleSpriteFile, type SpriteDirection } from '../../src/game/render/spriteNames.ts'
import { deltaE2000, hex, labToRgb, measureVehicleSprites, mislabelledSprites, oklch, parseHex, rgbToLab, type Lab } from './spriteColours.ts'

const outFile = fileURLToPath(new URL('../../docs/design/v14/colour-distinctness.json', import.meta.url))
const TARP = '#8A8F98'
const measured = await measureVehicleSprites()

const sets = VEHICLE_TYPE_IDS.flatMap((type) => SPRITE_DIRECTIONS.map((direction) => ({ type, direction })))
const body = (type: VehicleTypeId, direction: SpriteDirection, color: ColorId) => measured.get(vehicleSpriteFile(type, direction, color))!

// A sprite in the wrong place of its sheet is listed and left out of the means and the pair minima, which would
// otherwise measure the mix-up (spriteColours.ts, the test of the sheets fails on it).
const mislabelled = mislabelledSprites(measured)
const isMislabelled = (type: VehicleTypeId, direction: SpriteDirection, color: ColorId) => mislabelled.some((entry) => entry.file === vehicleSpriteFile(type, direction, color))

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
  meanColours: mean,
  carUpDeltaE2000: carUp,
  pairMinimum: pairMinima,
  tarpMinimum: tarpMinima,
}
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`)
process.stdout.write(`${mislabelled.length} mislabelled sprites: ${mislabelled.map((entry) => entry.file).join(' ')}\n`)
if (mislabelled.length > 0) process.exitCode = 1
const below = [...pairMinima, ...tarpMinima].filter((entry) => entry.minDeltaE < 20)
process.stdout.write(`${below.length} pairs below 20 of ${pairMinima.length + tarpMinima.length}; written ${outFile}\n`)
