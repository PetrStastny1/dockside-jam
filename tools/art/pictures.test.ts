// The converted pictures (tools/art/convert.ts): every campaign port has both backdrops, the title screen and the map
// have both orientations, each WebP keeps the delivered size and stays within the byte budget.

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import campaign from '../../src/content/campaign.json' with { type: 'json' }
import pictures from './pictures.json' with { type: 'json' }
import { webpSize } from './webp.ts'

const contentDir = new URL('../../src/content/', import.meta.url)
const SIZES = { portrait: { width: 1024, height: 1536 }, landscape: { width: 1536, height: 1024 } }

const files = [
  ...campaign.map((portId) => `ports/${portId}/bg-`),
  ...Object.values(pictures.screens).map((screen) => `ui/${screen}-`),
].flatMap((prefix) => Object.entries(SIZES).map(([orientation, size]) => ({ path: `${prefix}${orientation}.webp`, size })))

test('every campaign port, the title screen and the map have both pictures in the delivered size and budget', () => {
  const problems = files.flatMap(({ path, size }) => {
    const url = new URL(path, contentDir)
    if (!existsSync(url)) return [`${path}: missing`]
    const file = readFileSync(url)
    const { width, height } = webpSize(file)
    return [
      ...(width === size.width && height === size.height ? [] : [`${path}: ${width} × ${height}, expected ${size.width} × ${size.height}`]),
      ...(file.length <= pictures.maxBytes ? [] : [`${path}: ${file.length} B is over ${pictures.maxBytes} B`]),
    ]
  })
  assert.deepEqual(problems, [])
})

test('every campaign port has a picture code, and every code belongs to a campaign port', () => {
  assert.deepEqual(Object.values(pictures.ports).toSorted(), campaign.toSorted())
})

test('webpSize reads lossy, lossless and extended headers and rejects other files', () => {
  const riff = (chunk: string, body: number[]) =>
    Uint8Array.from([...'RIFF'].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 0], [...`WEBP${chunk}`].map((c) => c.charCodeAt(0)), [0, 0, 0, 0], body, Array(10).fill(0)))
  assert.deepEqual(webpSize(riff('VP8 ', [0, 0, 0, 0x9d, 0x01, 0x2a, 0x00, 0x04, 0x00, 0x06])), { width: 1024, height: 1536 })
  // VP8L: signature 0x2f, then 14 bits width − 1 and 14 bits height − 1.
  const bits = 1535 | (1023 << 14)
  assert.deepEqual(webpSize(riff('VP8L', [0x2f, bits & 0xff, (bits >> 8) & 0xff, (bits >> 16) & 0xff, (bits >> 24) & 0xff])), { width: 1536, height: 1024 })
  assert.deepEqual(webpSize(riff('VP8X', [0, 0, 0, 0, 0xff, 0x03, 0x00, 0xff, 0x05, 0x00])), { width: 1024, height: 1536 })
  assert.throws(() => webpSize(new Uint8Array(40)), /not a WebP file/)
})
