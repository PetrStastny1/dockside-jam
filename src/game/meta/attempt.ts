// An attempt from start to result (BRIEF §3, §7): streak and its gifts, boosters paid in one transaction, and the
// win that saves stars, coins, chests, tasks, stamps and unlocks together.

import { levelKey, tierAt } from '../../content/load.ts'
import { BOOSTER_IDS, type BoosterId, type Boosters, type Content } from '../../content/types.ts'
import { createChest } from './chests.ts'
import { awardPortCollections } from './collections.ts'
import { applyGrant, grantOf, noBoosters, rewardGrant } from './grant.ts'
import {
  campaignPort,
  coinsAtPort,
  hasWonCampaignLevel,
  highestUnlockedPort,
  isLevelUnlocked,
  isPortUnlocked,
  totalStars,
} from './progress.ts'
import { breakDailyRun, countWinForTasks } from './tasks.ts'
import type { AttemptResult, BoosterUse, Profile, Stars, WinSummary } from './types.ts'

/** Gift boosters of the streak for the next attempt: the entry with the highest `minStreak` not above it. */
export function streakGifts(content: Content, streak: number): Boosters {
  const gifts = noBoosters()
  const entry = content.economy.streakGifts.filter(({ minStreak }) => minStreak <= streak).at(-1)
  for (const id of BOOSTER_IDS) gifts[id] = entry?.boosters[id] ?? 0
  return gifts
}

function breakStreak(profile: Profile): void {
  profile.streak = 0
  breakDailyRun(profile)
}

/** Restart or leaving: an attempt with an accepted exit ends the streak. A page closed mid-attempt counts too. */
export function abandonAttempt(profile: Profile): void {
  if (profile.attempt?.played) breakStreak(profile)
  profile.attempt = null
}

/** Starts an attempt of an unlocked level with the gifts of the current streak and returns them. */
export function startAttempt(profile: Profile, content: Content, portId: string, levelNumber: number): Boosters {
  if (!isLevelUnlocked(profile, content, portId, levelNumber)) {
    throw new RangeError(`Level ${levelKey(portId, levelNumber)} is locked`)
  }
  abandonAttempt(profile)
  const gifts = streakGifts(content, profile.streak)
  profile.attempt = { level: levelKey(portId, levelNumber), played: false, gifts: { ...gifts } }
  return gifts
}

/** The first exit of the attempt was accepted. Returns whether the profile changed. */
export function markAttemptPlayed(profile: Profile): boolean {
  if (!profile.attempt || profile.attempt.played) return false
  profile.attempt.played = true
  return true
}

/**
 * Takes one booster for the attempt: a streak gift first, then the inventory, then coins when `payWithCoins` and the
 * wallet allows. The game calls it only when the booster is actually applied, so payment and use are one save.
 */
export function useBooster(profile: Profile, content: Content, id: BoosterId, payWithCoins: boolean): BoosterUse {
  if (profile.attempt && profile.attempt.gifts[id] > 0) {
    profile.attempt.gifts[id] -= 1
    return 'gift'
  }
  if (profile.boosters[id] > 0) {
    profile.boosters[id] -= 1
    return 'stock'
  }
  const price = content.economy.boosterPrices[id]
  if (!payWithCoins || profile.coins < price) return 'unaffordable'
  profile.coins -= price
  return 'coins'
}

export function starsOf(result: AttemptResult): Stars {
  if (result.boostersUsed > 0) return 1
  return result.queuePeak <= result.targetOccupancy ? 3 : 2
}

/**
 * Ends the attempt with its result. A loss closed by a choice ends the streak and returns `null`. A win saves
 * everything it earns in this one change of the profile and returns the summary for the result screen. A result is
 * accepted once, for the running attempt of that level; any other result changes nothing and returns `'rejected'`.
 */
