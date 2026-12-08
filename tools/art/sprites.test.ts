// Cutting the sprite sheets (tools/art/slice.ts) and the sprites kept in the project: all of them delivered, as WebP
// within the side and byte budget, and nothing else in the folder.

import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { allSpriteFiles } from '../../src/game/render/spriteNames.ts'
import { cutGrid, cutSheet, HULL_SHEET_GRID, PAINTED_HULL_SHEET_GRID, vehicleSheetGrid } from './slice.ts'
import budget from './sprites.json' with { type: 'json' }
import { webpSize } from './webp.ts'

interface Rect {
  x: number
  y: number
  w: number
  h: number
  alpha?: number
}

/** A transparent sheet with the given opaque rectangles. */
function sheet(width: number, height: number, rects: Rect[]) {
  const alpha = new Uint8Array(width * height)
  for (const { x, y, w, h, alpha: value = 255 } of rects) {
    for (let row = y; row < y + h; row++) alpha.fill(value, row * width + x, row * width + x + w)
  }
  return alpha
}

/** Sprites of 20 × 12 px (or 12 × 20 on a portrait sheet) at slightly different places, not on a regular grid. */
function irregular(columns: number, rows: number) {
  const portrait = rows > columns
  const [w, h] = portrait ? [12, 20] : [20, 12]
  const rects: Rect[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      rects.push({ x: 10 + column * (w + 14) + ((row * 5 + column * 3) % 7), y: 10 + row * (h + 16) + ((column * 4 + row) % 5), w, h })
    }
  }
  return { rects, width: 20 + columns * (w + 14), height: 20 + rows * (h + 16) }
}

