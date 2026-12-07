// The part of a portal adapter that is the same for every portal: gameplay merging, one-shot rewarded requests,
// ad playback and mute state. The portal files (poki.ts, crazygames.ts, local.ts) only talk to their SDK.

import type {
  AdPlayback,
  AnalyticsEvent,
  KeyValueStore,
  PlatformAdapter,
  PlatformId,
  PurchaseResult,
  RewardedRequest,
  RewardedResult,
} from './types.ts'

/** `skipped`: closed early. `error`: shown nothing or failed. `unavailable`: ads are off in this session. */
export type SdkAdOutcome = 'completed' | 'skipped' | 'error' | 'unavailable'

export interface SdkAdHooks {
  /** The ad really starts playing (mute and lock input). May be skipped by an SDK that does not tell. */
  started(): void
  /** The request is over. Later calls of one request are ignored. */
  finished(outcome: SdkAdOutcome): void
}

export interface SdkState {
  adsBlocked: boolean
  rewardedSupported: boolean
  portalMuted: boolean
}

/**
 * What one portal SDK offers. `init` rejects when the SDK cannot be used at all (script blocked, wrong domain)
 * and resolves with `adsBlocked` when only the ads are off. Each portal file wraps its own SDK in this.
 */
export interface PortalSdk {
  init(): Promise<SdkState>
  loadingFinished(): void
  gameplayStart(): void
  gameplayStop(): void
  requestAd(kind: 'midgame' | 'rewarded', hooks: SdkAdHooks): void
  /** Optional: the SDK tells when the portal asks to mute. */
  onPortalMutedChange?(listener: (muted: boolean) => void): void
  track?(event: AnalyticsEvent): void
}

export interface PortalAdapterOptions {
  id: PlatformId
  store: KeyValueStore
  sdk: PortalSdk
  /** The SDK may never answer (blocker, offline); the game goes on without ads after this. */
  initTimeoutMs?: number
  /** An ad request without an end signal after this counts as `error`; see `DEFAULT_AD_TIMEOUT_MS`. */
  adTimeoutMs?: number
}

export const DEFAULT_INIT_TIMEOUT_MS = 4000
/**
 * An SDK that never reports the end of an ad would keep the game locked for good. Portal videos last up to about
 * 30 s, and loading, a slow network and the end card can double that, so 90 s cuts off no real ad (a cut-off video
 * would cost the player the reward) and still frees a stuck game.
 */
export const DEFAULT_AD_TIMEOUT_MS = 90_000

export function createPortalAdapter(options: PortalAdapterOptions): PlatformAdapter {
  const { sdk } = options
  let state: SdkState = { adsBlocked: true, rewardedSupported: false, portalMuted: false }
  // False until the SDK started: a blocked or unreachable SDK is never called.
  let live = false
  // Portals expect gameplay events only after the loading end, so the state of play waits until then.
  let loaded = false
  let wantsGameplay = false
  // What the SDK last received, so it never gets a stop without a start.
  let sentGameplay = false
  // A request (interstitial or rewarded) is open from the call until the SDK reports its end.
  let openRequest = false
  let adPlaying = false
  const playbackListeners = new Set<(playback: AdPlayback) => void>()
  const mutedListeners = new Set<(muted: boolean) => void>()

  function syncGameplay(): void {
    const target = wantsGameplay && !openRequest
    if (!live || !loaded || target === sentGameplay) return
    sentGameplay = target
    if (target) sdk.gameplayStart()
    else sdk.gameplayStop()
  }

  function setPlayback(playback: AdPlayback): void {
    if ((playback === 'started') === adPlaying) return
    adPlaying = playback === 'started'
    for (const listener of playbackListeners) listener(playback)
  }

  function setPortalMuted(muted: boolean): void {
    if (muted === state.portalMuted) return
    state = { ...state, portalMuted: muted }
    for (const listener of mutedListeners) listener(muted)
  }

  /** Runs one ad request; resolves once, with the first outcome the SDK reports or `error` after the time limit. */
  function runAd(kind: 'midgame' | 'rewarded'): Promise<SdkAdOutcome> {
    openRequest = true
    wantsGameplay = false
    syncGameplay()
    return new Promise((resolve) => {
      let settled = false
      const timer = setTimeout(() => hooks.finished('error'), options.adTimeoutMs ?? DEFAULT_AD_TIMEOUT_MS)
      const hooks: SdkAdHooks = {
        started: () => {
          if (!settled) setPlayback('started')
        },
        finished: (outcome) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          setPlayback('ended')
          openRequest = false
          syncGameplay()
          resolve(outcome)
        },
      }
      // An SDK that throws on the request counts as a failed ad, so the game never stays locked.
      try {
        sdk.requestAd(kind, hooks)
      } catch {
        hooks.finished('error')
      }
    })
  }

  return {
    id: options.id,
    store: options.store,

    async init() {
      let timer: ReturnType<typeof setTimeout> | undefined
      const timeout = new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), options.initTimeoutMs ?? DEFAULT_INIT_TIMEOUT_MS)
      })
      // A rejected SDK start (blocker, unsupported domain) is the blocked state, not a game error.
      const started = sdk.init().catch(() => null)
      const result = await Promise.race([started, timeout])
      clearTimeout(timer)
      if (result) {
        state = result
        live = true
        sdk.onPortalMutedChange?.(setPortalMuted)
      }
    },
    /** Also tells the SDK whether a level is already being played, as the game may start one before this. */
    loadingFinished() {
      if (!live || loaded) return
      loaded = true
      sdk.loadingFinished()
      syncGameplay()
    },

    gameplayStart() {
      wantsGameplay = true
      syncGameplay()
    },
    gameplayStop() {
      wantsGameplay = false
      syncGameplay()
    },

    async commercialBreak() {
      if (!live || state.adsBlocked || openRequest) return
      await runAd('midgame')
    },

    rewardedAvailable: () => live && !state.adsBlocked && state.rewardedSupported,
    async rewardedBreak(request: RewardedRequest): Promise<RewardedResult> {
      const result = (outcome: RewardedResult['outcome']): RewardedResult => ({
        requestId: request.requestId,
        sourceId: request.sourceId,
        outcome,
      })
      if (openRequest) return result('busy')
      if (!live || state.adsBlocked || !state.rewardedSupported) return result('unavailable')
      return result(await runAd('rewarded'))
    },

    adsBlocked: () => state.adsBlocked,
    onAdPlayback(listener) {
      playbackListeners.add(listener)
      return () => playbackListeners.delete(listener)
    },

    portalMuted: () => state.portalMuted,
    onPortalMutedChange(listener) {
      mutedListeners.add(listener)
      return () => mutedListeners.delete(listener)
    },

    purchase: (offerId): Promise<PurchaseResult> => Promise.resolve({ outcome: 'unavailable', offerId }),

    track: (event) => sdk.track?.(event),
  }
}
