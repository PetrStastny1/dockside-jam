// Converts Petr's pictures of the playing field (docs/art/PROMPTY.md, "Herní plocha v1.4") to the WebP files the game
// loads: the surfaces in src/game/render/surfaces/ and the round buttons in src/ui/game/buttons/.
// Run again after a picture is delivered anew: node tools/art/surfaces.ts [folder with the PNG pictures]
//
// Like convert.ts the pictures are decoded, scaled and encoded in the canvas of the Playwright Chromium. Per picture
// (surfaces.json): the size of the square it is scaled to (with `keepAspect`, its width, the height following the
// picture: a whole object such as the ramp, not a tile), `crop` to cut it to its opaque part first (the plaque does not
// reach the edges of the picture), `fullAlpha` to scale a mask's alpha so its usual value becomes fully opaque (for a
// mask whose paint between its worn spots is not fully opaque, which would fade every white line).
// Everything else about a picture in the game (its tile size) is in src/styles/tokens.css, so a new picture needs at most
// its new values there.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import surfaces from './surfaces.json' with { type: 'json' }
import { webpSize } from './webp.ts'

const QUALITIES = [0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5]
/** Pixels at least this opaque belong to a picture that is cut to its opaque part (as in slice.ts). */
const VISIBLE_ALPHA = 64

const rootDir = fileURLToPath(new URL('../../', import.meta.url))
const sourceDir = process.argv[2] ?? join(homedir(), 'Documents/Projekty/hry/dockside-jam-obrazky/hotove')

interface Converted {
  webp: string
  /** The alpha the mask had between its spots and was scaled up from. */
  usualAlpha: number
  height: number
}

const problems: string[] = []
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const job of surfaces.pictures) {
    const source = join(sourceDir, job.source)
    if (!existsSync(source)) {
      problems.push(`${source}: missing`)
      continue
    }
    let result: Converted | undefined
    for (const quality of QUALITIES) {
      result = await page.evaluate(
        async ({ base64, size, keepAspect, crop, fullAlpha, quality, visible }) => {
          const picture = new Image()
          picture.src = `data:image/png;base64,${base64}`
          await picture.decode()
          const full = document.createElement('canvas')
          full.width = picture.naturalWidth
          full.height = picture.naturalHeight
          const fullContext = full.getContext('2d', { willReadFrequently: true })!
          fullContext.drawImage(picture, 0, 0)
          const pixels = fullContext.getImageData(0, 0, full.width, full.height)
          let box = { x: 0, y: 0, width: full.width, height: full.height }
          if (crop) {
            let [left, top, right, bottom] = [full.width, full.height, -1, -1]
            for (let y = 0; y < full.height; y++) {
              for (let x = 0; x < full.width; x++) {
                if (pixels.data[(y * full.width + x) * 4 + 3] < visible) continue
                ;[left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)]
              }
            }
            box = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 }
          }
          let usualAlpha = 255
          if (fullAlpha) {
            const counts = Array.from({ length: 256 }, () => 0)
            for (let at = 3; at < pixels.data.length; at += 4) counts[pixels.data[at]]++
            usualAlpha = counts.indexOf(Math.max(...counts.slice(1)))
            for (let at = 3; at < pixels.data.length; at += 4) pixels.data[at] = Math.min(255, Math.round((pixels.data[at] * 255) / usualAlpha))
            fullContext.putImageData(pixels, 0, 0)
          }
          // Halving steps first for a clean downscale, then the last step to the size.
          let current = document.createElement('canvas')
          current.width = box.width
          current.height = box.height
          current.getContext('2d')!.drawImage(full, box.x, box.y, box.width, box.height, 0, 0, box.width, box.height)
          const [width, height] = [size, keepAspect ? Math.round((size * box.height) / box.width) : size]
          while (current.width / 2 >= width && current.height / 2 >= height) {
            const next = document.createElement('canvas')
            next.width = Math.round(current.width / 2)
            next.height = Math.round(current.height / 2)
            const context = next.getContext('2d')!
            context.imageSmoothingQuality = 'high'
            context.drawImage(current, 0, 0, next.width, next.height)
            current = next
          }
          const canvas = document.createElement('canvas')
          canvas.width = width
          canvas.height = height
          const context = canvas.getContext('2d')!
          context.imageSmoothingQuality = 'high'
          context.drawImage(current, 0, 0, width, height)
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
          if (!blob || blob.type !== 'image/webp') throw new Error('the browser cannot encode WebP')
          const bytes = new Uint8Array(await blob.arrayBuffer())
          let binary = ''
          for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
          return { webp: btoa(binary), usualAlpha, height }
        },
        { base64: readFileSync(source).toString('base64'), size: job.size, keepAspect: job.keepAspect ?? false, crop: job.crop, fullAlpha: job.fullAlpha, quality, visible: VISIBLE_ALPHA },
      )
      if (Buffer.byteLength(result.webp, 'base64') <= job.maxBytes) break
    }
    const webp = Buffer.from(result!.webp, 'base64')
    const encoded = webpSize(webp)
    if (webp.length > job.maxBytes || encoded.width !== job.size || encoded.height !== result!.height) {
      problems.push(`${source}: WebP ${encoded.width} × ${encoded.height}, ${webp.length} B does not fit`)
      continue
    }
    const target = join(rootDir, job.target)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, webp)
    const note = job.fullAlpha ? `  (alpha ${result!.usualAlpha} scaled to 255)` : ''
    process.stdout.write(`${job.target}  ${Math.round(webp.length / 1000)} kB${note}\n`)
  }
} finally {
  await browser.close()
}

if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`)
  process.exitCode = 1
}
