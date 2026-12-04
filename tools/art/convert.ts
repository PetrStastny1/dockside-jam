// Converts the delivered PNG pictures (docs/art/PROMPTY.md) to the WebP files the game loads:
// src/content/ports/<portId>/bg-portrait.webp, bg-landscape.webp and src/content/ui/<screen>-<orientation>.webp.
// Run again after new pictures arrive: node tools/art/convert.ts [folder with <CODE>-P.png and <CODE>-L.png]
//
// The encoder is the canvas of the Playwright Chromium that e2e tests already install: ffmpeg on the build machine
// has no libwebp and Node cannot encode WebP, so no extra dependency is needed. Each picture gets the highest quality
// that stays within `maxBytes`.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import pictures from './pictures.json' with { type: 'json' }
import { webpSize, type PictureSize } from './webp.ts'

const ORIENTATIONS = [
  { suffix: 'P', name: 'portrait', size: { width: 1024, height: 1536 } },
  { suffix: 'L', name: 'landscape', size: { width: 1536, height: 1024 } },
] as const
const QUALITIES = [0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4, 0.35, 0.3]

const contentDir = fileURLToPath(new URL('../../src/content/', import.meta.url))
const sourceDir = process.argv[2] ?? join(homedir(), 'Documents/Projekty/hry/dockside-jam-obrazky/hotove')

const pngSize = (file: Uint8Array): PictureSize => {
  const view = new DataView(file.buffer, file.byteOffset, file.byteLength)
  return { width: view.getUint32(16), height: view.getUint32(20) }
}

const jobs = [
  ...Object.entries(pictures.ports).map(([code, portId]) => ({ code, target: (name: string) => join(contentDir, 'ports', portId, `bg-${name}.webp`) })),
  ...Object.entries(pictures.screens).map(([code, screen]) => ({ code, target: (name: string) => join(contentDir, 'ui', `${screen}-${name}.webp`) })),
].flatMap(({ code, target }) =>
  ORIENTATIONS.map((orientation) => ({ source: join(sourceDir, `${code}-${orientation.suffix}.png`), target: target(orientation.name), size: orientation.size })),
)

const problems: string[] = []
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  for (const job of jobs) {
    if (!existsSync(job.source)) {
      problems.push(`${job.source}: missing`)
      continue
    }
    const png = readFileSync(job.source)
    const { width, height } = pngSize(png)
    if (width !== job.size.width || height !== job.size.height) {
      problems.push(`${job.source}: is ${width} × ${height}, must be ${job.size.width} × ${job.size.height}`)
      continue
    }
    let webp: Buffer | undefined
    let quality = 0
    for (quality of QUALITIES) {
      const encoded = await page.evaluate(
        async ({ base64, quality }) => {
          const picture = new Image()
          picture.src = `data:image/png;base64,${base64}`
          await picture.decode()
          const canvas = document.createElement('canvas')
          canvas.width = picture.naturalWidth
          canvas.height = picture.naturalHeight
          canvas.getContext('2d', { alpha: false })!.drawImage(picture, 0, 0)
          const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
          if (!blob || blob.type !== 'image/webp') throw new Error('the browser cannot encode WebP')
          const bytes = new Uint8Array(await blob.arrayBuffer())
          let binary = ''
          for (let at = 0; at < bytes.length; at += 0x8000) binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
          return btoa(binary)
        },
        { base64: png.toString('base64'), quality },
      )
      webp = Buffer.from(encoded, 'base64')
      if (webp.length <= pictures.maxBytes) break
    }
    const encodedSize = webpSize(webp!)
    if (webp!.length > pictures.maxBytes || encodedSize.width !== width || encodedSize.height !== height) {
      problems.push(`${job.source}: WebP ${encodedSize.width} × ${encodedSize.height}, ${webp!.length} B does not fit`)
      continue
    }
    mkdirSync(join(job.target, '..'), { recursive: true })
    writeFileSync(job.target, webp!)
    process.stdout.write(`${job.target.slice(contentDir.length)}  q ${quality}  ${Math.round(webp!.length / 1000)} kB\n`)
  }
} finally {
  await browser.close()
}

if (problems.length > 0) {
  process.stderr.write(`${problems.join('\n')}\n`)
  process.exitCode = 1
}
