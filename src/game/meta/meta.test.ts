// Meta layer over the real campaign content with a set clock (BRIEF §7, §12, §15 points 5 and 6).

import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { diskContent, diskContentModules } from '../../../tools/economy/diskContent.ts'
import { levelKey, tierAt } from '../../content/load.ts'
import { BOOSTER_IDS, DAILY_TASK_IDS, OFFER_IDS, WEEKLY_CHALLENGE_IDS, type Content, type Tier } from '../../content/types.ts'
import { createTranslator } from '../../i18n/index.ts'
import type { KeyValueStore } from '../../platform/types.ts'
import { abandonAttempt, finishAttempt, markAttemptPlayed, startAttempt, streakGifts, useBooster } from './attempt.ts'
import { collectChest } from './chests.ts'
import {
  buyGoldSkin,
  buyPortSkin,
  equipSkin,
  fleetView,
  setVehicleEnabled,
  vehicleTypeFor,
} from './collections.ts'
import { applyGrant, grantOf } from './grant.ts'
import { claimLogin, loginOffer } from './login.ts'
import { applyOffer, interstitialRequested, shopOffers, shouldRequestInterstitial } from './offers.ts'
import { newProfile, readProfile } from './profile.ts'
import {
  coinsAtPort,
  highestUnlockedPort,
  isLevelUnlocked,
  isPortUnlocked,
  portStars,
  totalStars,
} from './progress.ts'
import { openMetaSession, settableClock } from './session.ts'
import { dailyTaskOf, dailyTasksView, dayNumber, isoWeek, isoWeekId, utcDate, weeklyChallengeOf, weeklyView, xorshift32 } from './tasks.ts'
import { INTRO_IDS, PROFILE_KEY, type AttemptResult, type Profile, type Stars, type WinSummary } from './types.ts'
import { buyUpgrade, upgradeView } from './upgrades.ts'

const content = diskContent()
const DAY = 86_400_000
/** Thursday 3 December 2026, 10:00 UTC, ISO week 2026-W49. */
const T0 = Date.UTC(2026, 11, 3, 10)
const portIds = content.ports.map(({ port }) => port.id)
const [ROVINJ, VENICE] = portIds
const LAST_PORT = portIds[portIds.length - 1]
const LEVELS = content.levelsPerPort

function result(portId: string, levelNumber: number, stars: Stars = 3, extra: Partial<AttemptResult> = {}): AttemptResult {
  return {
    portId,
    levelNumber,
    won: true,
    boostersUsed: stars === 1 ? 1 : 0,
    giftsUsed: 0,
    queuePeak: stars === 3 ? 2 : 3,
    targetOccupancy: 2,
    cars: 10,
    ferries: 4,
    ...extra,
  }
}

function win(profile: Profile, portId: string, levelNumber: number, stars: Stars = 3, now = T0, extra: Partial<AttemptResult> = {}): WinSummary {
  startAttempt(profile, content, portId, levelNumber)
  const summary = finishAttempt(profile, content, result(portId, levelNumber, stars, extra), now)
  assert.ok(summary && summary !== 'rejected', 'a won attempt returns a summary')
  return summary
}

function lose(profile: Profile, portId: string, levelNumber: number, extra: Partial<AttemptResult> = {}, now = T0) {
  startAttempt(profile, content, portId, levelNumber)
  return finishAttempt(profile, content, result(portId, levelNumber, 1, { won: false, ...extra }), now)
}

/** Setup shortcut: the first `ports` ports finished with `stars` everywhere, without rewards. */
function finishedProfile(ports: number, stars: Stars = 2): Profile {
  const profile = newProfile(content)
  for (const portId of portIds.slice(0, ports)) {
    for (let n = 1; n <= LEVELS; n++) profile.levels[levelKey(portId, n)] = { stars }
  }
  return profile
}

const levelOfTier = (portId: string, tier: Tier): number => {
  const { port } = content.ports.find((entry) => entry.port.id === portId)!
  return Array.from({ length: LEVELS }, (_, i) => i + 1).find((n) => tierAt(content.bands, port, n) === tier)!
}

function memoryStore(): KeyValueStore & { data: Map<string, string>; failWrites: boolean } {
  const data = new Map<string, string>()
  return {
    data,
    failWrites: false,
    read: (key) => data.get(key) ?? null,
    write(key, value) {
      if (this.failWrites) throw new Error('QuotaExceededError')
      data.set(key, value)
    },
  }
}

describe('new profile and grants', () => {
  test('a new profile has 0 coins, 2 Undo, 1 Shuffle, 0 +1 space, the default skin and default vehicles', () => {
    const profile = newProfile(content)
    assert.equal(profile.version, 1)
    assert.equal(profile.coins, 0)
    assert.deepEqual(profile.boosters, { undo: 2, shuffle: 1, space: 0 })
    assert.deepEqual(profile.skins, ['default'])
    assert.deepEqual(profile.equippedSkin, { skin: 'default', gold: false })
    assert.deepEqual(profile.vehicles, [
      { id: 'car', enabled: true },
      { id: 'van', enabled: true },
    ])
  })

  test('applyGrant adds everything once per sourceId', () => {
    const profile = newProfile(content)
    const grant = grantOf({ coins: 50, boosters: { undo: 1, shuffle: 0, space: 2 }, skins: ['captain'], entitlements: ['noAds'] })
    assert.equal(applyGrant(profile, grant, 'chest:stars:1'), true)
    const after = structuredClone(profile)
    assert.equal(applyGrant(profile, grant, 'chest:stars:1'), false)
    assert.deepEqual(profile, after)
    assert.equal(profile.coins, 50)
    assert.deepEqual(profile.boosters, { undo: 3, shuffle: 1, space: 2 })
    assert.deepEqual(profile.skins, ['default', 'captain'])
    assert.deepEqual(profile.entitlements, ['noAds'])
    assert.deepEqual(profile.claimed, ['chest:stars:1'])
  })

  test('F follows the port index and amounts round to 5 coins', () => {
    assert.equal(coinsAtPort(content.economy, 20, 1), 20)
    assert.equal(coinsAtPort(content.economy, 25, 2), 25) // 27.0
    assert.equal(coinsAtPort(content.economy, 100, 2), 110) // 108
    assert.equal(coinsAtPort(content.economy, 40, 15), 85) // 84.8
    assert.equal(coinsAtPort(content.economy, 600, 15), 1270) // 1272
    assert.equal(coinsAtPort(content.economy, 5, 7), 5) // 7.4
  })
})