describe('cutting a sheet', () => {
  test('a landscape sheet of 5 × 2 sprites at uneven places comes out row by row, left to right', () => {
    const { rects, width, height } = irregular(5, 2)
    const cuts = cutSheet(sheet(width, height, rects), width, height, vehicleSheetGrid(width, height))
    assert.equal(cuts.length, 10)
    cuts.forEach(({ box }, index) => {
      assert.deepEqual({ x: box.x + 3, y: box.y + 3, width: box.width - 6, height: box.height - 6 }, { x: rects[index].x, y: rects[index].y, width: rects[index].w, height: rects[index].h }, `sprite ${index}`)
    })
  })

  test('a portrait sheet of tall sprites of different heights is still two rows of five, row by row', () => {
    // Like BUS-UP: the sheet is portrait because the sprites are tall, and the heights in a row differ so much that the
    // centres of the second row's tall sprites lie above those of the first row's short ones.
    const heights = [60, 40, 56, 44, 50]
    const rects: Rect[] = []
    for (let row = 0; row < 2; row++) {
      for (let column = 0; column < 5; column++) rects.push({ x: 10 + column * 24, y: 10 + row * 70 + (row === 0 ? 60 - heights[column] : 0), w: 12, h: heights[column] })
    }
    const width = 140
    const height = 150
    const cuts = cutSheet(sheet(width, height, rects), width, height, vehicleSheetGrid(width, height))
    assert.deepEqual(
      cuts.map(({ box }) => [box.x + 3, box.y + 3]),
      rects.map((rect) => [rect.x, rect.y]),
    )
  })

  test('a portrait sheet is 2 sprites wide and 5 tall', () => {
    const { rects, width, height } = irregular(2, 5)
    assert.deepEqual(vehicleSheetGrid(width, height), { rows: 5, columns: 2 })
    const cuts = cutSheet(sheet(width, height, rects), width, height, vehicleSheetGrid(width, height))
    assert.deepEqual(
      cuts.map(({ box }) => [box.x + 3, box.y + 3]),
      rects.map((rect) => [rect.x, rect.y]),
    )
  })

  test('the ferry sheet is one row of 5 hulls', () => {
    const rects = Array.from({ length: 5 }, (_, index): Rect => ({ x: 10 + index * 40, y: 10 + (index % 2) * 6, w: 30, h: 50 }))
    const cuts = cutSheet(sheet(220, 80, rects), 220, 80, HULL_SHEET_GRID)
    assert.deepEqual(
      cuts.map(({ box }) => box.x + 3),
      [10, 50, 90, 130, 170],
    )
  })

  test('a speck next to a sprite is attached, a far one is dropped, faint haze is ignored', () => {
    const { rects, width, height } = irregular(5, 2)
    const first = rects[0]
    const speck: Rect = { x: first.x + first.w + 2, y: first.y, w: 2, h: 2 }
    const far: Rect = { x: 2, y: height - 4, w: 2, h: 2 }
    const haze: Rect = { x: 0, y: 0, w: width, h: 3, alpha: 40 }
    const cuts = cutSheet(sheet(width, height, [...rects, speck, far, haze]), width, height, vehicleSheetGrid(width, height))
    assert.equal(cuts.length, 10)
    assert.equal(cuts[0].box.width, first.w + 2 + 2 + 6)
    assert.equal(cuts[0].box.height, first.h + 6)
  })

  test('the box keeps only its own sprite: a neighbour reaching into it is cleared', () => {
    const rects: Rect[] = [{ x: 4, y: 4, w: 20, h: 20 }, { x: 26, y: 4, w: 20, h: 20 }]
    const cuts = cutSheet(sheet(60, 30, rects), 60, 30, { rows: 1, columns: 2 })
    const { box, keep } = cuts[0]
    assert.ok(box.x + box.width > 26, 'the margin of the first box reaches the second sprite')
    assert.equal(keep[(10 - box.y) * box.width + (26 - box.x)], 0)
    assert.equal(keep[(10 - box.y) * box.width + (10 - box.x)], 1)
  })

  test('a sheet with another number of sprites is refused with its size and the counts', () => {
    const { rects, width, height } = irregular(5, 2)
    assert.throws(
      () => cutSheet(sheet(width, height, rects.slice(0, 9)), width, height, vehicleSheetGrid(width, height)),
      new Error(`found 9 sprites in a ${width} × ${height} sheet (0 specks ignored), expected 10`),
    )
    assert.throws(() => cutSheet(sheet(width, height, [...rects, { x: 2, y: height - 12, w: 20, h: 10 }]), width, height, vehicleSheetGrid(width, height)), /found 11 sprites/)
  })

  test('touching sprites merge into one and are reported by count', () => {
    const rects: Rect[] = [{ x: 4, y: 4, w: 20, h: 20 }, { x: 24, y: 4, w: 20, h: 20 }]
    assert.throws(() => cutSheet(sheet(60, 30, rects), 60, 30, { rows: 1, columns: 2 }), /found 1 sprites in a 60 × 30 sheet \(0 specks ignored\), expected 2/)
  })

  test('touching sprites on a fixed grid are cut at the emptiest line near each grid line, each keeping its edge', () => {
    // Sprites a little off a grid of 26 px cells: sprite 1 reaches 2 px over the first line and touches sprite 2 there
    // only by a 1 px bridge; the cut takes that line, not the grid line.
    const rects: Rect[] = [
      { x: 6, y: 2, w: 22, h: 30 },
      { x: 29, y: 2, w: 21, h: 30 },
      { x: 28, y: 10, w: 1, h: 1 },
      { x: 56, y: 2, w: 20, h: 30 },
      { x: 82, y: 2, w: 20, h: 30 },
      { x: 108, y: 2, w: 20, h: 30 },
      ...[6, 31, 56, 82, 108].map((x) => ({ x, y: 38, w: 20, h: 30 })),
    ]
    const cuts = cutGrid(sheet(130, 70, rects), 130, 70, PAINTED_HULL_SHEET_GRID)
    assert.equal(cuts.length, 10)
    const first = cuts[0].box
    assert.ok(first.x + first.width >= 28, `the first sprite keeps its right edge: ${JSON.stringify(first)}`)
    const second = cuts[1].box
    assert.ok(second.x >= 28, `the second sprite starts at the cut: ${JSON.stringify(second)}`)
    assert.deepEqual(cuts.map(({ box }) => box.y < 35), [true, true, true, true, true, false, false, false, false, false])
  })

  test('a cell of the fixed grid without a sprite is refused by its number', () => {
    const rects: Rect[] = [0, 1, 2, 3].map((column) => ({ x: 4 + column * 26, y: 2, w: 18, h: 30 }))
    assert.throws(() => cutGrid(sheet(130, 70, rects), 130, 70, PAINTED_HULL_SHEET_GRID), /cell 5 of a 130 × 70 sheet is empty/)
  })

  test('refuses an alpha channel of the wrong length', () => {
    assert.throws(() => cutSheet(new Uint8Array(10), 100, 40, HULL_SHEET_GRID), /alpha has 10 values, expected 4000/)
  })
})

describe('sprites in the project', () => {
  const spriteDir = new URL('../../src/game/render/sprites/', import.meta.url)
  const files = readdirSync(spriteDir)
  const expected = allSpriteFiles()

  test('all 5 types × 3 directions × 10 colours, 5 ferry hulls and each hull in 10 colours are there, and nothing else', () => {
    assert.equal(expected.length, 5 * 3 * 10 + 5 + 5 * 10)
    assert.deepEqual(
      expected.filter((name) => !files.includes(name)),
      [],
    )
    assert.deepEqual(
      files.filter((name) => !expected.includes(name)),
      [],
    )
  })

  test('every sprite is a WebP within the side and byte budget of its kind', () => {
    const problems = files.flatMap((name) => {
      const file = readFileSync(new URL(name, spriteDir))
      const { width, height } = webpSize(file)
      const limit = name.startsWith('ferry-') ? budget.hull : budget.vehicle
      return [
        ...(Math.max(width, height) <= limit.maxSide ? [] : [`${name}: ${width} × ${height} is over ${limit.maxSide} px`]),
        ...(file.length <= limit.maxBytes ? [] : [`${name}: ${file.length} B is over ${limit.maxBytes} B`]),
      ]
    })
    assert.deepEqual(problems, [])
  })
})
