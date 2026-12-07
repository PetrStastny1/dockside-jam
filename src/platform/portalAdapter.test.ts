import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPortalAdapter, DEFAULT_AD_TIMEOUT_MS, type PortalSdk, type SdkAdHooks, type SdkAdOutcome, type SdkState } from './portalAdapter.ts'
import type { AdPlayback, KeyValueStore } from './types.ts'

const store: KeyValueStore = { read: () => null, write: () => undefined }
const open: SdkState = { adsBlocked: false, rewardedSupported: true, portalMuted: false }

function fakeSdk(state: SdkState | Promise<SdkState> = open) {
  const calls: string[] = []
  let hooks: SdkAdHooks | null = null
  let mutedListener: ((muted: boolean) => void) | null = null
  const sdk: PortalSdk = {
    init: () => Promise.resolve(state),
    loadingFinished: () => calls.push('loaded'),
    gameplayStart: () => calls.push('start'),
    gameplayStop: () => calls.push('stop'),
    requestAd: (kind, given) => {
      calls.push(kind)
      hooks = given
    },
    onPortalMutedChange: (listener) => {
      mutedListener = listener
    },
  }
  return {
    sdk,
    calls,
    hooks: () => {
      assert.ok(hooks, 'no ad requested')
      return hooks
    },
    mute: (muted: boolean) => mutedListener?.(muted),
  }
}

async function ready(state?: SdkState) {
  const fake = fakeSdk(state)
  const adapter = createPortalAdapter({ id: 'local', store, sdk: fake.sdk })
  await adapter.init()
  adapter.loadingFinished()
  fake.calls.length = 0
  return { adapter, ...fake }
}

const request = (requestId: string) => ({ requestId, sourceId: 'attempt:1', placement: 'booster' as const })

test('gameplay start and stop are merged and sent only on a change', async () => {
  const { adapter, calls } = await ready()
  adapter.gameplayStart()
  adapter.gameplayStart()
  adapter.gameplayStop()
  adapter.gameplayStop()
  assert.deepEqual(calls, ['start', 'stop'])
})

test('a level started before the SDK is ready reaches it after the loading end, in that order', async () => {
  const fake = fakeSdk()
  const adapter = createPortalAdapter({ id: 'poki', store, sdk: fake.sdk })
  adapter.gameplayStart()
  await adapter.init()
  adapter.gameplayStop()
  adapter.gameplayStart()
  assert.deepEqual(fake.calls, [])
  adapter.loadingFinished()
  adapter.loadingFinished()
  assert.deepEqual(fake.calls, ['loaded', 'start'])
  adapter.gameplayStop()
  assert.deepEqual(fake.calls, ['loaded', 'start', 'stop'])
})

test('the portal never gets a stop for a start it did not receive', async () => {
  const fake = fakeSdk()
  const adapter = createPortalAdapter({ id: 'poki', store, sdk: fake.sdk })
  adapter.gameplayStart()
  adapter.gameplayStop()
  await adapter.init()
  adapter.gameplayStart()
  adapter.loadingFinished()
  adapter.gameplayStop()
  adapter.gameplayStop()
  adapter.gameplayStart()
  void adapter.commercialBreak()
  fake.hooks().finished('skipped')
  adapter.gameplayStop()
  assert.deepEqual(fake.calls, ['loaded', 'start', 'stop', 'start', 'stop', 'midgame'])
})

test('nothing reaches the SDK while an ad runs, and gameplay is stopped by the request', async () => {
  const { adapter, calls, hooks } = await ready()
  adapter.gameplayStart()
  const pending = adapter.commercialBreak()
  assert.deepEqual(calls, ['start', 'stop', 'midgame'])
  adapter.gameplayStart()
  assert.deepEqual(calls, ['start', 'stop', 'midgame'])
  hooks().finished('completed')
  await pending
  assert.deepEqual(calls, ['start', 'stop', 'midgame', 'start'])
})

test('rewarded video resolves once; a duplicate or late completed signal is dropped', async () => {
  const { adapter, hooks } = await ready()
  const playback: AdPlayback[] = []
  adapter.onAdPlayback((value) => playback.push(value))
  const result = adapter.rewardedBreak(request('a'))
  hooks().started()
  hooks().finished('completed')
  hooks().finished('completed')
  hooks().started()
  assert.deepEqual(await result, { requestId: 'a', sourceId: 'attempt:1', outcome: 'completed' })
  assert.deepEqual(playback, ['started', 'ended'])
})

test('a request made while another is open is busy and does not ask the SDK', async () => {
  const { adapter, calls, hooks } = await ready()
  const first = adapter.rewardedBreak(request('a'))
  assert.equal((await adapter.rewardedBreak(request('b'))).outcome, 'busy')
  assert.equal(calls.filter((call) => call === 'rewarded').length, 1)
  hooks().finished('skipped')
  assert.equal((await first).outcome, 'skipped')
  const second = adapter.rewardedBreak(request('c'))
  hooks().finished('error')
  assert.equal((await second).outcome, 'error')
})