describe('level rewards and unlocking', () => {
  test('first win pays the tier amount × F of the level port plus 5F for each star above the first', () => {
    const rovinj = newProfile(content)
    assert.equal(win(rovinj, ROVINJ, 1, 1).coins, 20)
    assert.equal(win(rovinj, ROVINJ, 2, 3).coins, 30)

    const profile = finishedProfile(portIds.length - 1)
    const hard = levelOfTier(LAST_PORT, 'hard')
    for (let n = 1; n < hard; n++) profile.levels[levelKey(LAST_PORT, n)] = { stars: 1 }
    const summary = win(profile, LAST_PORT, hard, 2)
    assert.equal(summary.coins, coinsAtPort(content.economy, 40, portIds.length) + coinsAtPort(content.economy, 5, portIds.length))
    assert.equal(profile.coins, summary.coins)
  })

  test('the final pays its own amount', () => {
    const profile = finishedProfile(1)
    const final = levelOfTier(VENICE, 'final')
    for (let n = 1; n < final; n++) profile.levels[levelKey(VENICE, n)] = { stars: 1 }
    assert.equal(win(profile, VENICE, final, 1).coins, 65) // 60 × 1.08 = 64.8
  })

  test('a replay pays only for new stars, the same rating pays 0', () => {
    const profile = newProfile(content)
    assert.equal(win(profile, ROVINJ, 1, 1).coins, 20)
    assert.equal(win(profile, ROVINJ, 1, 1).coins, 0)
    assert.equal(win(profile, ROVINJ, 1, 2).coins, 5)
    assert.equal(win(profile, ROVINJ, 1, 2).coins, 0)
    assert.equal(win(profile, ROVINJ, 1, 1).coins, 0)
    assert.equal(win(profile, ROVINJ, 1, 3).coins, 5)
    assert.equal(profile.levels[levelKey(ROVINJ, 1)].stars, 3)
    assert.equal(profile.coins, 30)

    const jump = newProfile(content)
    win(jump, ROVINJ, 1, 1)
    assert.equal(win(jump, ROVINJ, 1, 3).coins, 10)
  })

  test('stars: a booster gives 1, gifts never lower stars, a peak above the target gives 2', () => {
    const profile = newProfile(content)
    assert.equal(win(profile, ROVINJ, 1, 3, T0, { boostersUsed: 1, queuePeak: 1 }).stars, 1)
    assert.equal(win(profile, ROVINJ, 2, 3, T0, { giftsUsed: 3 }).stars, 3)
    assert.equal(win(profile, ROVINJ, 3, 3, T0, { queuePeak: 3, targetOccupancy: 2 }).stars, 2)
  })

  test('levels unlock linearly and a locked level cannot be started or won', () => {
    const profile = newProfile(content)
    assert.equal(isLevelUnlocked(profile, content, ROVINJ, 1), true)
    assert.equal(isLevelUnlocked(profile, content, ROVINJ, 2), false)
    assert.throws(() => win(profile, ROVINJ, 2), RangeError)
    assert.throws(() => startAttempt(profile, content, ROVINJ, 2), RangeError)
    assert.throws(() => win(profile, VENICE, 1), RangeError)
    win(profile, ROVINJ, 1)
    assert.equal(isLevelUnlocked(profile, content, ROVINJ, 2), true)
    assert.equal(isLevelUnlocked(profile, content, ROVINJ, LEVELS + 1), false)
  })

  test('winning the last level of a port unlocks the next port in the same change', () => {
    const profile = newProfile(content)
    for (let n = 1; n < LEVELS; n++) win(profile, ROVINJ, n)
    assert.equal(isPortUnlocked(profile, content, VENICE), false)
    const summary = win(profile, ROVINJ, LEVELS)
    assert.equal(summary.portUnlocked, VENICE)
    assert.equal(summary.stamp, true)
    assert.equal(isLevelUnlocked(profile, content, VENICE, 1), true)
    assert.equal(win(profile, ROVINJ, LEVELS).portUnlocked, null)
  })

  test('a port appended to the campaign is unlocked for a player who finished every port, with all rewards kept', () => {
    const profile = finishedProfile(portIds.length, 3)
    profile.coins = 1234
    profile.claimed.push('level:rovinj:1')
    const modules = diskContentModules()
    const extra = structuredClone(modules.ports['./ports/rovinj/port.json']) as { id: string; ferrySkin: { id: string } }
    extra.id = 'testport'
    extra.ferrySkin.id = 'testport-ferry'
    modules.ports['./ports/testport/port.json'] = extra
    modules.campaign = [...portIds, 'testport']
    const longer: Content = diskContent(modules)

    const saved = JSON.stringify(profile)
    const { profile: reloaded, problem } = readProfile(saved, longer)
    assert.equal(problem, null)
    assert.equal(isPortUnlocked(reloaded, longer, 'testport'), true)
    assert.equal(highestUnlockedPort(reloaded, longer).port.id, 'testport')
    assert.deepEqual(reloaded, profile)
    startAttempt(reloaded, longer, 'testport', 1)
    const summary = finishAttempt(reloaded, longer, result('testport', 1), T0)
    assert.equal(summary !== 'rejected' && summary?.coins, coinsAtPort(longer.economy, 20, portIds.length + 1) + coinsAtPort(longer.economy, 10, portIds.length + 1))
  })
})

