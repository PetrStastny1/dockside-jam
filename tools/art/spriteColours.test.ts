// The vehicle sprites hold the colour of their file name (BRIEF §9 order R, B, Y, G, O, V, P, T, W, K): the body of each
// sprite is nearest to its own colour among the CAR sprites. Measured in Chromium (spriteColours.ts); without an
// installed Chromium the test is skipped with that reason, the e2e job installs it.

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { chromium } from '@playwright/test'
import { measureVehicleSprites, mislabelledSprites } from './spriteColours.ts'

const chromiumInstalled = await chromium
  .launch()
  .then((browser) => browser.close().then(() => true))
  .catch(() => false)

test('every vehicle sprite is painted in the colour of its file name', { skip: chromiumInstalled ? false : 'Chromium is not installed' }, async () => {
  assert.deepEqual(mislabelledSprites(await measureVehicleSprites()), [])
})