export function finishAttempt(
  profile: Profile,
  content: Content,
  result: AttemptResult,
  now: number,
): WinSummary | null | 'rejected' {
  const { portId, levelNumber } = result
  if (!isLevelUnlocked(profile, content, portId, levelNumber)) {
    throw new RangeError(`Level ${levelKey(portId, levelNumber)} is locked`)
  }
  if (profile.attempt?.level !== levelKey(portId, levelNumber)) return 'rejected'
  profile.attempt = null
  profile.resultsSinceInterstitial = profile.resultsSinceInterstitial === null ? null : profile.resultsSinceInterstitial + 1
  if (!result.won) {
    breakStreak(profile)
    return null
  }

  const { economy } = content
  const { port, index } = campaignPort(content, portId)
  const key = levelKey(portId, levelNumber)
  // Unlocks and the F of chests and tasks are taken before this win changes them.
  const unlocked = {
    daily: hasWonCampaignLevel(profile, content, economy.unlockAtLevel.dailyTasks),
    weekly: hasWonCampaignLevel(profile, content, economy.unlockAtLevel.weekly),
  }
  const rewardPort = highestUnlockedPort(profile, content).index
  const portsOpen = content.ports.filter((entry) => isPortUnlocked(profile, content, entry.port.id)).length
  const starsBefore = totalStars(profile)

  const tier = tierAt(content.bands, port, levelNumber)
  const stars = starsOf(result)
  const previousStars = profile.levels[key]?.stars ?? null
  const best: Stars = previousStars !== null && previousStars > stars ? previousStars : stars
  const extraStars = Math.max(0, best - 1) - Math.max(0, (previousStars ?? 0) - 1)
  const firstWinCoins = previousStars === null ? coinsAtPort(economy, economy.level.firstWinCoinsF[tier], index) : 0
  const coins = firstWinCoins + coinsAtPort(economy, economy.level.extraStarCoinsF * extraStars, index)
  profile.levels[key] = { stars: best }
  if (coins > 0) applyGrant(profile, grantOf({ coins }), previousStars === null ? `level:${key}` : `level:${key}:${best}`)

  profile.streak += 1

  const chestsBefore = profile.chests.length
  const starChests = economy.chests.stars
  const starsAfter = totalStars(profile)
  for (let n = Math.floor(starsBefore / starChests.every) + 1; n <= Math.floor(starsAfter / starChests.every); n++) {
    const rewards = n % starChests.bonusEvery === 0 ? [starChests.reward, starChests.bonus] : [starChests.reward]
    createChest(profile, { sourceId: `chest:stars:${n}`, kind: 'stars', grant: rewardGrant(economy, rewards, rewardPort) })
  }
  const portChest = economy.chests.port
  if (previousStars === null && portChest.levels.includes(levelNumber)) {
    const last = levelNumber === Math.max(...portChest.levels)
    createChest(profile, {
      sourceId: `chest:port:${portId}:${levelNumber}`,
      kind: 'port',
      grant: rewardGrant(economy, last ? [portChest.reward, portChest.lastBonus] : [portChest.reward], rewardPort),
    })
  }

  const tasks = countWinForTasks(
    profile,
    content,
    { level: key, stars, boostersUsed: result.boostersUsed, tier, cars: result.cars, ferries: result.ferries },
    now,
    unlocked,
    rewardPort,
  )
  const awards = awardPortCollections(profile, content, portId)
  const opened = content.ports.filter((entry) => isPortUnlocked(profile, content, entry.port.id))

  return {
    stars,
    previousStars,
    coins,
    streak: profile.streak,
    chests: profile.chests.slice(chestsBefore),
    tasksCompleted: tasks.tasksCompleted,
    weeklyCompleted: tasks.weeklyCompleted,
    stamp: awards.stamp,
    goldStampCoins: awards.goldStampCoins,
    vehiclesUnlocked: awards.vehiclesUnlocked,
    skinsUnlocked: awards.skinsUnlocked,
    portUnlocked: opened.length > portsOpen ? opened[opened.length - 1].port.id : null,
  }
}