describe('streak and gifts', () => {
  test('gifts by streak: 1 → 1 Undo, 2 → 2 Undo, 3 and more → 2 Undo and 1 Shuffle', () => {
    assert.deepEqual(streakGifts(content, 0), { undo: 0, shuffle: 0, space: 0 })
    assert.deepEqual(streakGifts(content, 1), { undo: 1, shuffle: 0, space: 0 })
    assert.deepEqual(streakGifts(content, 2), { undo: 2, shuffle: 0, space: 0 })
    assert.deepEqual(streakGifts(content, 3), { undo: 2, shuffle: 1, space: 0 })
    assert.deepEqual(streakGifts(content, 9), { undo: 2, shuffle: 1, space: 0 })
  })

  test('wins raise the streak, a loss closed by a choice resets it', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    assert.equal(win(profile, ROVINJ, 2).streak, 2)
    startAttempt(profile, content, ROVINJ, 3)
    markAttemptPlayed(profile)
    assert.equal(lose(profile, ROVINJ, 3), null)
    assert.equal(profile.streak, 0)
    assert.equal(profile.attempt, null)
  })

  test('restarting or leaving a played attempt resets the streak, an unplayed one keeps it', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    win(profile, ROVINJ, 2)
    startAttempt(profile, content, ROVINJ, 3)
    abandonAttempt(profile)
    assert.equal(profile.streak, 2)

    startAttempt(profile, content, ROVINJ, 3)
    markAttemptPlayed(profile)
    startAttempt(profile, content, ROVINJ, 3) // restart
    assert.equal(profile.streak, 0)
    assert.deepEqual(profile.attempt?.gifts, { undo: 0, shuffle: 0, space: 0 })
  })

  test('continuing a lost attempt by video keeps the streak when it is won', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    startAttempt(profile, content, ROVINJ, 2)
    markAttemptPlayed(profile)
    // The loss window offers the video; the attempt goes on with +1 space and no result is reported until the win.
    const summary = finishAttempt(profile, content, result(ROVINJ, 2, 1, { boostersUsed: 1 }), T0)
    assert.ok(summary && summary !== 'rejected')
    assert.equal(summary.streak, 2)
  })

  test('a page closed mid-attempt counts as leaving at the next start', () => {
    const store = memoryStore()
    const first = openMetaSession({ content, store, clock: settableClock(T0) })
    first.startAttempt(ROVINJ, 1)
    first.finishAttempt(result(ROVINJ, 1))
    first.startAttempt(ROVINJ, 2)
    first.markAttemptPlayed()
    assert.equal(first.profile.streak, 1)

    const second = openMetaSession({ content, store, clock: settableClock(T0) })
    assert.equal(second.profile.streak, 0)
    assert.equal(second.profile.attempt, null)
    assert.equal(JSON.parse(store.data.get(PROFILE_KEY)!).streak, 0)
  })

  test('gifts are used before the inventory and expire with the attempt', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    win(profile, ROVINJ, 2)
    win(profile, ROVINJ, 3)
    assert.deepEqual(startAttempt(profile, content, ROVINJ, 4), { undo: 2, shuffle: 1, space: 0 })
    assert.equal(useBooster(profile, content, 'shuffle', false), 'gift')
    assert.equal(useBooster(profile, content, 'shuffle', false), 'stock')
    assert.equal(profile.boosters.shuffle, 0)
    startAttempt(profile, content, ROVINJ, 4) // restart without an exit keeps the streak, gifts are fresh
    assert.deepEqual(profile.attempt?.gifts, { undo: 2, shuffle: 1, space: 0 })
    abandonAttempt(profile)
    assert.equal(profile.attempt, null)
  })
})

describe('boosters', () => {
  test('stock first, then coins at the economy price in the same change, never below 0', () => {
    const profile = newProfile(content)
    assert.equal(useBooster(profile, content, 'space', true), 'unaffordable')
    profile.coins = 70
    assert.equal(useBooster(profile, content, 'space', false), 'unaffordable')
    assert.equal(useBooster(profile, content, 'space', true), 'coins')
    assert.equal(profile.coins, 10)
    assert.equal(useBooster(profile, content, 'undo', true), 'stock')
    assert.equal(useBooster(profile, content, 'undo', true), 'stock')
    assert.equal(useBooster(profile, content, 'undo', true), 'unaffordable')
    assert.equal(profile.coins, 10)
    assert.deepEqual(profile.boosters, { undo: 0, shuffle: 1, space: 0 })
  })

  test('the session saves the payment and the use as one transaction', () => {
    const store = memoryStore()
    const session = openMetaSession({ content, store, clock: settableClock(T0) })
    session.startAttempt(ROVINJ, 1)
    const { result: use, saved } = session.useBooster('undo', true)
    assert.equal(use, 'stock')
    assert.equal(saved, true)
    assert.equal(JSON.parse(store.data.get(PROFILE_KEY)!).boosters.undo, 1)
  })
})

describe('chests', () => {
  test('a star chest is created once per 25 stars, every 4th adds +1 space, F of the furthest port', () => {
    const profile = newProfile(content)
    const created: string[] = []
    for (let n = 1; n <= 9; n++) created.push(...win(profile, ROVINJ, n).chests.map((chest) => chest.sourceId))
    assert.deepEqual(created, ['chest:stars:1'])
    assert.equal(win(profile, ROVINJ, 9).chests.length, 0)
    assert.deepEqual(profile.chests[0].grant, grantOf({ coins: 50, boosters: { undo: 1, shuffle: 0, space: 0 } }))

    // Every level but the last one of the campaign won with 1 star, then enough of them raised to 2 stars that the
    // total is one short of a bonus chest (every 4th); the last level won with 3 stars crosses it and no other chest.
    const { every, bonusEvery } = content.economy.chests.stars
    const far = finishedProfile(portIds.length - 1, 1)
    for (let n = 1; n < LEVELS; n++) far.levels[levelKey(LAST_PORT, n)] = { stars: 1 }
    const levelsBefore = portIds.length * LEVELS - 1
    const raised = every * bonusEvery - 1 - (levelsBefore % (every * bonusEvery))
    for (const key of Object.keys(far.levels).slice(0, raised)) far.levels[key] = { stars: 2 }
    const chestNumber = (levelsBefore + raised + 1) / every
    assert.equal(chestNumber % bonusEvery, 0)
    const starChests = win(far, LAST_PORT, LEVELS).chests.filter((candidate) => candidate.kind === 'stars')
    assert.deepEqual(
      starChests.map((chest) => chest.sourceId),
      [`chest:stars:${chestNumber}`],
    )
    assert.deepEqual(starChests[0].grant, grantOf({ coins: coinsAtPort(content.economy, 50, portIds.length), boosters: { undo: 1, shuffle: 0, space: 1 } }))
  })

  test('port chests on the first win of levels 10 and 20 only, the last with +1 space', () => {
    const profile = newProfile(content)
    for (let n = 1; n <= 9; n++) win(profile, ROVINJ, n)
    const tenth = win(profile, ROVINJ, 10).chests.find((chest) => chest.kind === 'port')
    assert.deepEqual(tenth, { sourceId: 'chest:port:rovinj:10', kind: 'port', grant: grantOf({ coins: 100, boosters: { undo: 0, shuffle: 1, space: 0 } }) })
    assert.equal(win(profile, ROVINJ, 10, 1).chests.length, 0)
    for (let n = 11; n < LEVELS; n++) win(profile, ROVINJ, n)
    const last = win(profile, ROVINJ, LEVELS).chests.find((chest) => chest.kind === 'port')
    assert.deepEqual(last?.grant.boosters, { undo: 0, shuffle: 1, space: 1 })
    assert.equal(last?.grant.coins, 100) // F of Rovinj: Venice opens with this win
  })

  test('collecting applies the content once; doubling only once; the cross collects without doubling', () => {
    const profile = newProfile(content)
    for (let n = 1; n <= 10; n++) win(profile, ROVINJ, n)
    const coins = profile.coins
    const [stars, port] = profile.chests
    assert.equal(collectChest(profile, stars.sourceId, true)?.sourceId, stars.sourceId)
    assert.equal(profile.coins, coins + 100)
    assert.equal(profile.boosters.undo, 2 + 2)
    assert.equal(collectChest(profile, stars.sourceId, true), null)
    assert.equal(profile.coins, coins + 100)
    collectChest(profile, port.sourceId, false)
    assert.equal(profile.coins, coins + 200)
    assert.deepEqual(profile.chests, [])
    assert.ok(profile.claimed.includes(port.sourceId))
  })

  test('a collected chest is never created again', () => {
    const profile = newProfile(content)
    for (let n = 1; n <= 10; n++) win(profile, ROVINJ, n)
    for (const chest of profile.chests) collectChest(profile, chest.sourceId, false)
    // Even if the level record were lost, the claimed sourceId keeps the chest from coming back.
    delete profile.levels[levelKey(ROVINJ, 10)]
    win(profile, ROVINJ, 10)
    assert.deepEqual(profile.chests, [])
  })
})

