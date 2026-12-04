// Stand-in for the portal adapter until the shell is joined with WP07's `createPlatform` (WP08): local storage and no
// ads at all. Video buttons stay hidden and an interstitial ends at once, which is what the plain local adapter does
// on GitHub Pages too. It implements only the contract in src/platform/types.ts.

import { createLocalStore } from '../platform/localStore.ts'
import type { PlatformAdapter } from '../platform/types.ts'

export function createOfflinePlatform(): PlatformAdapter {
  return {
    id: 'local',
    store: createLocalStore(),
    init: () => Promise.resolve(),
    loadingFinished() {},
    gameplayStart() {},
    gameplayStop() {},
    commercialBreak: () => Promise.resolve(),
    rewardedAvailable: () => false,
    rewardedBreak: (request) => Promise.resolve({ requestId: request.requestId, sourceId: request.sourceId, outcome: 'unavailable' }),
    adsBlocked: () => false,
    onAdPlayback: () => () => {},
    portalMuted: () => false,
    onPortalMutedChange: () => () => {},
    purchase: (offerId) => Promise.resolve({ outcome: 'unavailable', offerId }),
    track() {},
  }
}
