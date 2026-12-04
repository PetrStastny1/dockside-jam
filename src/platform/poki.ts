// Poki adapter (SDK v2, https://developers.poki.com/guide/sdk-html5). Poki has no mute signal and no explicit
// adblock check: a rejected `init()` is treated as blocked. Interstitial `commercialBreak(beforeAd)`, video
// `rewardedBreak(beforeAd)` resolving to a boolean.

import { createPortalAdapter, type PortalSdk } from './portalAdapter.ts'
import { loadScript } from './loadScript.ts'
import type { KeyValueStore, PlatformAdapter } from './types.ts'

const SDK_URL = 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js'
const SCRIPT_TIMEOUT_MS = 3000

interface PokiSdk {
  init(): Promise<void>
  gameLoadingFinished(): void
  gameplayStart(): void
  gameplayStop(): void
  commercialBreak(beforeAd?: () => void): Promise<void>
  rewardedBreak(beforeAd?: () => void): Promise<boolean>
}

declare global {
  interface Window {
    PokiSDK?: PokiSdk
  }
}

function pokiSdk(): PokiSdk {
  if (!window.PokiSDK) throw new Error('PokiSDK is not loaded')
  return window.PokiSDK
}

export function createPokiAdapter(store: KeyValueStore): PlatformAdapter {
  const sdk: PortalSdk = {
    async init() {
      await loadScript(SDK_URL, SCRIPT_TIMEOUT_MS)
      const adsBlocked = await pokiSdk().init().then(
        () => false,
        () => true,
      )
      return { adsBlocked, rewardedSupported: true, portalMuted: false }
    },
    loadingFinished: () => pokiSdk().gameLoadingFinished(),
    gameplayStart: () => pokiSdk().gameplayStart(),
    gameplayStop: () => pokiSdk().gameplayStop(),
    requestAd(kind, hooks) {
      if (kind === 'midgame') {
        void pokiSdk()
          .commercialBreak(hooks.started)
          .then(
            () => hooks.finished('completed'),
            () => hooks.finished('error'),
          )
        return
      }
      void pokiSdk()
        .rewardedBreak(hooks.started)
        .then(
          (watched) => hooks.finished(watched ? 'completed' : 'skipped'),
          () => hooks.finished('error'),
        )
    },
  }
  return createPortalAdapter({ id: 'poki', store, sdk })
}