describe('login reward', () => {
  const unlocked = () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    return profile
  }

  test('locked until the first win of level 1', () => {
    assert.equal(loginOffer(newProfile(content), content, T0), null)
    assert.equal(loginOffer(unlocked(), content, T0)?.day, 1)
  })

  test('one claim per UTC day, missed days do not reset, the clock turned back gives nothing', () => {
    const profile = unlocked()
    const coins = profile.coins
    assert.equal(claimLogin(profile, content, T0, false)?.sourceId, 'login:2026-12-03')
    assert.equal(profile.coins, coins + 30)
    assert.equal(claimLogin(profile, content, T0 + 13 * 3_600_000, false), null) // 23:00 the same day
    assert.equal(claimLogin(profile, content, T0 - DAY, false), null)
    const day2 = claimLogin(profile, content, T0 + 14 * 3_600_000, false) // 00:00 next day
    assert.equal(day2?.day, 2)
    assert.equal(profile.boosters.undo, 2 + 2)
    assert.equal(claimLogin(profile, content, T0 + 10 * DAY, false)?.day, 3)
    assert.equal(claimLogin(profile, content, T0 + 5 * DAY, false), null)
    assert.equal(profile.login.claims, 3)
  })

  test('day 7 gives the Captain skin only in the first cycle; doubling never doubles the skin', () => {
    const profile = unlocked()
    for (let day = 0; day < 6; day++) claimLogin(profile, content, T0 + day * DAY, false)
    const coins = profile.coins
    const seventh = claimLogin(profile, content, T0 + 6 * DAY, true)
    assert.equal(seventh?.day, 7)
    assert.deepEqual(seventh?.doubledGrant, grantOf({ coins: 300, boosters: { undo: 0, shuffle: 2, space: 0 }, skins: ['captain'] }))
    assert.equal(profile.coins, coins + 300)
    assert.deepEqual(profile.skins, ['default', 'captain'])
    assert.equal(loginOffer(profile, content, T0 + 7 * DAY)?.day, 1)
    for (let day = 7; day < 13; day++) claimLogin(profile, content, T0 + day * DAY, false)
    assert.deepEqual(loginOffer(profile, content, T0 + 13 * DAY)?.grant.skins, [])
  })

  test('coins use F of the furthest unlocked port', () => {
    const profile = finishedProfile(portIds.length - 1)
    assert.equal(loginOffer(profile, content, T0)?.grant.coins, coinsAtPort(content.economy, 30, portIds.length))
  })
})

