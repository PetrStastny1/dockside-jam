import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import campaign from '../content/campaign.json' with { type: 'json' }
import { mapCover } from './mapCover.ts'

const portrait = { width: 1024, height: 1536 }
const landscape = { width: 1536, height: 1024 }
const base = { barBottom: 56, margin: 22 }

describe('map cover', () => {
  test('a phone cuts the sides evenly and keeps ports on the visible map where they are', () => {
    const cover = mapCover({ ...base, stage: { width: 390, height: 844 }, picture: portrait, ports: [{ id: 'middle', x: 50, y: 50 }] })
    assert.equal(cover.frame.height, 844)
    assert.ok(Math.abs(cover.frame.left + cover.frame.width / 2 - 195) < 1e-9)
    assert.deepEqual(cover.ports[0], { id: 'middle', x: 50, y: 50, moved: false })
  })

  test('a port in the cut part is moved to where its target is whole on screen', () => {
    const cover = mapCover({ ...base, stage: { width: 390, height: 844 }, picture: portrait, ports: [{ id: 'edge', x: 6.9, y: 69.5 }] })
    const [edge] = cover.ports
    assert.ok(edge.moved)
    const screenX = cover.frame.left + (edge.x / 100) * cover.frame.width
    assert.ok(Math.abs(screenX - 22) < 1e-9)
    assert.equal(edge.y, 69.5)
  })

  test('a port under the bar is moved below it', () => {
    const cover = mapCover({ ...base, barBottom: 120, stage: { width: 1366, height: 768 }, picture: landscape, ports: [{ id: 'north', x: 46, y: 18.1 }] })
    const [north] = cover.ports
    assert.ok(north.moved)
    assert.ok(cover.frame.top + (north.y / 100) * cover.frame.height - 22 >= 120 - 1e-9)
  })

  test('a window wider than 16:9 has the scale of a 16:9 one and the ports stay on the picture', () => {
    const cover = mapCover({ ...base, stage: { width: 2560, height: 1080 }, picture: landscape, ports: [{ id: 'west', x: 0.5, y: 60 }] })
    assert.equal(cover.frame.width, 1920)
    assert.equal(cover.frame.left, 320)
    assert.ok(cover.visible.left >= 320 && cover.visible.left + cover.visible.width <= 2240)
    assert.ok(cover.ports[0].moved)
    assert.ok(cover.frame.left + (cover.ports[0].x / 100) * cover.frame.width >= 320 + 22 - 1e-9)
  })

  test('on a 16:9 window the whole width of the landscape picture is visible and ports keep their places', () => {
    const cover = mapCover({ ...base, stage: { width: 1920, height: 1080 }, picture: landscape, ports: [{ id: 'west', x: 4.9, y: 75.6 }] })
    assert.equal(cover.frame.width, 1920)
    assert.equal(cover.ports[0].moved, false)
  })

  test('no two targets of the real campaign overlap on any common window, and a port the cut does not touch stays', () => {
    const windows = [[320, 568], [360, 640], [360, 800], [390, 844], [412, 915], [844, 390], [1366, 768], [1920, 1080], [2560, 1080]]
    for (const [width, height] of windows) {
      const orientation = width > height ? 'landscape' : 'portrait'
      const ports = campaign.map((id) => {
        const { mapPos } = JSON.parse(readFileSync(`src/content/ports/${id}/port.json`, 'utf8')) as { mapPos: Record<string, { x: number; y: number }> }
        return { id, ...mapPos[orientation] }
      })
      const cover = mapCover({ ...base, stage: { width, height }, picture: orientation === 'landscape' ? landscape : portrait, ports })
      const centres = cover.ports.map((port) => ({ id: port.id, x: cover.frame.left + (port.x / 100) * cover.frame.width, y: cover.frame.top + (port.y / 100) * cover.frame.height }))
      for (const [index, a] of centres.entries()) {
        assert.ok(a.x >= cover.visible.left + 22 - 1e-6 && a.x <= cover.visible.left + cover.visible.width - 22 + 1e-6, `${a.id} x on ${width}x${height}`)
        assert.ok(a.y >= cover.visible.top + 22 - 1e-6 && a.y <= cover.visible.top + cover.visible.height - 22 + 1e-6, `${a.id} y on ${width}x${height}`)
        for (const b of centres.slice(index + 1)) {
          assert.ok(Math.abs(a.x - b.x) >= 44 - 1e-6 || Math.abs(a.y - b.y) >= 44 - 1e-6, `${a.id} and ${b.id} overlap on ${width}x${height}`)
        }
      }
    }
  })

  test('a port pushed onto a neighbour by the cut is moved along the edge, the neighbour stays', () => {
    const cover = mapCover({
      ...base,
      stage: { width: 390, height: 844 },
      picture: portrait,
      ports: [{ id: 'inside', x: 50, y: 50 }, { id: 'cut', x: 0, y: 50.5 }, { id: 'cutToo', x: 0, y: 50.6 }],
    })
    assert.equal(cover.ports[0].moved, false)
    const [, a, b] = cover.ports.map((port) => cover.frame.top + (port.y / 100) * cover.frame.height)
    assert.ok(Math.abs(a - b) >= 44 - 1e-6)
  })
})
