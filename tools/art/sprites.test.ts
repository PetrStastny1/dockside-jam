// Cutting the sprite sheets (tools/art/sprites.ts) and the sprites kept in the project: every kind that is there has all
// ten colours as WebP within the size and byte budget, and no other file sits in the folder.

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { COLOR_IDS } from '../../src/content/types.ts'
import { parseSpriteFileName, SPRITE_KINDS, spriteFileName } from '../../src/game/render/sprites.ts'
import { spriteBoxes } from './slice.ts'
import budget from './sprites.json' with { type: 'json' }
import { webpSize } from './webp.ts'

const spriteDir = new URL('../../src/game/render/sprites/', import.meta.url)

/** A transparent sheet with an opaque rectangle per cell, `inset` px from its cell edges (or one per `custom`). */
function sheet(width: number, height: number, inset: number, custom: Record<number, { x: number; y: number; w: number; h: number } | null> = {}) {
  const alpha = new Uint8Array(width * height)
  for (let cell = 0; cell < 10; cell++) {
    const left = ((cell % 5) * width) / 5
    const top = (Math.floor(cell / 5) * height) / 2
    const rect = cell in custom ? custom[cell] : { x: inset, y: inset, w: width / 5 - 2 * inset, h: height / 2 - 2 * inset }
    if (!rect) continue
    for (let y = top + rect.y; y < top + rect.y + rect.h; y++) alpha.fill(255, y * width + left + rect.x, y * width + left + rect.x + rect.w)
  }
  return alpha
}

describe('cutting a sheet', () => {
  test('finds ten sprites row by row with a small margin, ignoring a faint glow', () => {
    const alpha = sheet(100, 40, 5, { 7: { x: 3, y: 6, w: 10, h: 4 } })
    alpha[2 * 100 + 1] = 20
    const boxes = spriteBoxes(alpha, 100, 40)
    assert.equal(boxes.length, 10)
    assert.deepEqual(boxes[0], { x: 3, y: 3, width: 14, height: 14 })
    assert.deepEqual(boxes[4], { x: 83, y: 3, width: 14, height: 14 })
    assert.deepEqual(boxes[5], { x: 3, y: 23, width: 14, height: 14 })
    assert.deepEqual(boxes[7], { x: 41, y: 24, width: 14, height: 8 })
  })

  test('reports every empty cell and every sprite that reaches its cell edge', () => {
    const alpha = sheet(100, 40, 5, { 2: null, 6: { x: 0, y: 4, w: 10, h: 10 } })
    assert.throws(
      () => spriteBoxes(alpha, 100, 40),
      new Error('cell 1/3 is empty\ncell 2/2: the sprite touches the cell edge, the sheet is not a clean 5 × 2 grid on a transparent background'),
    )
  })

  test('refuses an alpha channel of the wrong length', () => {
    assert.throws(() => spriteBoxes(new Uint8Array(10), 100, 40), /alpha has 10 values, expected 4000/)
  })
})

describe('sprites in the project', () => {
  const files = readdirSync(spriteDir)

  test('only sprite files, and each delivered kind has all ten colours', () => {
    assert.deepEqual(
      files.filter((name) => parseSpriteFileName(name) === null),
      [],
    )
    const kinds = SPRITE_KINDS.filter((kind) => files.some((name) => parseSpriteFileName(name)?.kind === kind))
    assert.ok(kinds.includes('CAR') && kinds.includes('VAN'), 'the first sheets are cut')
    const missing = kinds.flatMap((kind) => COLOR_IDS.map((color) => spriteFileName(kind, color)).filter((name) => !files.includes(name)))
    assert.deepEqual(missing, [])
  })

  test('every sprite is a WebP within the side and byte budget', () => {
    const problems = files.flatMap((name) => {
      const file = readFileSync(new URL(name, spriteDir))
      const { width, height } = webpSize(file)
      return [
        ...(Math.max(width, height) <= budget.maxSide ? [] : [`${name}: ${width} × ${height} is over ${budget.maxSide} px`]),
        ...(file.length <= budget.maxBytes ? [] : [`${name}: ${file.length} B is over ${budget.maxBytes} B`]),
      ]
    })
    assert.deepEqual(problems, [])
  })

  test('sprite file names round-trip', () => {
    assert.equal(spriteFileName('CARAVAN', 'K'), 'caravan-k.webp')
    assert.deepEqual(parseSpriteFileName('caravan-k.webp'), { kind: 'CARAVAN', color: 'K' })
    assert.equal(parseSpriteFileName('boat-k.webp'), null)
    assert.equal(parseSpriteFileName('car-x.webp'), null)
  })
})