describe('daily tasks', () => {
  const day0 = dayNumber(T0)
  const dayWith = (slot: number, task: string) => {
    for (let day = day0; ; day++) if (dailyTaskOf(content, day, slot).id === task) return day * DAY + 10 * 3_600_000
  }
  /** Rovinj 1–3 won the day before, so tasks are unlocked and nothing of `now` is counted yet. */
  const unlocked = () => {
    const profile = newProfile(content)
    for (let n = 1; n <= 3; n++) win(profile, ROVINJ, n, 3, T0 - 400 * DAY)
    profile.claimed = profile.claimed.filter((id) => !id.startsWith('task:'))
    profile.dailyTasks = newProfile(content).dailyTasks
    return profile
  }

  test('xorshift32 and the pick are deterministic by date', () => {
    assert.equal(xorshift32(1), 270369)
    assert.equal(xorshift32(0), 270369)
    const { seed, dayMultiplier, slots } = content.economy.dailyTasks
    for (let slot = 0; slot < slots.length; slot++) {
      const expected = slots[slot].tasks[xorshift32(seed + day0 * dayMultiplier + slot) % slots[slot].tasks.length]
      assert.deepEqual(dailyTaskOf(content, day0, slot), expected)
    }
    const view = dailyTasksView(unlocked(), content, T0)
    assert.deepEqual(view, dailyTasksView(unlocked(), content, T0 + 3_600_000))
    assert.equal(view?.length, 3)
  })

  test('locked until the first win of level 3, which itself does not count', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    win(profile, ROVINJ, 2)
    assert.equal(dailyTasksView(profile, content, T0), null)
    win(profile, ROVINJ, 3)
    assert.deepEqual(dailyTasksView(profile, content, T0)?.map((task) => task.progress), [0, 0, 0])
  })

  test('"win 5 levels" pays once per slot and day, replays count', () => {
    const now = dayWith(2, 'winLevels')
    const profile = unlocked()
    for (let i = 0; i < 4; i++) assert.deepEqual(win(profile, ROVINJ, 1, 1, now).tasksCompleted.filter((t) => t.slot === 'C'), [])
    const coins = profile.coins
    const done = win(profile, ROVINJ, 1, 1, now).tasksCompleted.find((t) => t.slot === 'C')
    assert.deepEqual(done, { slot: 'C', task: 'winLevels', coins: 60 })
    assert.ok(profile.claimed.includes(`task:${utcDate(dayNumber(now))}:C`))
    assert.ok(profile.coins >= coins + 60)
    assert.equal(win(profile, ROVINJ, 1, 1, now).tasksCompleted.some((t) => t.slot === 'C'), false)
  })

  test('"3 different levels" ignores a repeated level', () => {
    const now = dayWith(0, 'winDistinctLevels')
    const profile = unlocked()
    win(profile, ROVINJ, 1, 1, now)
    win(profile, ROVINJ, 1, 1, now)
    win(profile, ROVINJ, 2, 1, now)
    assert.equal(dailyTasksView(profile, content, now)?.[0].progress, 2)
    assert.equal(win(profile, ROVINJ, 3, 1, now).tasksCompleted[0]?.task, 'winDistinctLevels')
  })

  test('"2 in a row" needs two wins without a break', () => {
    const now = dayWith(1, 'winInARow')
    const profile = unlocked()
    win(profile, ROVINJ, 1, 1, now)
    lose(profile, ROVINJ, 2)
    assert.equal(win(profile, ROVINJ, 2, 1, now).tasksCompleted.some((t) => t.task === 'winInARow'), false)
    assert.equal(win(profile, ROVINJ, 3, 1, now).tasksCompleted.some((t) => t.task === 'winInARow'), true)
  })

  test('"without a booster" accepts gifts, cars and ferries count only on a win', () => {
    const now = dayWith(1, 'winWithoutBooster')
    const profile = unlocked()
    assert.equal(win(profile, ROVINJ, 1, 1, now).tasksCompleted.some((t) => t.slot === 'B'), false)
    assert.equal(win(profile, ROVINJ, 1, 2, now, { giftsUsed: 2 }).tasksCompleted.some((t) => t.slot === 'B'), true)

    const ferries = dayWith(0, 'sendFerries')
    const sender = unlocked()
    lose(sender, ROVINJ, 1, { ferries: 40 }, ferries)
    assert.equal(dailyTasksView(sender, content, ferries)?.[0].progress, 0)
    win(sender, ROVINJ, 1, 1, ferries, { ferries: 5 })
    assert.equal(dailyTasksView(sender, content, ferries)?.[0].progress, 5)
  })

  test('midnight starts a clean set, an earlier date adds nothing', () => {
    const now = dayWith(2, 'winLevels')
    const profile = unlocked()
    win(profile, ROVINJ, 1, 1, now)
    win(profile, ROVINJ, 1, 1, now)
    const midnight = (dayNumber(now) + 1) * DAY
    win(profile, ROVINJ, 1, 1, midnight)
    assert.equal(profile.dailyTasks.day, dayNumber(midnight))
    const progress = [...profile.dailyTasks.progress]
    win(profile, ROVINJ, 1, 1, now)
    assert.deepEqual(profile.dailyTasks.progress, progress)
    assert.equal(dailyTasksView(profile, content, now)?.every((task) => task.progress === 0), true)
  })

  test('task coins use F of the furthest unlocked port', () => {
    const now = dayWith(2, 'winHardOrFinal')
    const profile = finishedProfile(portIds.length - 1)
    const hard = levelOfTier(LAST_PORT, 'hard')
    for (let n = 1; n < hard; n++) profile.levels[levelKey(LAST_PORT, n)] = { stars: 1 }
    assert.deepEqual(win(profile, ROVINJ, 1, 1, now).tasksCompleted.find((t) => t.slot === 'C'), undefined)
    assert.deepEqual(win(profile, LAST_PORT, hard, 1, now).tasksCompleted.find((t) => t.slot === 'C'), {
      slot: 'C',
      task: 'winHardOrFinal',
      coins: coinsAtPort(content.economy, 60, portIds.length),
    })
  })
})

describe('weekly challenge', () => {
  test('ISO weeks in UTC', () => {
    assert.equal(isoWeekId(isoWeek(dayNumber(T0))), '2026-W49')
    assert.equal(isoWeekId(isoWeek(dayNumber(Date.UTC(2027, 0, 1)))), '2026-W53')
    assert.equal(isoWeekId(isoWeek(dayNumber(Date.UTC(2024, 11, 30)))), '2025-W01')
    assert.equal(isoWeekId(isoWeek(dayNumber(Date.UTC(2026, 11, 7, 0)))), '2026-W50') // Monday
    assert.equal(isoWeekId(isoWeek(dayNumber(Date.UTC(2026, 11, 6, 23, 59)))), '2026-W49') // Sunday
  })

  test('the pick follows the formula of the ISO week', () => {
    const week = isoWeek(dayNumber(T0))
    const { seed, weekMultiplier, challenges } = content.economy.weekly
    assert.deepEqual(weeklyChallengeOf(content, week), challenges[xorshift32(seed + 49 * weekMultiplier + 2026) % challenges.length])
  })

  /** A Monday whose week asks to win levels, with the challenge unlocked earlier. */
  const setup = () => {
    let monday = isoWeek(dayNumber(T0)).monday
    while (weeklyChallengeOf(content, isoWeek(monday)).id !== 'winLevels') monday += 7
    const profile = newProfile(content)
    for (let n = 1; n <= 10; n++) win(profile, ROVINJ, n, 1, T0 - 400 * DAY)
    profile.weekly = newProfile(content).weekly
    return { profile, now: monday * DAY + 3_600_000 }
  }

  test('locked until level 10 is won; completing it creates the weekly chest once', () => {
    assert.equal(weeklyView(newProfile(content), content, T0), null)
    const { profile, now } = setup()
    const target = weeklyView(profile, content, now)!.target
    assert.equal(weeklyView(profile, content, now)?.daysLeft, 7)
    let completed: WinSummary | null = null
    for (let i = 0; i < target; i++) completed = win(profile, ROVINJ, 1, 1, now + i * 60_000)
    assert.equal(completed?.weeklyCompleted, 'winLevels')
    const week = isoWeekId(isoWeek(dayNumber(now)))
    assert.deepEqual(completed?.chests.map((chest) => chest.sourceId), [`weekly:${week}`])
    assert.deepEqual(completed?.chests[0].grant, grantOf({ coins: 300, boosters: { undo: 0, shuffle: 2, space: 2 } }))
    assert.equal(win(profile, ROVINJ, 1, 1, now).weeklyCompleted, null)
    assert.equal(profile.chests.filter((chest) => chest.kind === 'weekly').length, 1)
  })

  test('a new week starts again, an earlier week adds nothing', () => {
    const { profile, now } = setup()
    win(profile, ROVINJ, 1, 1, now)
    win(profile, ROVINJ, 1, 1, now + 7 * DAY)
    assert.equal(profile.weekly.progress <= 1, true)
    const later = { ...profile.weekly }
    win(profile, ROVINJ, 1, 1, now)
    assert.deepEqual(profile.weekly, later)
    assert.equal(weeklyView(profile, content, now + 13 * DAY)?.daysLeft, 1)
  })

  test('completed daily tasks count for "complete daily tasks"', () => {
    let monday = isoWeek(dayNumber(T0)).monday
    while (weeklyChallengeOf(content, isoWeek(monday)).id !== 'completeDailyTasks') monday += 7
    const profile = newProfile(content)
    for (let n = 1; n <= 10; n++) win(profile, ROVINJ, n, 1, T0 - 400 * DAY)
    const now = monday * DAY + 3_600_000
    let paid = 0
    for (let i = 0; i < 12; i++) paid += win(profile, ROVINJ, 1, 3, now).tasksCompleted.length
    assert.equal(weeklyView(profile, content, now)?.progress, paid)
  })
})

