// Cuts Petr's sprite sheets into the WebP sprites the game loads (src/game/render/sprites/).
// Run after a sheet arrives: npm run art:sprites [folder with the sheets]
//
// Sheets are `<TYPE>-<UP|DOWN|LEFT>.png` (car, van, caravan, bus, truck; 10 colours in the order of BRIEF §9),
// `FERRY.png` (5 hulls) and `FERRY-<n>-PAINT.png` (hull n in the 10 colours), on a transparent background. `cutSheet`
// finds the sprites by transparency; the painted hulls touch, so their sheets are cut by the fixed 5 × 2 grid
// (`cutGrid`). A sheet with another count is reported by name and not saved. The red vehicles are repainted crimson on
// the way (recolour.ts), so the delivered sheets stay as they are and a new run gives the same sprites. Like convert.ts, decoding and WebP encoding run in the canvas of the
// Playwright Chromium. Each sprite is scaled so its longer side is at most `maxSide` and gets the highest quality within
// `maxBytes` (sprites.json).

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { COLOR_IDS, VEHICLE_TYPE_IDS } from '../../src/content/types.ts'
import {
  HULL_COUNT,
  HULL_SHEET_FILE,
  SPRITE_DIRECTIONS,
  hullSpriteFile,
  paintedHullFile,
  paintedHullSheetFile,
  vehicleSheetFile,
  vehicleSpriteFile,
} from '../../src/game/render/spriteNames.ts'
import { repaintCrimson } from './recolour.ts'
import { cutGrid, cutSheet, HULL_SHEET_GRID, PAINTED_HULL_SHEET_GRID, vehicleSheetGrid, type SheetGrid, type SpriteCut } from './slice.ts'
import budget from './sprites.json' with { type: 'json' }

const QUALITIES = [0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4]

const targetDir = fileURLToPath(new URL('../../src/game/render/sprites/', import.meta.url))
const sourceDir = process.argv[2] ?? join(homedir(), 'Documents/Projekty/hry/dockside-jam-obrazky/sprity')

interface Sheet {
  file: string
  grid: (width: number, height: number) => SheetGrid
  cut: typeof cutSheet
  budget: { maxSide: number; maxBytes: number }
  names: string[]
  /** Names of the sprites whose red paint turns crimson. */
  crimson: string[]
}

const sheets: Sheet[] = [
  ...VEHICLE_TYPE_IDS.flatMap((type) =>
    SPRITE_DIRECTIONS.map((direction) => ({
      file: vehicleSheetFile(type, direction),
      grid: vehicleSheetGrid,
      cut: cutSheet,
      budget: budget.vehicle,
      names: COLOR_IDS.map((color) => vehicleSpriteFile(type, direction, color)),
      crimson: [vehicleSpriteFile(type, direction, 'R')],
    })),
  ),
  {
    file: HULL_SHEET_FILE,
    grid: () => HULL_SHEET_GRID,
    cut: cutSheet,
    budget: budget.hull,
    names: Array.from({ length: HULL_COUNT }, (_, index) => hullSpriteFile(index + 1)),
    crimson: [],
  },
  ...Array.from({ length: HULL_COUNT }, (_, index) => ({
    file: paintedHullSheetFile(index + 1),
    grid: () => PAINTED_HULL_SHEET_GRID,
    cut: cutGrid,
    budget: budget.hull,
    names: COLOR_IDS.map((color) => paintedHullFile(index + 1, color)),
    crimson: [],
  })),
]

const problems: string[] = []
for (const name of readdirSync(sourceDir).filter((name) => name.toLowerCase().endsWith('.png'))) {
  if (!sheets.some((sheet) => sheet.file === name)) problems.push(`${name}: unknown sheet, expected ${sheets.map((sheet) => sheet.file).join(', ')}`)
}

