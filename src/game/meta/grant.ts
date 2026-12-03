// The only way rewards reach the profile (BRIEF §7 "Udělování odměn"): one grant per unique `sourceId`.

import { BOOSTER_IDS, type Boosters, type Economy, type Grant, type Reward } from '../../content/types.ts'
import { coinsAtPort } from './progress.ts'
import type { Profile } from './types.ts'

export const noBoosters = (): Boosters => ({ undo: 0, shuffle: 0, space: 0 })

export function grantOf(parts: Partial<Grant>): Grant {
  return { coins: 0, boosters: noBoosters(), skins: [], vehicles: [], entitlements: [], ...parts }
}

/** A reward of `economy.json` at the port with `portIndex`: `coinsF` × F, boosters as they are. */
export function rewardGrant(economy: Economy, rewards: readonly Reward[], portIndex: number): Grant {
  const grant = grantOf({})
  for (const reward of rewards) {
    grant.coins += coinsAtPort(economy, reward.coinsF ?? 0, portIndex)
    for (const id of BOOSTER_IDS) grant.boosters[id] += reward.boosters?.[id] ?? 0
  }
  return grant
}

/** Coins and boosters doubled by a rewarded video; skins, vehicles and entitlements are never doubled. */
export function doubled(grant: Grant): Grant {
  const boosters = noBoosters()
  for (const id of BOOSTER_IDS) boosters[id] = grant.boosters[id] * 2
  return { ...grant, coins: grant.coins * 2, boosters }
}

/**
 * Adds the grant to the profile in place and records `sourceId` in `claimed`. A `sourceId` already claimed changes
 * nothing. Returns whether the grant was applied. Callers change a draft of the profile that is saved as one
 * transaction (`session.ts`).
 */
export function applyGrant(profile: Profile, grant: Grant, sourceId: string): boolean {
  if (profile.claimed.includes(sourceId)) return false
  profile.claimed.push(sourceId)
  profile.coins += grant.coins
  for (const id of BOOSTER_IDS) profile.boosters[id] += grant.boosters[id]
  for (const skin of grant.skins) if (!profile.skins.includes(skin)) profile.skins.push(skin)
  for (const vehicle of grant.vehicles) {
    if (!profile.vehicles.some(({ id }) => id === vehicle)) profile.vehicles.push({ id: vehicle, enabled: true })
  }
  for (const entitlement of grant.entitlements) {
    if (!profile.entitlements.includes(entitlement)) profile.entitlements.push(entitlement)
  }
  return true
}