test('an interstitial during an open rewarded request is not started', async () => {
  const { adapter, calls, hooks } = await ready()
  const video = adapter.rewardedBreak(request('a'))
  await adapter.commercialBreak()
  assert.equal(calls.filter((call) => call === 'midgame').length, 0)
  hooks().finished('completed')
  await video
})

for (const outcome of ['completed', 'skipped', 'error', 'unavailable'] as SdkAdOutcome[]) {
  test(`the SDK outcome ${outcome} is passed on and ends the playback`, async () => {
    const { adapter, hooks } = await ready()
    const playback: AdPlayback[] = []
    adapter.onAdPlayback((value) => playback.push(value))
    const result = adapter.rewardedBreak(request('a'))
    hooks().started()
    hooks().finished(outcome)
    assert.equal((await result).outcome, outcome)
    assert.deepEqual(playback, ['started', 'ended'])
  })
}

test('an SDK that throws on the request ends it as error and frees the adapter', async () => {
  const fake = fakeSdk()
  fake.sdk.requestAd = () => {
    throw new Error('boom')
  }
  const adapter = createPortalAdapter({ id: 'local', store, sdk: fake.sdk })
  await adapter.init()
  assert.equal((await adapter.rewardedBreak(request('a'))).outcome, 'error')
  assert.equal((await adapter.rewardedBreak(request('b'))).outcome, 'error')
})

test('an ad without an end signal ends as error after the time limit, a late signal is dropped', async (t) => {
  const { adapter, calls, hooks } = await ready()
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const playback: AdPlayback[] = []
  adapter.onAdPlayback((value) => playback.push(value))
  adapter.gameplayStart()
  let settled = false
  const result = adapter.rewardedBreak(request('a')).finally(() => {
    settled = true
  })
  hooks().started()
  t.mock.timers.tick(DEFAULT_AD_TIMEOUT_MS - 1)
  await Promise.resolve()
  assert.equal(settled, false, 'a long ad is not cut off')
  adapter.gameplayStart()
  t.mock.timers.tick(1)
  assert.deepEqual(await result, { requestId: 'a', sourceId: 'attempt:1', outcome: 'error' })
  assert.deepEqual(playback, ['started', 'ended'])
  assert.deepEqual(calls, ['start', 'stop', 'rewarded', 'start'], 'the game goes on')

  hooks().finished('completed')
  hooks().started()
  assert.deepEqual(playback, ['started', 'ended'], 'the late signal changes nothing')
  const next = adapter.rewardedBreak(request('b'))
  assert.equal(calls.filter((call) => call === 'rewarded').length, 2, 'the adapter takes the next request')
  hooks().finished('completed')
  assert.equal((await next).outcome, 'completed')
})

test('blocked ads: no video, no interstitial, buttons hidden', async () => {
  const { adapter, calls } = await ready({ ...open, adsBlocked: true })
  assert.equal(adapter.adsBlocked(), true)
  assert.equal(adapter.rewardedAvailable(), false)
  assert.equal((await adapter.rewardedBreak(request('a'))).outcome, 'unavailable')
  await adapter.commercialBreak()
  assert.deepEqual(calls, [])
})

test('an SDK that rejects or never answers leaves a working game without ads and without SDK calls', async () => {
  const rejecting = fakeSdk()
  rejecting.sdk.init = () => Promise.reject(new Error('blocked'))
  const blocked = createPortalAdapter({ id: 'poki', store, sdk: rejecting.sdk })
  await blocked.init()
  blocked.loadingFinished()
  blocked.gameplayStart()
  assert.equal(blocked.adsBlocked(), true)
  assert.deepEqual(rejecting.calls, [])

  const silent = fakeSdk()
  silent.sdk.init = () => new Promise(() => undefined)
  const slow = createPortalAdapter({ id: 'poki', store, sdk: silent.sdk, initTimeoutMs: 5 })
  await slow.init()
  assert.equal(slow.rewardedAvailable(), false)
})

test('before init the video is not available', () => {
  const adapter = createPortalAdapter({ id: 'local', store, sdk: fakeSdk().sdk })
  assert.equal(adapter.rewardedAvailable(), false)
})

test('portal mute is reported only when it changes and the listener can be removed', async () => {
  const { adapter, mute } = await ready()
  const seen: boolean[] = []
  const stop = adapter.onPortalMutedChange((muted) => seen.push(muted))
  mute(false)
  mute(true)
  mute(true)
  assert.equal(adapter.portalMuted(), true)
  stop()
  mute(false)
  assert.deepEqual(seen, [true])
})

test('purchase is unavailable', async () => {
  const { adapter } = await ready()
  assert.deepEqual(await adapter.purchase('no-ads'), { outcome: 'unavailable', offerId: 'no-ads' })
})
