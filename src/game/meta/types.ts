// Contract of the meta layer (BRIEF §7, §12, §14). Owned by WP03; the shell (WP06) and integration (WP08) read it.
// The profile is indexed by port ID and level key `<portId>:<n>`, never by position, so a port appended to the
// campaign changes nothing in a saved profile.

import type {
  Boosters,
  DailyTaskId,
  Entitlement,
  Grant,
  Language,
  VehicleTypeId,
  WeeklyChallengeId,
} from '../../content/types.ts'

export const PROFILE_KEY = 'dockside-jam.profile.v1'
export const PROFILE_VERSION = 1

/** Stars of a won level: 1 win, 2 win without booster, 3 also at the target queue peak (BRIEF §7). */
export type Stars = 1 | 2 | 3

export interface LevelRecord {
  /** Best rating so far. A level with a record is won; unlocking is derived from the records (linear). */
  stars: Stars
}

/** A chest waiting to be opened. Its grant is applied with its `sourceId` when collected. */
export interface Chest {
  sourceId: string
  kind: 'stars' | 'port' | 'weekly'
  grant: Grant
}

/** The attempt in progress, saved so a page closed mid-attempt counts as leaving it at the next start. */
export interface AttemptState {
  /** Level key `<portId>:<n>`. */
  level: string
  /** At least one exit was accepted; restarting or leaving then ends the streak. */
  played: boolean
  /** Streak gifts not used yet in this attempt. They expire with it. */
  gifts: Boosters
}

export interface LoginState {
  /** Login rewards claimed so far; the day of the cycle is `claims mod 7`, the first cycle is `claims < 7`. */
  claims: number
  /** UTC day number of the last claim. */
  lastDay: number | null
}

export interface DailyTasksState {
  /** Latest UTC day number seen by a win; an earlier date adds no progress. */
  day: number | null
  /** Progress of each slot's task of `day`, in the order of `economy.dailyTasks.slots`. */
  progress: number[]
  paid: boolean[]
  /** Level keys won on `day`, for "win different levels". */
  wonLevels: string[]
  /** Wins on `day` since the streak last broke, for "win levels in a row". */
  run: number
}

export interface WeeklyState {
  /** UTC day number of the Monday of the latest ISO week seen; an earlier week adds no progress. */
  weekStart: number | null
  progress: number
  done: boolean
}

export interface VehicleState {
  /** An `economy.vehicles` ID, as granted. */
  id: string
  enabled: boolean
}

export interface EquippedSkin {
  skin: string
  gold: boolean
}

export interface Settings {
  /** `null` until the player picks a language; the browser language is used then. */
  language: Language | null
  sound: boolean
  music: boolean
  vibration: boolean
}

/** Meta features introduced once with a one-sentence window (BRIEF §6). */
export const INTRO_IDS = ['streak', 'chest', 'upgrade', 'dailyTasks', 'login'] as const
export type IntroId = (typeof INTRO_IDS)[number]

/** `dockside-jam.profile.v1` (BRIEF §12 "Události portálu, ukládání"). */
export interface Profile {
  version: typeof PROFILE_VERSION
  /** Won levels by key `<portId>:<n>`. */
  levels: Record<string, LevelRecord>
  coins: number
  boosters: Boosters
  streak: number
  attempt: AttemptState | null
  /** Chests created but not opened yet, oldest first. */
  chests: Chest[]
  /** `sourceId` of every grant applied. */
  claimed: string[]
  /** Upgrades bought per port ID, bought in order. */
  upgrades: Record<string, number>
  /** Port IDs with the port stamp, in the order earned. */
  stamps: string[]
  goldStamps: string[]
  /** Owned ferry skin IDs. */
  skins: string[]
  /** Skin IDs whose gold variant is owned. */
  goldSkins: string[]
  equippedSkin: EquippedSkin
  /** Unlocked vehicle types in unlock order. Default types can never be switched off. */
  vehicles: VehicleState[]
  login: LoginState
  dailyTasks: DailyTasksState
  weekly: WeeklyState
  entitlements: Entitlement[]
  settings: Settings
  introsSeen: IntroId[]
  /** Level results since the last interstitial request; `null` before the first one. */
  resultsSinceInterstitial: number | null
}

/**
 * What the game reports when an attempt ends with a win, or with a loss the player closed by a choice
 * (Try again, Home, Map or the cross). Restarting or leaving an attempt is `abandonAttempt`.
 */
export interface AttemptResult {
  portId: string
  /** 1-based within the port. */
  levelNumber: number
  won: boolean
  /** Boosters used from the inventory, bought with coins or by video, +1 space included. They cap stars at 1. */
  boostersUsed: number
  /** Streak gifts used. They never lower the stars. */
  giftsUsed: number
  /** Highest number of waiting queue places taken after a move settled. */
  queuePeak: number
  /** `metrics.targetOccupancy` of the level: the 3-star goal. */
  targetOccupancy: number
  /** Cars and ferries of the level, counted for tasks only when the attempt is won. */
  cars: number
  ferries: number
}

export interface CompletedTask {
  slot: string
  task: DailyTaskId
  coins: number
}

/** Everything the win result screen shows, all already applied and saved together. */
export interface WinSummary {
  stars: Stars
  previousStars: Stars | null
  coins: number
  streak: number
  chests: Chest[]
  tasksCompleted: CompletedTask[]
  weeklyCompleted: WeeklyChallengeId | null
  stamp: boolean
  goldStampCoins: number | null
  vehiclesUnlocked: VehicleTypeId[]
  skinsUnlocked: string[]
  /** A port this win unlocked. */
  portUnlocked: string | null
}

/** Where a used booster came from. `unaffordable`: no gift, no stock and too few coins (or coins not allowed). */
export type BoosterUse = 'gift' | 'stock' | 'coins' | 'unaffordable'

export type PurchaseOutcome = 'bought' | 'unaffordable' | 'unavailable'

/** The only time source of the meta layer. The app passes the system clock or `settableClock` (`?now=`, tests). */
export interface Clock {
  now(): number
}
