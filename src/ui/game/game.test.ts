import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { validateLevel } from '../../content/validate.ts'
import { fixtures } from './fixtures.ts'
import { nearestCar } from './keyboard.ts'

describe('arrow keys in the grid', () => {
  const cars = [
    { id: 0, cells: [[1, 1]] },
    { id: 1, cells: [[0, 1]] },
    { id: 2, cells: [[2, 0]] },
    { id: 3, cells: [[2, 2]] },
    { id: 4, cells: [[3, 1]] },
  ] as const

  test('moves to the nearest car in the pressed direction', () => {
    assert.equal(nearestCar(cars, cars[0], 'W')?.id, 1)
    assert.equal(nearestCar(cars, cars[0], 'N')?.id, 2)
    assert.equal(nearestCar(cars, cars[0], 'S')?.id, 3)
  })

  test('a tie in distance goes to the lower ID', () => {
    assert.equal(nearestCar(cars, cars[0], 'E')?.id, 2)
  })

  test('nothing in that direction keeps the focus', () => {
    assert.equal(nearestCar(cars, cars[1], 'W'), null)
  })

  test('both cells of a van count, from it and towards it', () => {
    // Van 0 stands on [1, 1] and [1, 2]; car 1 beside its tail, car 2 above it, car 3 below the tail and right.
    const vans = [
      { id: 0, cells: [[1, 1], [1, 2]] },
      { id: 1, cells: [[0, 2]] },
      { id: 2, cells: [[1, 0]] },
      { id: 3, cells: [[2, 3]] },
      { id: 4, cells: [[3, 0], [3, 1]] },
    ] as const
    assert.equal(nearestCar(vans, vans[0], 'W')?.id, 1)
    assert.equal(nearestCar(vans, vans[0], 'N')?.id, 2)
    assert.equal(nearestCar(vans, vans[0], 'S')?.id, 3)
    // From car 3 up, the tail of van 0 at [1, 2] is nearer than its head; van 4 lies further.
    assert.equal(nearestCar(vans, vans[3], 'N')?.id, 0)
    // From car 2 right, van 4 is reached through its head at [3, 0].
    assert.equal(nearestCar(vans, vans[2], 'E')?.id, 4)
    // A car beside the van counts only beyond its front: from van 0 down, car 1 beside its tail is not below it.
    assert.notEqual(nearestCar(vans, vans[0], 'S')?.id, 1)
  })
})

describe('screen fixtures', () => {
  test('every fixture is a valid level', () => {
    for (const [name, fixture] of Object.entries(fixtures)) {
      assert.deepEqual(validateLevel(fixture.level, name), [])
      assert.equal(fixture.vehicleTypes.length, fixture.level.cars.length)
    }
  })
})
