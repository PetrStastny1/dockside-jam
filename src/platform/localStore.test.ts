import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createLocalStore } from './localStore.ts'

const memoryStorage = () => {
  const items = new Map<string, string>()
  return { getItem: (key: string) => items.get(key) ?? null, setItem: (key: string, value: string) => void items.set(key, value) }
}

test('a written value is read back, a missing key reads null', () => {
  const storage = memoryStorage()
  const store = createLocalStore(() => storage)
  assert.equal(store.read('dockside-jam.profile.v1'), null)
  store.write('dockside-jam.profile.v1', '{"version":1}')
  assert.equal(store.read('dockside-jam.profile.v1'), '{"version":1}')
})

test('a failing storage throws to the caller', () => {
  const store = createLocalStore(() => ({
    getItem: () => {
      throw new Error('SecurityError')
    },
    setItem: () => {
      throw new Error('QuotaExceededError')
    },
  }))
  assert.throws(() => store.read('key'), /SecurityError/)
  assert.throws(() => store.write('key', 'value'), /QuotaExceededError/)
})

test('storage that cannot even be reached is touched only by read and write', () => {
  const store = createLocalStore(() => {
    throw new Error('SecurityError: access denied')
  })
  assert.throws(() => store.read('key'), /SecurityError/)
  assert.throws(() => store.write('key', 'value'), /SecurityError/)
})
