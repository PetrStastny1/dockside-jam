import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { shellScaleFor } from './shellScale.ts'

describe('shell scale', () => {
  test('phones and small windows keep the design size', () => {
    for (const [width, height] of [[320, 568], [390, 844], [844, 390], [568, 320], [1024, 400]]) {
      assert.equal(shellScaleFor(width, height), 1, `${width}x${height}`)
    }
  })

  test('large windows grow with the smaller side up to the cap', () => {
    assert.equal(shellScaleFor(1920, 1080), 1.8)
    assert.equal(shellScaleFor(2560, 1440), 2.4)
    assert.equal(shellScaleFor(3840, 2160), 2.5)
    assert.ok(shellScaleFor(1366, 768) > 1 && shellScaleFor(1366, 768) < 1.5)
  })

  test('a tall narrow window is limited by its width', () => {
    assert.equal(shellScaleFor(900, 2000), 1)
  })
})