describe('collections', () => {
  test('stamp after every level of the port is won, gold stamp with 100 × F at every star', () => {
    const profile = newProfile(content)
    for (let n = 1; n < LEVELS; n++) assert.equal(win(profile, ROVINJ, n, 2).stamp, false)
    assert.equal(win(profile, ROVINJ, LEVELS, 2).stamp, true)
    assert.deepEqual(profile.stamps, [ROVINJ])
    assert.equal(win(profile, ROVINJ, LEVELS, 2).stamp, false)
    for (let n = 1; n < LEVELS; n++) assert.equal(win(profile, ROVINJ, n, 3).goldStampCoins, null)
    assert.equal(win(profile, ROVINJ, LEVELS, 3).goldStampCoins, 100)
    assert.deepEqual(profile.goldStamps, [ROVINJ])
    assert.ok(profile.claimed.includes('stamp:gold:rovinj'))
    assert.equal(win(profile, ROVINJ, LEVELS, 3).goldStampCoins, null)
  })

  test('caravan, bus and truck unlock at 3, 6 and 9 stamps', () => {
    /** Ports before `index` finished and stamped, the port at `index` one win short, then won. */
    const stampNumber = (index: number) => {
      const profile = finishedProfile(index)
      profile.stamps = portIds.slice(0, index)
      for (let n = 1; n < LEVELS; n++) profile.levels[levelKey(portIds[index], n)] = { stars: 2 }
      return win(profile, portIds[index], LEVELS).vehiclesUnlocked
    }
    assert.deepEqual(stampNumber(1), [])
    assert.deepEqual(stampNumber(2), ['caravan'])
    assert.deepEqual(stampNumber(4), ['caravan'])
    assert.deepEqual(stampNumber(5), ['caravan', 'bus'])
    assert.deepEqual(stampNumber(8), ['caravan', 'bus', 'truck'])
    const all = finishedProfile(8)
    all.stamps = portIds.slice(0, 8)
    for (let n = 1; n < LEVELS; n++) all.levels[levelKey(portIds[8], n)] = { stars: 2 }
    win(all, portIds[8], LEVELS)
    assert.deepEqual(all.vehicles.map(({ id }) => id), ['car', 'van', 'caravan', 'bus', 'truck'])
  })

  test('vehicle types switch on and off, defaults stay on, the pick is deterministic among switched-on types', () => {
    const profile = newProfile(content)
    assert.equal(vehicleTypeFor(profile, content, 1, 7, 3), 'car')
    assert.equal(vehicleTypeFor(profile, content, 2, 7, 3), 'van')
    applyGrant(profile, grantOf({ vehicles: ['caravan', 'bus', 'truck'] }), 'test')
    // size 1: [car, caravan]; size 2: [van, bus, truck]; index (7 × 31 + carId) mod count
    assert.equal(vehicleTypeFor(profile, content, 1, 7, 3), ['car', 'caravan'][(7 * 31 + 3) % 2])
    assert.equal(vehicleTypeFor(profile, content, 2, 7, 4), ['van', 'bus', 'truck'][(7 * 31 + 4) % 3])
    setVehicleEnabled(profile, content, 'bus', false)
    assert.equal(vehicleTypeFor(profile, content, 2, 7, 4), ['van', 'truck'][(7 * 31 + 4) % 2])
    assert.throws(() => setVehicleEnabled(profile, content, 'van', false), RangeError)
    assert.throws(() => setVehicleEnabled(newProfile(content), content, 'truck', true), RangeError)
  })

  test('port skin: bought for 250 × F after the first win, or given at 45 stars in the port', () => {
    const profile = finishedProfile(1)
    profile.coins = 1000
    assert.equal(buyPortSkin(profile, content, VENICE), 'unavailable')
    win(profile, VENICE, 1)
    assert.equal(buyPortSkin(profile, content, VENICE), 'bought')
    assert.equal(profile.coins, 1000 + 20 + 10 - 270) // teach 20 × 1.08, 2 extra stars 10 × 1.08, skin 250 × 1.08
    assert.equal(buyPortSkin(profile, content, VENICE), 'unavailable')

    const poor = newProfile(content)
    win(poor, ROVINJ, 1, 1)
    assert.equal(buyPortSkin(poor, content, ROVINJ), 'unaffordable')
    let unlockedAt = 0
    for (let n = 2; n <= LEVELS && !unlockedAt; n++) if (win(poor, ROVINJ, n, 3).skinsUnlocked.includes('rovinj-ferry')) unlockedAt = n
    assert.equal(portStars(poor, content, ROVINJ) >= 45, true)
    assert.equal(unlockedAt, 16) // 1 + 14 × 3 = 43 after level 15, 46 after level 16
  })

  test('gold variant for 600 × F only after the stamp and the base skin; equipping needs ownership', () => {
    const profile = newProfile(content)
    profile.coins = 5000
    for (let n = 1; n < LEVELS; n++) win(profile, ROVINJ, n, 1)
    assert.equal(buyPortSkin(profile, content, ROVINJ), 'bought')
    assert.equal(buyGoldSkin(profile, content, ROVINJ), 'unavailable')
    win(profile, ROVINJ, LEVELS, 1)
    const coins = profile.coins
    assert.equal(buyGoldSkin(profile, content, ROVINJ), 'bought')
    assert.equal(profile.coins, coins - 600)
    assert.equal(buyGoldSkin(profile, content, ROVINJ), 'unavailable')
    equipSkin(profile, 'rovinj-ferry', true)
    assert.deepEqual(profile.equippedSkin, { skin: 'rovinj-ferry', gold: true })
    assert.throws(() => equipSkin(profile, 'venice-ferry', false), RangeError)
    assert.throws(() => equipSkin(profile, 'default', true), RangeError)

    const noStamp = newProfile(content)
    noStamp.coins = 5000
    noStamp.stamps = []
    assert.equal(buyGoldSkin(noStamp, content, ROVINJ), 'unavailable')
  })

  test('hidden skins are offered nowhere', () => {
    const profile = newProfile(content)
    const view = fleetView(profile, content)
    assert.deepEqual(view.fleet.map(({ skin }) => skin.id), ['default', 'captain'])
    assert.equal(view.ports.length, portIds.length)
    assert.equal(view.ports.some((port) => port.buyable), false)
    applyOffer(profile, content.economy, 'starter', 'tx-1')
    assert.ok(fleetView(profile, content).fleet.some(({ skin }) => skin.id === 'gold-line'))
  })
})

