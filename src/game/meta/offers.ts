// Paid offers prepared but hidden in v1, and whether to ask for an interstitial (BRIEF §12).

import type { Content, Economy, Offer, OfferId } from '../../content/types.ts'
import { applyGrant } from './grant.ts'
import { hasWonCampaignLevel } from './progress.ts'
import type { Profile } from './types.ts'

const offerOwned = (profile: Profile, id: OfferId) => profile.claimed.some((sourceId) => sourceId.startsWith(`offer:${id}:`))

/** Shop list: visible offers without one-time offers already bought. Empty with the default data. */
export function shopOffers(profile: Profile, economy: Economy): Offer[] {
  return economy.offers.filter((offer) => offer.visible && !(offer.oneTime && offerOwned(profile, offer.id)))
}

/** Applies a purchase the portal confirmed, as `offer:<id>:<transactionId>`. A second one-time purchase gives nothing. */
export function applyOffer(profile: Profile, economy: Economy, id: OfferId, transactionId: string): boolean {
  const offer = economy.offers.find((candidate) => candidate.id === id)
  if (!offer) throw new RangeError(`Unknown offer ${id}`)
  if (offer.oneTime && offerOwned(profile, id)) return false
  return applyGrant(profile, offer.grant, `offer:${id}:${transactionId}`)
}

/**
 * Whether a transition away from a level result may ask the portal for an interstitial: never with `noAds`, never
 * before the first win of `ads.interstitialFromLevel`, and only after `interstitialMinLevelsBetween` results.
 */
export function shouldRequestInterstitial(profile: Profile, content: Content): boolean {
  const { ads } = content.economy
  if (profile.entitlements.includes('noAds')) return false
  if (!hasWonCampaignLevel(profile, content, ads.interstitialFromLevel)) return false
  const since = profile.resultsSinceInterstitial
  return since === null || since >= ads.interstitialMinLevelsBetween
}

export function interstitialRequested(profile: Profile): void {
  profile.resultsSinceInterstitial = 0
}
