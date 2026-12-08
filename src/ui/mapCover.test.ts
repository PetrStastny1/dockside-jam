import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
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
})
