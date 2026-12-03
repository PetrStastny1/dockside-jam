// Seven-day login reward (BRIEF §7). Unlocked by the first win of its campaign level; offered once per UTC day later
// than the last claim. Missed days never reset the cycle, a clock turned back gives nothing.

import type { Content, Grant } from '../../content/types.ts'
import { applyGrant, doubled, rewardGrant } from './grant.ts'
import { hasWonCampaignLevel, highestUnlockedPort } from './progress.ts'
import { dayNumber, utcDate } from './tasks.ts'
import type { Profile } from './types.ts'

export interface LoginOffer {
  /** 1-based day of the cycle. */
  day: number
  sourceId: string
  grant: Grant
  /** Content of "Double (video)": coins and boosters twice, the skin once. */
  doubledGrant: Grant
}

/** The reward to show on the home screen now, or `null`. */
export function loginOffer(profile: Profile, content: Content, now: number): LoginOffer | null {
  const { economy } = content
  if (!hasWonCampaignLevel(profile, content, economy.unlockAtLevel.login)) return null
  const today = dayNumber(now)
  const { claims, lastDay } = profile.login
  if (lastDay !== null && today <= lastDay) return null
  const sourceId = `login:${utcDate(today)}`
  if (profile.claimed.includes(sourceId)) return null

  const days = economy.login.days
  const reward = days[claims % days.length]
  const base = rewardGrant(economy, [reward], highestUnlockedPort(profile, content).index)
  const skins = reward.firstCycleSkin && claims < days.length ? [reward.firstCycleSkin] : []
  return {
    day: (claims % days.length) + 1,
    sourceId,
    grant: { ...base, skins },
    doubledGrant: { ...doubled(base), skins },
  }
}

/** "Collect" or the cross (`double` false) or a completed video (`double` true). Returns what was applied. */
export function claimLogin(profile: Profile, content: Content, now: number, double: boolean): LoginOffer | null {
  const offer = loginOffer(profile, content, now)
  if (!offer) return null
  applyGrant(profile, double ? offer.doubledGrant : offer.grant, offer.sourceId)
  profile.login = { claims: profile.login.claims + 1, lastDay: dayNumber(now) }
  return offer
}
