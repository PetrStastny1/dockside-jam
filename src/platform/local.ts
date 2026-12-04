// Local adapter (BRIEF §12): no SDK. Normally video is unavailable and an interstitial is only recorded.
// `?ads=test` simulates ads with a 1 s "Ad" overlay; `&adResult=` picks what a rewarded video does.

import type { Language } from '../content/types.ts'
import { createTranslator } from '../i18n/index.ts'
import { createPortalAdapter, type PortalSdk, type SdkAdOutcome } from './portalAdapter.ts'
import type { AnalyticsEvent, KeyValueStore, PlatformAdapter } from './types.ts'

export const LOCAL_AD_RESULTS = ['completed', 'skipped', 'error', 'duplicate', 'unavailable'] as const
export type LocalAdResult = (typeof LOCAL_AD_RESULTS)[number]

export type LocalMode = { kind: 'plain' } | { kind: 'test'; rewarded: LocalAdResult }

/** `?ads=test` turns the simulation on; `adResult` defaults to `completed`, an unknown value falls back to it. */
export function parseLocalMode(search: string): LocalMode {
  const params = new URLSearchParams(search)
  if (params.get('ads') !== 'test') return { kind: 'plain' }
  const requested = params.get('adResult')
  const rewarded = LOCAL_AD_RESULTS.find((result) => result === requested) ?? 'completed'
  return { kind: 'test', rewarded }
}

export const DIAGNOSTICS_LIMIT = 500
export const TEST_AD_DURATION_MS = 1000

export interface LocalDiagnostics {
  /** The last 500 measurement events, no personal data. */
  events: AnalyticsEvent[]
  /** Every ad signal the local SDK sent, including duplicates. `recorded`: plain mode, nothing was shown. */
  ads: { kind: 'midgame' | 'rewarded'; result: SdkAdOutcome | 'recorded' }[]
  /** `loadingFinished`, `gameplayStart` and `gameplayStop` as the SDK received them. */
  sdkCalls: string[]
}

export interface LocalAdapter extends PlatformAdapter {
  readonly mode: LocalMode
  readonly diagnostics: LocalDiagnostics
}

export interface LocalAdapterOptions {
  store: KeyValueStore
  mode: LocalMode
  language: Language
  adDurationMs?: number
  /** Where the overlay goes; the page body by default. */
  host?: HTMLElement
}

function pushLimited<T>(list: T[], item: T): void {
  list.push(item)
  if (list.length > DIAGNOSTICS_LIMIT) list.shift()
}

function createOverlay(label: string): HTMLElement {
  const overlay = document.createElement('div')
  overlay.className = 'ad-overlay'
  overlay.setAttribute('role', 'status')
  overlay.textContent = label
  Object.assign(overlay.style, {
    position: 'fixed',
    inset: '0',
    zIndex: '1000',
    display: 'grid',
    placeItems: 'center',
    background: 'var(--color-scrim)',
    color: 'var(--color-panel-text)',
    fontSize: '2rem',
    fontWeight: '700',
  })
  return overlay
}

export function createLocalAdapter(options: LocalAdapterOptions): LocalAdapter {
  const { mode } = options
  const t = createTranslator(options.language)
  const diagnostics: LocalDiagnostics = { events: [], ads: [], sdkCalls: [] }
  const duration = options.adDurationMs ?? TEST_AD_DURATION_MS

  const sdk: PortalSdk = {
    init: () =>
      Promise.resolve({
        adsBlocked: false,
        rewardedSupported: mode.kind === 'test' && mode.rewarded !== 'unavailable',
        portalMuted: false,
      }),
    loadingFinished: () => pushLimited(diagnostics.sdkCalls, 'loadingFinished'),
    gameplayStart: () => pushLimited(diagnostics.sdkCalls, 'gameplayStart'),
    gameplayStop: () => pushLimited(diagnostics.sdkCalls, 'gameplayStop'),
    requestAd(kind, hooks) {
      if (mode.kind === 'plain') {
        pushLimited(diagnostics.ads, { kind, result: 'recorded' })
        hooks.finished('completed')
        return
      }
      const signal = (result: SdkAdOutcome) => {
        pushLimited(diagnostics.ads, { kind, result })
        hooks.finished(result)
      }
      const overlay = createOverlay(t('platform.ad.label'))
      ;(options.host ?? document.body).append(overlay)
      hooks.started()
      setTimeout(() => {
        overlay.remove()
        if (kind === 'midgame') return signal('completed')
        if (mode.rewarded === 'duplicate') {
          signal('completed')
          setTimeout(() => signal('completed'), 0)
          return
        }
        signal(mode.rewarded === 'unavailable' ? 'error' : mode.rewarded)
      }, duration)
    },
    track: (event) => pushLimited(diagnostics.events, event),
  }

  return {
    ...createPortalAdapter({ id: 'local', store: options.store, sdk }),
    mode,
    diagnostics,
  }
}