let total = 0
let count = 0
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const sheet of sheets) {
    const source = join(sourceDir, sheet.file)
    if (!existsSync(source)) continue
    await page.evaluate(async (base64) => {
      const image = new Image()
      image.src = `data:image/png;base64,${base64}`
      await image.decode()
      Object.assign(window, { sheet: image })
    }, readFileSync(source).toString('base64'))
    const { width, height, alpha } = await page.evaluate(() => {
      const image = (window as unknown as { sheet: HTMLImageElement }).sheet
      const canvas = document.createElement('canvas')
      canvas.width = image.naturalWidth
      canvas.height = image.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(image, 0, 0)
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      const alpha = new Uint8Array(canvas.width * canvas.height)
      for (let at = 0; at < alpha.length; at++) alpha[at] = pixels[at * 4 + 3]
      let binary = ''
      for (let at = 0; at < alpha.length; at += 0x8000) binary += String.fromCharCode(...alpha.subarray(at, at + 0x8000))
      return { width: canvas.width, height: canvas.height, alpha: btoa(binary) }
    })
    let cuts: SpriteCut[]
    try {
      cuts = sheet.cut(Buffer.from(alpha, 'base64'), width, height, sheet.grid(width, height))
    } catch (error) {
      problems.push(`${sheet.file}: ${(error as Error).message}`)
      continue
    }
    for (const [index, { box, keep }] of cuts.entries()) {
      // The sprite cut out of the sheet at full size, its neighbours and haze cleared; read back when it is repainted.
      const pixels = await page.evaluate(
        ({ box, keep, read }) => {
          const image = (window as unknown as { sheet: HTMLImageElement }).sheet
          const cut = document.createElement('canvas')
          cut.width = box.width
          cut.height = box.height
          const cutContext = cut.getContext('2d', { willReadFrequently: true })!
          cutContext.drawImage(image, box.x, box.y, box.width, box.height, 0, 0, box.width, box.height)
          const pixels = cutContext.getImageData(0, 0, box.width, box.height)
          const mask = Uint8Array.from(atob(keep), (char) => char.charCodeAt(0))
          for (let at = 0; at < mask.length; at++) if (mask[at] === 0) pixels.data[at * 4 + 3] = 0
          cutContext.putImageData(pixels, 0, 0)
          Object.assign(window, { cut })
          if (!read) return ''
          let binary = ''
          for (let at = 0; at < pixels.data.length; at += 0x8000) binary += String.fromCharCode(...pixels.data.subarray(at, at + 0x8000))
          return btoa(binary)
        },
        { box, keep: Buffer.from(keep).toString('base64'), read: sheet.crimson.includes(sheet.names[index]) },
      )
      if (pixels) {
        const repainted = new Uint8ClampedArray(Buffer.from(pixels, 'base64'))
        repaintCrimson(repainted)
        await page.evaluate(
          ({ data, width, height }) => {
            const cut = (window as unknown as { cut: HTMLCanvasElement }).cut
            const bytes = Uint8ClampedArray.from(atob(data), (char) => char.charCodeAt(0))
            cut.getContext('2d')!.putImageData(new ImageData(bytes, width, height), 0, 0)
          },
          { data: Buffer.from(repainted).toString('base64'), width: box.width, height: box.height },
        )
      }
      const scale = Math.min(1, sheet.budget.maxSide / Math.max(box.width, box.height))
      let webp: Buffer | undefined
      for (const quality of QUALITIES) {
        const encoded = await page.evaluate(
          async ({ scale, quality }) => {
            const cut = (window as unknown as { cut: HTMLCanvasElement }).cut
            const canvas = document.createElement('canvas')
            canvas.width = Math.round(cut.width * scale)
            canvas.height = Math.round(cut.height * scale)
            const context = canvas.getContext('2d')!
            context.imageSmoothingQuality = 'high'
            context.drawImage(cut, 0, 0, canvas.width, canvas.height)
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
            if (!blob || blob.type !== 'image/webp') throw new Error('the browser cannot encode WebP')
            const bytes = new Uint8Array(await blob.arrayBuffer())
            let binary = ''
            for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
            return btoa(binary)
          },
          { scale, quality },
        )
        webp = Buffer.from(encoded, 'base64')
        if (webp.length <= sheet.budget.maxBytes) break
      }
      if (webp!.length > sheet.budget.maxBytes) {
        problems.push(`${sheet.file}: ${sheet.names[index]} is ${webp!.length} B even at the lowest quality`)
        continue
      }
      mkdirSync(targetDir, { recursive: true })
      writeFileSync(join(targetDir, sheet.names[index]), webp!)
      total += webp!.length
      count++
    }
    process.stdout.write(`${sheet.file}: ${cuts.length} sprites\n`)
  }
} finally {
  await browser.close()
}

process.stdout.write(`${count} sprites, ${Math.round(total / 1000)} kB in total\n`)
if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`)
  process.exitCode = 1
}
