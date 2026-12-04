import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { validateLevel } from '../../content/validate.ts'
import { fixtures } from './fixtures.ts'
import { nearestCar } from './keyboard.ts'

describe('arrow keys in the grid', () => {
  const cars = [
    { id: 0, x: 1, y: 1 },
    { id: 1, x: 0, y: 1 },
    { id: 2, x: 2, y: 0 },
    { id: 3, x: 2, y: 2 },
    { id: 4, x: 3, y: 1 },
  ]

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
})

describe('screen fixtures', () => {
  test('every fixture is a valid level', () => {
    for (const [name, fixture] of Object.entries(fixtures)) {
      assert.deepEqual(validateLevel(fixture.level, name), [])
      assert.equal(fixture.vehicleTypes.length, fixture.level.cars.length)
    }
  })
})
