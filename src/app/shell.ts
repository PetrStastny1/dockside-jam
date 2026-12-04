// What every shell screen and window gets from the app (src/app/app.ts): content, the meta session, the platform, the
// texts of the current language, the window stack and the navigation between screens (BRIEF §10).

import type { Content, Language } from '../content/types.ts'
import type { MetaCue } from '../game/feedback/cues.ts'
import type { Committed, MetaSession } from '../game/meta/session.ts'
import type { IntroId } from '../game/meta/types.ts'
import type { Translate } from '../i18n/index.ts'
import type { AnalyticsEvent, AnalyticsEventName, PlatformAdapter, RewardedPlacement } from '../platform/types.ts'
import type { ShellWindow, WindowOptions } from '../ui/windows.ts'

/** Something to show once in a "New" window after a result or on the home screen (BRIEF §10 "Odemčení"). */
export type Unlock =
  | { kind: 'vehicle'; id: string }
  | { kind: 'skin'; id: string }
  | { kind: 'stamp'; portId: string }
  | { kind: 'intro'; id: IntroId }

/** A step of a run of windows shown one after another; it calls `next` when its window is closed. */
export type WindowStep = (next: () => void) => void

export interface Shell {
  readonly content: Content
  readonly session: MetaSession
  readonly platform: PlatformAdapter
  readonly language: Language
  readonly t: Translate
  /** The system asks for reduced motion. */
  reducedMotion(): boolean

  /** Takes the result of a meta action; a failed save shows the warning that changes may be lost. */
  commit<T>(committed: Committed<T>): T
  /** Opens a window on top of the stack; over the game it pauses the game and locks its input. */
  open(options: WindowOptions): ShellWindow
  /**
   * Queues windows to show one after another: a step starts only when the one before it is done and no window is
   * open. Navigation (home, map, voyage, a level) drops the steps not started yet.
   */
  runSteps(steps: WindowStep[]): void
  /** "New" windows waiting to be shown (vehicle, skin, stamp); the ones not shown by a step wait for the home screen. */
  queueUnlocks(unlocks: Unlock[]): void
  /** Shows one waiting unlock, if it is still waiting. */
  unlockStep(unlock: Unlock): WindowStep

  /** Whether video buttons may be shown at all (BRIEF §12). */
  videoAvailable(): boolean
  /** Asks for a rewarded video after a tap; resolves `true` only when it was watched to the end. */
  requestVideo(placement: RewardedPlacement, sourceId: string): Promise<boolean>

  /** Sound and vibration of a meta moment outside the game screen (BRIEF §8). */
  cue(cue: MetaCue): void
  /** A measurement event of BRIEF §13: game IDs, counts and flags only. */
  track(name: AnalyticsEventName, fields?: AnalyticsEvent['fields']): void

  setLanguage(language: Language): void
  /** Sound, music or vibration changed in the settings. */
  settingsChanged(): void

  /**
   * Every way out of a level result goes through here (BRIEF §12): the place where the interstitial is requested
   * before `go` runs (WP08).
   */
  leaveResult(go: () => void): void

  goHome(): void
  /** The map; with `portId` that port is selected and its level list opened. */
  openMap(portId?: string): void
  /** The voyage to a port just unlocked; it ends on the map. */
  openVoyage(fromPortId: string, toPortId: string): void
  openHarbour(): void
  openLogbook(): void
  openSettings(): void
  openDailyTasks(): void
  openWeekly(): void
  /** Opens waiting chests one by one. */
  openChests(sourceIds: string[], done?: () => void): void
  /** Starts a level from the map, the home screen or a result. */
  play(portId: string, levelNumber: number): void
}
