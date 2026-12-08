// The vehicle sprites hold the colour of their file name (BRIEF §9 order R, B, Y, G, O, V, P, T, W, K): the body of each
// sprite is nearest to its own colour among the CAR sprites. In the e2e suite because it measures in Chromium.

import { expect, test } from '@playwright/test'
import { measureVehicleSprites, mislabelledSprites } from '../tools/art/spriteColours.ts'

test('every vehicle sprite is painted in the colour of its file name', async () => {
  expect(mislabelledSprites(await measureVehicleSprites())).toEqual([])
})
