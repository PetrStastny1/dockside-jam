import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { appClock, requestedNow } from './clock.ts'

const systemNow = () => Date.UTC(2026, 11, 4, 9, 30)

describe('meta clock', () => {
  test('?now= sets the time in development and test builds', () => {
    const clock = appClock({ search: '?now=2026-12-07T23:59:00Z', allowOverride: true, systemNow })
    assert.equal(clock.now(), Date.UTC(2026, 11, 7, 23, 59))
    assert.equal(requestedNow({ search: '?ads=test&now=2027-01-01', allowOverride: true }), Date.UTC(2027, 0, 1))
  })

  test('production builds ignore ?now= and use the system time', () => {
    const clock = appClock({ search: '?now=2030-01-01T00:00:00Z', allowOverride: false, systemNow })
    assert.equal(clock.now(), systemNow())
  })

  test('a missing or invalid date falls back to the system time', () => {
    assert.equal(requestedNow({ search: '', allowOverride: true }), null)
    assert.equal(requestedNow({ search: '?now=yesterday', allowOverride: true }), null)
    assert.equal(appClock({ search: '?now=', allowOverride: true, systemNow }).now(), systemNow())
  })
})