describe('upgrades', () => {
  test('six steps in order with price × F and minimum wins', () => {
    const profile = newProfile(content)
    profile.coins = 2000
    win(profile, ROVINJ, 1)
    assert.equal(buyUpgrade(profile, content, ROVINJ), 'unavailable')
    win(profile, ROVINJ, 2)
    assert.equal(buyUpgrade(profile, content, ROVINJ), 'bought')
    assert.equal(upgradeView(profile, content, ROVINJ).next?.price, 130)
    assert.equal(buyUpgrade(profile, content, ROVINJ), 'unavailable') // 5 wins needed
    for (let n = 3; n <= LEVELS; n++) win(profile, ROVINJ, n)
    for (let step = 2; step <= 6; step++) assert.equal(buyUpgrade(profile, content, ROVINJ), 'bought')
    assert.equal(profile.upgrades[ROVINJ], 6)
    assert.equal(upgradeView(profile, content, ROVINJ).next, null)
    assert.equal(buyUpgrade(profile, content, ROVINJ), 'unavailable')
  })

  test('not enough coins changes nothing; an earlier port can be upgraded later at its own F', () => {
    const profile = finishedProfile(3)
    profile.coins = 50
    assert.equal(buyUpgrade(profile, content, VENICE), 'unaffordable')
    assert.equal(profile.coins, 50)
    profile.coins = 110
    assert.equal(buyUpgrade(profile, content, VENICE), 'bought') // 100 × 1.08 = 108
    assert.equal(profile.coins, 0)
    profile.coins = 100
    assert.equal(buyUpgrade(profile, content, ROVINJ), 'bought')
  })
})

describe('offers and ads', () => {
  test('economy.json has every offer of BRIEF §12, all hidden, so the shop is empty', () => {
    assert.deepEqual(content.economy.offers.map((offer) => offer.id).sort(), [...OFFER_IDS].sort())
    assert.deepEqual(shopOffers(newProfile(content), content.economy), [])
  })

  test('a visible one-time offer leaves the shop once bought and cannot be applied twice', () => {
    const economy = structuredClone(content.economy)
    for (const offer of economy.offers) offer.visible = true
    const profile = newProfile(content)
    assert.equal(shopOffers(profile, economy).length, 5)
    assert.equal(applyOffer(profile, economy, 'starter', 'tx-1'), true)
    assert.equal(applyOffer(profile, economy, 'starter', 'tx-2'), false)
    assert.equal(profile.coins, 600)
    assert.equal(applyOffer(profile, economy, 'coins-s', 'tx-3'), true)
    assert.equal(applyOffer(profile, economy, 'coins-s', 'tx-4'), true)
    assert.equal(applyOffer(profile, economy, 'coins-s', 'tx-4'), false)
    assert.equal(profile.coins, 2600)
    assert.deepEqual(shopOffers(profile, economy).map((offer) => offer.id), ['no-ads', 'coins-s', 'coins-m', 'coins-l'])
  })

  test('interstitials: never before the first win of level 3, never with noAds', () => {
    const profile = newProfile(content)
    win(profile, ROVINJ, 1)
    win(profile, ROVINJ, 2)
    assert.equal(shouldRequestInterstitial(profile, content), false)
    win(profile, ROVINJ, 3)
    assert.equal(shouldRequestInterstitial(profile, content), true)
    interstitialRequested(profile)
    assert.equal(shouldRequestInterstitial(profile, content), true) // the portal decides the frequency
    applyOffer(profile, content.economy, 'no-ads', 'tx-1')
    assert.deepEqual(profile.entitlements, ['noAds'])
    assert.equal(shouldRequestInterstitial(profile, content), false)
  })

  test('an own minimum of levels between interstitials counts level results', () => {
    const strict: Content = { ...content, economy: { ...content.economy, ads: { interstitialFromLevel: 3, interstitialMinLevelsBetween: 2 } } }
    const profile = newProfile(content)
    for (let n = 1; n <= 3; n++) win(profile, ROVINJ, n)
    assert.equal(shouldRequestInterstitial(profile, strict), true)
    interstitialRequested(profile)
    win(profile, ROVINJ, 4)
    assert.equal(shouldRequestInterstitial(profile, strict), false)
    lose(profile, ROVINJ, 5)
    assert.equal(shouldRequestInterstitial(profile, strict), true)
  })
})

