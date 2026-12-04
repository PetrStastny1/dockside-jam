// CrazyGames adapter (SDK v3, https://docs.crazygames.com/sdk/). `requestAd('midgame' | 'rewarded', callbacks)`,
// `ad.hasAdblock()`, `game.settings.muteAudio` with a settings listener, `game.loadingStart/Stop`.

import { createPortalAdapter, type PortalSdk, type SdkAdOutcome } from './portalAdapter.ts'
import { loadScript } from './loadScript.ts'
import type { KeyValueStore, PlatformAdapter } from './types.ts'

const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
const SCRIPT_TIMEOUT_MS = 3000

interface CrazyGamesSdk {
  init(): Promise<void>
  environment: 'local' | 'crazygames' | 'disabled'
  game: {
    loadingStart(): void
    loadingStop(): void
    gameplayStart(): void
    gameplayStop(): void
    settings: { muteAudio: boolean }
    addSettingsChangeListener(listener: (settings: { muteAudio: boolean }) => void): void
  }
  ad: {
    hasAdblock(): Promise<boolean>
    requestAd(
      kind: 'midgame' | 'rewarded',
      callbacks: { adStarted(): void; adFinished(): void; adError(error: { code: string; message: string }): void },
    ): void
  }
}

declare global {
  interface Window {
    CrazyGames?: { SDK: CrazyGamesSdk }
  }
}

function crazySdk(): CrazyGamesSdk {
  if (!window.CrazyGames) throw new Error('CrazyGames SDK is not loaded')
  return window.CrazyGames.SDK
}

/** Ads switched off by the portal or a blocker are `unavailable`; "no ad now" or a cooldown is an `error`. */
function errorOutcome(code: string): SdkAdOutcome {
  return code === 'adsDisabled' || code === 'adblock' ? 'unavailable' : 'error'
}

export function createCrazyGamesAdapter(store: KeyValueStore): PlatformAdapter {
  const sdk: PortalSdk = {
    async init() {
      await loadScript(SDK_URL, SCRIPT_TIMEOUT_MS)
      const portal = crazySdk()
      // On any other domain every SDK call throws, so the game runs without ads there.
      if (portal.environment === 'disabled') throw new Error('CrazyGames SDK is disabled on this domain')
      await portal.init()
      portal.game.loadingStart()
      const adsBlocked = await portal.ad.hasAdblock()
      return { adsBlocked, rewardedSupported: true, portalMuted: portal.game.settings.muteAudio }
    },
    loadingFinished: () => crazySdk().game.loadingStop(),
    gameplayStart: () => crazySdk().game.gameplayStart(),
    gameplayStop: () => crazySdk().game.gameplayStop(),
    requestAd(kind, hooks) {
      crazySdk().ad.requestAd(kind, {
        adStarted: hooks.started,
        adFinished: () => hooks.finished('completed'),
        adError: (error) => hooks.finished(errorOutcome(error.code)),
      })
    },
    onPortalMutedChange: (listener) => crazySdk().game.addSettingsChangeListener((settings) => listener(settings.muteAudio)),
  }
  return createPortalAdapter({ id: 'crazygames', store, sdk })
}
