// Converts Petr's pictures of the playing field (docs/art/PROMPTY.md, "Herní plocha v1.4") to the WebP files the game
// loads: the surfaces in src/game/render/surfaces/ and the round buttons in src/ui/game/buttons/.
// Run again after a picture is delivered anew: node tools/art/surfaces.ts [folder with the PNG pictures]
//
// Like convert.ts the pictures are decoded, scaled and encoded in the canvas of the Playwright Chromium. Per picture
// (surfaces.json): the size of the square it is scaled to, `crop` to cut it to its opaque part first (the curb frame and
// the plaque do not reach the edges of the picture), `frame` to print the bands of a 9-slice frame, `fullAlpha` to scale
// a mask's alpha so its usual value becomes fully opaque (the paint wear lies at about 190 of 255 between its worn spots,
// which would fade every white line).
// Everything else about a picture in the game (tile size, the 9-slice of the curb) is in src/styles/tokens.css, so a new
// picture needs at most its new values there; the bands of the curb are printed to set them.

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
  /** Opaque bands of the cut picture from its edges inwards near its middle, in px of the output (for a frame). */
  bands: { top: number; right: number; bottom: number; left: number }
  /** The alpha the mask had between its spots and was scaled up from. */
  usualAlpha: number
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
        async ({ base64, size, crop, fullAlpha, quality, visible }) => {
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
          while (current.width / 2 >= size && current.height / 2 >= size) {
            const next = document.createElement('canvas')
            next.width = Math.round(current.width / 2)
            next.height = Math.round(current.height / 2)
            const context = next.getContext('2d')!
            context.imageSmoothingQuality = 'high'
            context.drawImage(current, 0, 0, next.width, next.height)
            current = next
          }
          const canvas = document.createElement('canvas')
          canvas.width = size
          canvas.height = size
          const context = canvas.getContext('2d', { willReadFrequently: true })!
          context.imageSmoothingQuality = 'high'
          context.drawImage(current, 0, 0, size, size)
          const out = context.getImageData(0, 0, size, size).data
          const opaque = (x: number, y: number) => out[(y * size + x) * 4 + 3] >= visible
          const run = (from: number, step: number, at: (index: number) => boolean) => {
            let length = 0
            for (let index = from; index >= 0 && index < size && at(index); index += step) length++
            return length
          }
          // Across a few lines near the middle, the widest: a joint between two stones is transparent.
          const lines = [0.35, 0.45, 0.55, 0.65].map((share) => Math.floor(size * share))
          const widest = (measure: (line: number) => number) => Math.max(...lines.map(measure))
          const bands = {
            top: widest((line) => run(0, 1, (y) => opaque(line, y))),
            right: widest((line) => run(size - 1, -1, (x) => opaque(x, line))),
            bottom: widest((line) => run(size - 1, -1, (y) => opaque(line, y))),
            left: widest((line) => run(0, 1, (x) => opaque(x, line))),
          }
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
          if (!blob || blob.type !== 'image/webp') throw new Error('the browser cannot encode WebP')
          const bytes = new Uint8Array(await blob.arrayBuffer())
          let binary = ''
          for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
          return { webp: btoa(binary), bands, usualAlpha }
        },
        { base64: readFileSync(source).toString('base64'), size: job.size, crop: job.crop, fullAlpha: job.fullAlpha, quality, visible: VISIBLE_ALPHA },
      )
      if (Buffer.byteLength(result.webp, 'base64') <= job.maxBytes) break
    }
    const webp = Buffer.from(result!.webp, 'base64')
    const encoded = webpSize(webp)
    if (webp.length > job.maxBytes || encoded.width !== job.size || encoded.height !== job.size) {
      problems.push(`${source}: WebP ${encoded.width} × ${encoded.height}, ${webp.length} B does not fit`)
      continue
    }
    const target = join(rootDir, job.target)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, webp)
    const notes = [
      job.frame && `opaque bands top ${result!.bands.top}, right ${result!.bands.right}, bottom ${result!.bands.bottom}, left ${result!.bands.left} px`,
      job.fullAlpha && `alpha ${result!.usualAlpha} scaled to 255`,
    ].filter(Boolean)
    process.stdout.write(`${job.target}  ${Math.round(webp.length / 1000)} kB${notes.length > 0 ? `  (${notes.join('; ')})` : ''}\n`)
  }
} finally {
  await browser.close()
}

if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`)
  process.exitCode = 1
}
