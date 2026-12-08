// The vehicle sprites hold the colour of their file name (BRIEF §9 order R, B, Y, G, O, V, P, T, W, K): the body of each
// sprite is nearest to its own colour among the CAR sprites. The red ones are repainted crimson by `npm run art:sprites`
// (BRIEF v1.4, "Červená auta přebarvená skriptem", tools/art/recolour.ts), the orange ones keep the orange of the sheets.
// In the e2e suite because it measures in Chromium.

import { expect, test } from '@playwright/test'
import { COLOR_IDS, VEHICLE_TYPE_IDS } from '../src/content/types.ts'
import { SPRITE_DIRECTIONS, vehicleSpriteFile } from '../src/game/render/spriteNames.ts'
import { deltaE2000, hex, measureVehicleSprites, mislabelledSprites, oklch, parseHex, rgbToLab, type Rgb } from '../tools/art/spriteColours.ts'
import recolour from '../tools/art/recolour.json' with { type: 'json' }

const ORANGE = '#F26B09'
/** The red stays this far from the orange in every sprite set (BRIEF v1.4, "Po náčrtu 4", 7). */
const RED_FROM_ORANGE = 20
let measured: Map<string, Rgb>

test.beforeAll(async () => {
  measured = await measureVehicleSprites()
})

const bodies = (color: string) => [...measured].filter(([file]) => file.endsWith(`-${color}.webp`))
const distance = (rgb: Rgb, target: string) => deltaE2000(rgbToLab(rgb), rgbToLab(parseHex(target)))

test('every vehicle sprite is painted in the colour of its file name', () => {
  expect(COLOR_IDS).toContain('R')
  expect(mislabelledSprites(measured)).toEqual([])
})

test('the body of every red sprite is the crimson of recolour.json, without an orange tint', () => {
  const { body } = recolour.crimson
  const off = bodies('r').flatMap(([file, rgb]) => {
    const { l, h } = oklch(rgb)
    return Math.abs(h - body.h) <= 3 && Math.abs(l - body.l) <= 0.035 && distance(rgb, body.hex) <= 4 ? [] : [`${file} ${hex(rgb)} L ${l} h ${h}`]
  })
  expect(bodies('r')).toHaveLength(15)
  expect(off).toEqual([])
})

test('the orange sprites keep the orange of the sheets', () => {
  const off = bodies('o').flatMap(([file, rgb]) => {
    const { h } = oklch(rgb)
    return h >= 38 && distance(rgb, ORANGE) <= 7 ? [] : [`${file} ${hex(rgb)} h ${h}`]
  })
  expect(bodies('o')).toHaveLength(15)
  expect(off).toEqual([])
})

test(`in every sprite set the red is at least ${RED_FROM_ORANGE} ΔE2000 from the orange`, () => {
  const close = VEHICLE_TYPE_IDS.flatMap((type) =>
    SPRITE_DIRECTIONS.flatMap((direction) => {
      const [red, orange] = (['R', 'O'] as const).map((color) => measured.get(vehicleSpriteFile(type, direction, color))!)
      const delta = deltaE2000(rgbToLab(red), rgbToLab(orange))
      return delta >= RED_FROM_ORANGE ? [] : [`${type}-${direction} ${hex(red)} / ${hex(orange)} ΔE ${delta.toFixed(1)}`]
    }),
  )
  expect(close).toEqual([])
})
