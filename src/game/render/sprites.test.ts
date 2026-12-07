// Lookup of the drawn sprites by type, direction and colour (spriteNames.ts).

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { createSpriteLookup, hullSpriteFile, paintedHullFile, vehicleSheetFile, vehicleSpriteFile } from './spriteNames.ts'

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