describe('session and storage', () => {
  test('every action is saved and a reload restores the whole profile', () => {
    const store = memoryStore()
    const clock = settableClock(T0)
    const session = openMetaSession({ content, store, clock })
    assert.equal(session.loadProblem, null)
    for (let n = 1; n <= 10; n++) {
      session.startAttempt(ROVINJ, n)
      session.markAttemptPlayed()
      session.finishAttempt(result(ROVINJ, n))
    }
    session.claimLogin(true)
    session.collectChest(session.profile.chests[0].sourceId, false)
    session.buyUpgrade(ROVINJ)
    session.updateSettings({ language: 'cs', music: false })
    session.markIntroSeen('streak')
    session.startAttempt(ROVINJ, 11)

    const reloaded = openMetaSession({ content, store, clock })
    // The open attempt had no exit: the reload closes it without touching the streak.
    assert.deepEqual(reloaded.profile, { ...session.profile, attempt: null })
    assert.equal(reloaded.profile.streak, 10)
    assert.equal(reloaded.profile.settings.language, 'cs')
    assert.equal(reloaded.profile.upgrades[ROVINJ], 1)
    assert.equal(reloaded.profile.chests.length, 1)
    assert.equal(totalStars(reloaded.profile), 30)
  })

  test('a failed save keeps the change in memory and reports it until a save succeeds', () => {
    const store = memoryStore()
    const session = openMetaSession({ content, store, clock: settableClock(T0) })
    session.startAttempt(ROVINJ, 1)
    store.failWrites = true
    const { result: summary, saved } = session.finishAttempt(result(ROVINJ, 1))
    assert.equal(saved, false)
    assert.equal(session.saveFailed, true)
    assert.equal(summary !== 'rejected' && summary?.coins, 30)
    assert.equal(session.profile.coins, 30)
    assert.equal(JSON.parse(store.data.get(PROFILE_KEY)!).coins, 0)
    store.failWrites = false
    assert.equal(session.markIntroSeen('login').saved, true)
    assert.equal(session.saveFailed, false)
    assert.equal(JSON.parse(store.data.get(PROFILE_KEY)!).coins, 30)
  })

  test('a result is accepted once, only for the running attempt of its level', () => {
    const session = openMetaSession({ content, store: memoryStore(), clock: settableClock(T0) })
    const empty = structuredClone(session.profile)
    assert.equal(session.finishAttempt(result(ROVINJ, 1)).result, 'rejected')
    assert.deepEqual(session.profile, empty)

    session.startAttempt(ROVINJ, 1)
    const first = session.finishAttempt(result(ROVINJ, 1)).result
    assert.ok(first && first !== 'rejected')
    const afterWin = structuredClone(session.profile)
    assert.equal(afterWin.streak, 1)
    assert.equal(session.finishAttempt(result(ROVINJ, 1)).result, 'rejected')
    assert.deepEqual(session.profile, afterWin)

    session.startAttempt(ROVINJ, 2)
    const running = structuredClone(session.profile)
    assert.equal(session.finishAttempt(result(ROVINJ, 1)).result, 'rejected')
    assert.deepEqual(session.profile, running)
  })

  test('an action that throws leaves the profile unchanged', () => {
    const session = openMetaSession({ content, store: memoryStore(), clock: settableClock(T0) })
    const before = structuredClone(session.profile)
    assert.throws(() => session.finishAttempt(result(ROVINJ, 5)), RangeError)
    assert.deepEqual(session.profile, before)
  })

  test('a profile saved with the removed colour symbols setting loads without it being used', () => {
    const old = { ...newProfile(content), settings: { ...newProfile(content).settings, colorSymbols: false } }
    const loaded = readProfile(JSON.stringify(old), content)
    assert.equal(loaded.problem, null)
    assert.equal(loaded.profile.coins, newProfile(content).coins)
    assert.equal(loaded.profile.settings.sound, true)
  })

  test('unreadable, invalid or newer stored profiles start a new one and say why', () => {
    const cases: [string, string][] = [
      ['{not json', 'unreadable'],
      [JSON.stringify({ version: 1, coins: 5 }), 'unreadable'],
      [JSON.stringify({ ...newProfile(content), coins: -1 }), 'unreadable'],
      [JSON.stringify({ ...newProfile(content), version: 2 }), 'newer'],
      [JSON.stringify({ ...newProfile(content), version: 0 }), 'unreadable'],
    ]
    for (const [text, problem] of cases) {
      const loaded = readProfile(text, content)
      assert.equal(loaded.problem, problem, text)
      assert.deepEqual(loaded.profile, newProfile(content))
    }
    const store = memoryStore()
    store.read = () => {
      throw new Error('SecurityError')
    }
    assert.equal(openMetaSession({ content, store, clock: settableClock(T0) }).loadProblem, 'storageUnavailable')
  })

  test('a tab that missed the storage event saves on top of the newer progress of another tab', () => {
    const store = memoryStore()
    const clock = settableClock(T0)
    const first = openMetaSession({ content, store, clock })
    const second = openMetaSession({ content, store, clock })
    first.startAttempt(ROVINJ, 1)
    first.finishAttempt(result(ROVINJ, 1))
    const won = structuredClone(first.profile)
    assert.equal(won.coins > 0, true)

    assert.equal(second.updateSettings({ music: false }).saved, true)
    const saved: Profile = JSON.parse(store.data.get(PROFILE_KEY)!)
    assert.deepEqual(saved, { ...won, settings: { ...won.settings, music: false } })
    assert.deepEqual(second.profile, saved)
    assert.equal(totalStars(saved), 3)

    // The older tab keeps its running attempt; its result lands on the newer profile, and a grant both tabs
    // claim is added once.
    first.startAttempt(ROVINJ, 2)
    second.claimLogin(false)
    const coinsAfterLogin: number = JSON.parse(store.data.get(PROFILE_KEY)!).coins
    assert.equal(first.claimLogin(false).result, null)
    assert.equal(first.profile.coins, coinsAfterLogin)
    const summary = first.finishAttempt(result(ROVINJ, 2)).result
    assert.ok(summary && summary !== 'rejected')
    const final: Profile = JSON.parse(store.data.get(PROFILE_KEY)!)
    assert.equal(final.settings.music, false)
    assert.equal(final.coins, coinsAfterLogin + summary.coins)
    assert.equal(totalStars(final), 6)
  })

  test('an unusable profile written by another tab is replaced by the one in memory', () => {
    const store = memoryStore()
    const session = openMetaSession({ content, store, clock: settableClock(T0) })
    session.startAttempt(ROVINJ, 1)
    session.finishAttempt(result(ROVINJ, 1))
    const before = structuredClone(session.profile)
    store.data.set(PROFILE_KEY, '{not json')
    session.reload()
    assert.deepEqual(session.profile, before)
    session.updateSettings({ sound: false })
    assert.deepEqual(JSON.parse(store.data.get(PROFILE_KEY)!), { ...before, settings: { ...before.settings, sound: false } })
  })

  test('the session takes time only from its clock', () => {
    const store = memoryStore()
    const clock = settableClock(T0)
    const session = openMetaSession({ content, store, clock })
    session.startAttempt(ROVINJ, 1)
    session.finishAttempt(result(ROVINJ, 1))
    assert.equal(session.claimLogin(false).result?.sourceId, 'login:2026-12-03')
    clock.advance(DAY)
    assert.equal(session.now(), T0 + DAY)
    assert.equal(session.claimLogin(false).result?.sourceId, 'login:2026-12-04')
    clock.set(T0)
    assert.equal(session.claimLogin(false).result, null)
  })
})

describe('texts', () => {
  test('every task, challenge, booster, chest and intro has a text in both languages', () => {
    for (const language of ['en', 'cs'] as const) {
      const t = createTranslator(language)
      for (const id of DAILY_TASK_IDS) assert.match(t(`shell.meta.dailyTasks.${id}`, { count: 3 }), /\S/)
      for (const id of WEEKLY_CHALLENGE_IDS) assert.match(t(`shell.meta.weekly.${id}`, { count: 25 }), /25/)
      for (const id of BOOSTER_IDS) assert.ok(t(`shell.meta.boosters.${id}`))
      for (const kind of ['stars', 'port', 'weekly'] as const) assert.ok(t(`shell.meta.chests.${kind}`))
      for (const id of INTRO_IDS) assert.ok(t(`shell.meta.intros.${id}`))
    }
    assert.equal(createTranslator('cs')('shell.meta.dailyTasks.boardCars', { count: 30 }), 'Naloď 30 aut')
  })
})
