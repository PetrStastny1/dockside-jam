import assert from 'node:assert/strict'
import { afterEach, beforeEach, test } from 'node:test'
import { DIAGNOSTICS_LIMIT, createLocalAdapter, parseLocalMode, type LocalMode } from './local.ts'
import type { AdPlayback, KeyValueStore } from './types.ts'

const store: KeyValueStore = { read: () => null, write: () => undefined }
const originalDocument = globalThis.document
const overlays: { text: string; removed: boolean }[] = []

beforeEach(() => {
  overlays.length = 0
  globalThis.document = {
    createElement: () => {
      const overlay = {
        text: '',
        removed: false,
        style: {},
        setAttribute: () => undefined,
        remove() {
          overlay.removed = true
        },
        set textContent(value: string) {
          overlay.text = value
        },
      }
      overlays.push(overlay)
      return overlay
    },
    body: { append: () => undefined },
  } as unknown as Document
})
afterEach(() => {
  globalThis.document = originalDocument
})

async function localAdapter(mode: LocalMode, language: 'en' | 'cs' = 'en') {
  const adapter = createLocalAdapter({ store, mode, language, adDurationMs: 5 })
  await adapter.init()
  return adapter
}

const request = { requestId: 'r', sourceId: 'chest:1', placement: 'chest' as const }

test('the mode comes from ?ads=test and ?adResult', () => {
  assert.deepEqual(parseLocalMode(''), { kind: 'plain' })
  assert.deepEqual(parseLocalMode('?adResult=skipped'), { kind: 'plain' })
  assert.deepEqual(parseLocalMode('?ads=test'), { kind: 'test', rewarded: 'completed' })
  assert.deepEqual(parseLocalMode('?ads=test&adResult=duplicate'), { kind: 'test', rewarded: 'duplicate' })
  assert.deepEqual(parseLocalMode('?ads=test&adResult=nonsense'), { kind: 'test', rewarded: 'completed' })
})

test('plain mode: video unavailable, the interstitial is only recorded, nothing is shown', async () => {
  const adapter = await localAdapter({ kind: 'plain' })
  const playback: AdPlayback[] = []
  adapter.onAdPlayback((value) => playback.push(value))
  assert.equal(adapter.rewardedAvailable(), false)
  assert.equal((await adapter.rewardedBreak(request)).outcome, 'unavailable')
  await adapter.commercialBreak()
  assert.deepEqual(adapter.diagnostics.ads, [{ kind: 'midgame', result: 'recorded' }])
  assert.deepEqual(playback, [])
  assert.equal(overlays.length, 0)
})

for (const result of ['completed', 'skipped', 'error'] as const) {
  test(`test mode: the video ends as ${result}`, async () => {
    const adapter = await localAdapter({ kind: 'test', rewarded: result })
    assert.equal(adapter.rewardedAvailable(), true)
    assert.equal((await adapter.rewardedBreak(request)).outcome, result)
  })
}

test('test mode: a repeated completed signal rewards once and the overlay says Ad / Reklama', async () => {
  const adapter = await localAdapter({ kind: 'test', rewarded: 'duplicate' }, 'cs')
  const playback: AdPlayback[] = []
  adapter.onAdPlayback((value) => playback.push(value))
  assert.equal((await adapter.rewardedBreak(request)).outcome, 'completed')
  await new Promise((resolve) => setTimeout(resolve, 10))
  assert.deepEqual(adapter.diagnostics.ads.map((ad) => ad.result), ['completed', 'completed'])
  assert.deepEqual(playback, ['started', 'ended'])
  assert.equal(overlays[0].text, 'Reklama')
  assert.equal(overlays[0].removed, true)
  assert.equal((await adapter.rewardedBreak(request)).outcome, 'completed')
})

test('test mode: unavailable hides the video', async () => {
  const adapter = await localAdapter({ kind: 'test', rewarded: 'unavailable' })
  assert.equal(adapter.rewardedAvailable(), false)
  assert.equal((await adapter.rewardedBreak(request)).outcome, 'unavailable')
})

test('test mode: the interstitial is a 1 s overlay that locks and then releases', async () => {
  const adapter = await localAdapter({ kind: 'test', rewarded: 'completed' })
  const playback: AdPlayback[] = []
  adapter.onAdPlayback((value) => playback.push(value))
  await adapter.commercialBreak()
  assert.deepEqual(playback, ['started', 'ended'])
  assert.equal(overlays[0].removed, true)
})

test('track keeps the last 500 events', async () => {
  const adapter = await localAdapter({ kind: 'plain' })
  for (let level = 0; level < DIAGNOSTICS_LIMIT + 20; level += 1) adapter.track({ name: 'level_start', fields: { level } })
  assert.equal(adapter.diagnostics.events.length, DIAGNOSTICS_LIMIT)
  assert.equal(adapter.diagnostics.events[0].fields.level, 20)
})

test('gameplay calls reach the SDK log without duplicates', async () => {
  const adapter = await localAdapter({ kind: 'plain' })
  adapter.loadingFinished()
  adapter.gameplayStart()
  adapter.gameplayStart()
  adapter.gameplayStop()
  assert.deepEqual(adapter.diagnostics.sdkCalls, ['loadingFinished', 'gameplayStart', 'gameplayStop'])
})
