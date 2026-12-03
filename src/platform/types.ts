// Contract between the game and the portal adapters (BRIEF §12, §13). Owned by WP01; the adapters are WP07.
// The game talks only to this interface, never to a portal SDK.

import type { OfferId } from '../content/types.ts'

export type PlatformId = 'local' | 'poki' | 'crazygames'

/**
 * Raw key-value persistence (localStorage, later a portal data module). Both methods throw when the storage is
 * unavailable or full; the profile layer keeps the profile in memory and tells the player changes may be lost.
 */
export interface KeyValueStore {
  read(key: string): string | null
  write(key: string, value: string): void
}

/** Where a rewarded video was offered (BRIEF §12 table). */
export type RewardedPlacement = 'continue' | 'booster' | 'chest' | 'login'

export interface RewardedRequest {
  /** Unique per request, made by the game. A result is matched to it. */
  requestId: string
  /** `sourceId` of the attempt, chest or login day the reward goes to. */
  sourceId: string
  placement: RewardedPlacement
}

/**
 * `completed`: the player watched to the end, the only outcome that grants the reward.
 * `skipped`: closed early. `error`: the SDK failed or showed nothing. `unavailable`: no video could be requested.
 * `busy`: an earlier request has not settled yet, so this one was refused without asking the SDK.
 */
export type RewardedOutcome = 'completed' | 'skipped' | 'error' | 'unavailable' | 'busy'

export interface RewardedResult {
  requestId: string
  sourceId: string
  outcome: RewardedOutcome
}

/** Ad state the game reacts to: it mutes all audio while an ad actually plays and locks input until it ends. */
export type AdPlayback = 'started' | 'ended'

/** Outcome of a paid offer. Not used in v1: every offer is hidden and `purchase` resolves `unavailable`. */
export type PurchaseResult =
  | { outcome: 'completed'; offerId: OfferId; transactionId: string }
  | { outcome: 'cancelled' | 'unavailable' | 'error'; offerId: OfferId }

/** Internal measurement events of BRIEF §13. No personal data; adapters map them to portal events where possible. */
export type AnalyticsEventName =
  | 'level_start'
  | 'level_win'
  | 'level_loss'
  | 'level_retry'
  | 'level_exit'
  | 'schedule_open'
  | 'tutorial_hint'
  | 'booster_used'
  | 'ad_request'
  | 'ad_outcome'
  | 'ad_reward'
  | 'streak_changed'
  | 'chest_created'
  | 'chest_opened'
  | 'login_reward'
  | 'weekly_progress'
  | 'weekly_done'
  | 'vehicle_unlocked'
  | 'offer_granted'
  | 'port_unlocked'
  | 'upgrade_bought'
  | 'stamp_earned'
  | 'skin_unlocked'
  | 'skin_equipped'
  | 'daily_reward'

export interface AnalyticsEvent {
  name: AnalyticsEventName
  /** Game IDs, counts and flags only, e.g. `{ level: 'venice:17', queuePeak: 4, boosters: 1 }`. */
  fields: Record<string, string | number | boolean>
}

export interface PlatformAdapter {
  readonly id: PlatformId
  readonly store: KeyValueStore

  /**
   * Loads and starts the SDK and reports that loading began. Resolves even when the SDK is blocked or does not
   * answer in time; the game then runs without ads. The main screen never waits for it.
   */
  init(): Promise<void>
  /** The game's basic data is loaded and the first screen is usable. */
  loadingFinished(): void

  /**
   * The player is actively playing a level. Sent only after the player entered the game; a repeated call without
   * `gameplayStop` in between is merged, and nothing is sent to the SDK while an ad runs.
   */
  gameplayStart(): void
  /** Pause, result, leaving the level, the schedule and other windows, and any ad request stop gameplay. */
  gameplayStop(): void

  /**
   * Interstitial on a transition away from a level result (BRIEF §12). The portal decides whether an ad plays.
   * Resolves when the break is over, whether it played, failed or was skipped; failures are never shown.
   */
  commercialBreak(): Promise<void>

  /** Known up front. When false, video buttons are hidden and only the coin path remains. */
  rewardedAvailable(): boolean
  /**
   * Requests a rewarded video. Resolves exactly once per request; late or repeated SDK signals of a settled
   * request are dropped. A request made while another is open resolves `busy` at once.
   */
  rewardedBreak(request: RewardedRequest): Promise<RewardedResult>

  /** The portal forbids ads in this session (or an ad blocker is known); video buttons stay hidden. */
  adsBlocked(): boolean
  /** Called when an ad actually starts or ends playing. Returns a function that removes the listener. */
  onAdPlayback(listener: (playback: AdPlayback) => void): () => void

  /** The portal asks the game to mute all audio, with priority over the game's own settings. */
  portalMuted(): boolean
  /** Called only when `portalMuted()` changes. Returns a function that removes the listener. */
  onPortalMutedChange(listener: (muted: boolean) => void): () => void

  /**
   * Prepared for paid offers (BRIEF §12). On `completed` the caller applies the offer's grant with
   * `sourceId` `offer:<offerId>:<transactionId>`. In v1 every adapter resolves `unavailable`.
   */
  purchase(offerId: OfferId): Promise<PurchaseResult>

  track(event: AnalyticsEvent): void
}
