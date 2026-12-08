// Lookup of the drawn sprites by type, direction and colour (spriteNames.ts).

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { COLOR_IDS, VEHICLE_TYPE_IDS } from '../../content/types.ts'
import { webpSize } from '../../../tools/art/webp.ts'
import { createSpriteLookup, hullSpriteFile, paintedHullFile, SPRITE_ASPECTS, SPRITE_DIRECTIONS, vehicleSheetFile, vehicleSpriteFile } from './spriteNames.ts'

const lookup = createSpriteLookup({
  './sprites/car-up-b.webp': '/up-b.webp',
  './sprites/car-down-b.webp': '/down-b.webp',
  './sprites/car-left-b.webp': '/left-b.webp',
  './sprites/ferry-3.webp': '/hull-3.webp',
  './sprites/ferry-3-y.webp': '/hull-3-y.webp',
})

describe('sprite lookup', () => {
  test('north, south and west use their own sprite, east mirrors the left one', () => {
    assert.deepEqual(lookup.vehicle('car', 'N', 'B'), { url: '/up-b.webp', mirrored: false })
    assert.deepEqual(lookup.vehicle('car', 'S', 'B'), { url: '/down-b.webp', mirrored: false })
    assert.deepEqual(lookup.vehicle('car', 'W', 'B'), { url: '/left-b.webp', mirrored: false })
    assert.deepEqual(lookup.vehicle('car', 'E', 'B'), { url: '/left-b.webp', mirrored: true })
  })

  test('a sprite that is not there gives nothing', () => {
    assert.equal(lookup.vehicle('car', 'N', 'R'), undefined)
    assert.equal(lookup.vehicle('bus', 'N', 'B'), undefined)
    assert.equal(lookup.hull(1), undefined)
    assert.equal(lookup.hull(3), '/hull-3.webp')
    assert.equal(lookup.paintedHull(3, 'Y'), '/hull-3-y.webp')
    assert.equal(lookup.paintedHull(3, 'B'), undefined)
  })

  test('file and sheet names', () => {
    assert.equal(vehicleSpriteFile('caravan', 'left', 'K'), 'caravan-left-k.webp')
    assert.equal(hullSpriteFile(5), 'ferry-5.webp')
    assert.equal(paintedHullFile(5, 'O'), 'ferry-5-o.webp')
    assert.equal(vehicleSheetFile('caravan', 'left'), 'CARAVAN-LEFT.png')
  })
})

test('the aspect of every vehicle sprite is that of its type and sheet within 2 %', () => {
  const off = VEHICLE_TYPE_IDS.flatMap((type) =>
    SPRITE_DIRECTIONS.flatMap((direction) =>
      COLOR_IDS.flatMap((color) => {
        const file = vehicleSpriteFile(type, direction, color)
        const { width, height } = webpSize(readFileSync(new URL(`./sprites/${file}`, import.meta.url)))
        return Math.abs(width / height / SPRITE_ASPECTS[type][direction] - 1) <= 0.02 ? [] : [`${file} ${(width / height).toFixed(3)}`]
      }),
    ),
  )
  assert.deepEqual(off, [])
})
