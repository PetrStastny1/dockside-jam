// Cuts Petr's sprite sheets into the WebP sprites the game loads (src/game/render/sprites/<kind>-<colour>.webp).
// Run after a new sheet arrives: npm run art:sprites [folder with <KIND>.png]
//
// A sheet is named after its kind (CAR, VAN, CARAVAN, BUS, TRUCK, FERRY, RAMP, SLOT), holds 10 colours in a 5 × 2 grid
// in the order of BRIEF §9 on a transparent background. Like convert.ts, decoding and WebP encoding run in the canvas of
// the Playwright Chromium; finding the sprites is the pure `spriteBoxes`. Each sprite is scaled so its longer side is at
// most `maxSide` and gets the highest quality within `maxBytes`.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { COLOR_IDS } from '../../src/content/types.ts'
import { SPRITE_KINDS, spriteFileName } from '../../src/game/render/sprites.ts'
import { spriteBoxes, type SpriteBox } from './slice.ts'
import budget from './sprites.json' with { type: 'json' }

const QUALITIES = [0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5]

const targetDir = fileURLToPath(new URL('../../src/game/render/sprites/', import.meta.url))
const sourceDir = process.argv[2] ?? join(homedir(), 'Documents/Projekty/hry/dockside-jam-obrazky/sprity')

const problems: string[] = []
const sheets = readdirSync(sourceDir).filter((name) => name.toLowerCase().endsWith('.png'))
for (const name of sheets) {
  if (!SPRITE_KINDS.some((kind) => `${kind}.png` === name)) problems.push(`${name}: unknown sheet, expected one of ${SPRITE_KINDS.join(', ')}`)
}

let total = 0
let count = 0
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const kind of SPRITE_KINDS) {
    const source = join(sourceDir, `${kind}.png`)
    if (!existsSync(source)) continue
    await page.evaluate(async (base64) => {
      const sheet = new Image()
      sheet.src = `data:image/png;base64,${base64}`
      await sheet.decode()
      Object.assign(window, { sheet })
    }, readFileSync(source).toString('base64'))
    const { width, height, alpha } = await page.evaluate(() => {
      const sheet = (window as unknown as { sheet: HTMLImageElement }).sheet
      const canvas = document.createElement('canvas')
      canvas.width = sheet.naturalWidth
      canvas.height = sheet.naturalHeight
      const context = canvas.getContext('2d', { willReadFrequently: true })!
      context.drawImage(sheet, 0, 0)
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
      const alpha = new Uint8Array(canvas.width * canvas.height)
      for (let at = 0; at < alpha.length; at++) alpha[at] = pixels[at * 4 + 3]
      let binary = ''
      for (let at = 0; at < alpha.length; at += 0x8000) binary += String.fromCharCode(...alpha.subarray(at, at + 0x8000))
      return { width: canvas.width, height: canvas.height, alpha: btoa(binary) }
    })
    let boxes: SpriteBox[]
    try {
      boxes = spriteBoxes(Buffer.from(alpha, 'base64'), width, height)
    } catch (error) {
      problems.push(`${kind}.png: ${(error as Error).message}`)
      continue
    }
    for (const [index, box] of boxes.entries()) {
      const scale = Math.min(1, budget.maxSide / Math.max(box.width, box.height))
      let webp: Buffer | undefined
      for (const quality of QUALITIES) {
        const encoded = await page.evaluate(
          async ({ box, scale, quality }) => {
            const sheet = (window as unknown as { sheet: HTMLImageElement }).sheet
            const canvas = document.createElement('canvas')
            canvas.width = Math.round(box.width * scale)
            canvas.height = Math.round(box.height * scale)
            const context = canvas.getContext('2d')!
            context.imageSmoothingQuality = 'high'
            context.drawImage(sheet, box.x, box.y, box.width, box.height, 0, 0, canvas.width, canvas.height)
            const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
            if (!blob || blob.type !== 'image/webp') throw new Error('the browser cannot encode WebP')
            const bytes = new Uint8Array(await blob.arrayBuffer())
            let binary = ''
            for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
            return btoa(binary)
          },
          { box, scale, quality },
        )
        webp = Buffer.from(encoded, 'base64')
        if (webp.length <= budget.maxBytes) break
      }
      const file = spriteFileName(kind, COLOR_IDS[index])
      if (webp!.length > budget.maxBytes) {
        problems.push(`${kind}.png: ${file} is ${webp!.length} B even at the lowest quality`)
        continue
      }
      mkdirSync(targetDir, { recursive: true })
      writeFileSync(join(targetDir, file), webp!)
      total += webp!.length
      count++
    }
    process.stdout.write(`${kind}: ${boxes.length} sprites\n`)
  }
} finally {
  await browser.close()
}

process.stdout.write(`${count} sprites, ${Math.round(total / 1000)} kB in total\n`)
if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`)
  process.exitCode = 1
}
