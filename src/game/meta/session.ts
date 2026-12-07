// The profile in memory and its storage. Every action changes a copy of the profile and saves it as one
// transaction; an action that throws leaves the profile untouched. A failed save keeps the change in memory and
// reports it, so the shell can warn that progress may be lost after a reload. Another tab may have saved since this
// session last read or wrote the store, and the `storage` event that says so is not guaranteed to arrive first, so
// every action starts from the stored profile whenever it differs from the one this session last saw.

import type { BoosterId, Content, OfferId, VehicleTypeId } from '../../content/types.ts'
import type { KeyValueStore } from '../../platform/types.ts'
import { abandonAttempt, finishAttempt, markAttemptPlayed, startAttempt, useBooster } from './attempt.ts'
import { collectChest } from './chests.ts'
import { buyGoldSkin, buyPortSkin, equipSkin, setVehicleEnabled } from './collections.ts'
import { claimLogin } from './login.ts'
import { applyOffer, interstitialRequested } from './offers.ts'
import { readProfile, type LoadProblem } from './profile.ts'
import { PROFILE_KEY, type AttemptResult, type Clock, type IntroId, type Profile, type Settings } from './types.ts'
import { buyUpgrade } from './upgrades.ts'

/** Result of an action and whether the profile reached the store. */
export interface Committed<T> {
  result: T
  saved: boolean
}

export interface MetaSessionOptions {
  content: Content
  store: KeyValueStore
  clock: Clock
}

/** A clock the app sets from `?now=` in development and test builds, and tests move freely. */
export function settableClock(start: number): Clock & { set(ms: number): void; advance(ms: number): void } {
  let current = start
  return {
    now: () => current,
    set: (ms) => {
      current = ms
    },
    advance: (ms) => {
      current += ms
    },
  }
}

export type MetaSession = ReturnType<typeof openMetaSession>

/**
 * Loads the profile (a new one on first start or when the stored one is unreadable) and closes an attempt left
 * open by a closed page as if the player had left it.
 */
export function openMetaSession({ content, store, clock }: MetaSessionOptions) {
  let stored: string | null = null
  let storageUnavailable = false
  try {
    stored = store.read(PROFILE_KEY)
  } catch {
    storageUnavailable = true
  }
  const loaded = readProfile(stored, content)
  const loadProblem: LoadProblem | 'storageUnavailable' | null = storageUnavailable ? 'storageUnavailable' : loaded.problem
  let profile = loaded.profile
  let saveFailed = false
  /** The stored text this session last read or wrote; anything else in the store was saved by another tab. */
  let lastSeen = stored

  /**
   * Continues from a profile another tab saved. This tab's running attempt stays, so its result lands on the newer
   * profile. A store that cannot be read, or a stored profile that cannot be used, leaves the one in memory, which the
   * next save writes back.
   */
  function adoptStored() {
    let current: string | null
    try {
      current = store.read(PROFILE_KEY)
    } catch {
      return
    }
    if (current === null || current === lastSeen) return
    lastSeen = current
    const loaded = readProfile(current, content)
    if (loaded.problem === null) profile = { ...loaded.profile, attempt: profile.attempt }
  }

  function commit<T>(change: (draft: Profile) => T): Committed<T> {
    adoptStored()
    const draft = structuredClone(profile)
    const result = change(draft)
    profile = draft
    const text = JSON.stringify(profile)
    try {
      store.write(PROFILE_KEY, text)
      lastSeen = text
      saveFailed = false
    } catch {
      saveFailed = true
    }
    return { result, saved: !saveFailed }
  }

  if (profile.attempt) commit(abandonAttempt)

  return {
    get profile(): Readonly<Profile> {
      return profile
    },
    /** Why the stored profile could not be used, or `null`. The game then runs on a new profile. */
    get loadProblem() {
      return loadProblem
    },
    /** The last save failed: changes are in memory only. */
    get saveFailed(): boolean {
      return saveFailed
    },
    now: () => clock.now(),

    /** Another tab saved the profile: show its progress now, not only at the next action. */
    reload: adoptStored,

    startAttempt: (portId: string, levelNumber: number) =>
      commit((draft) => startAttempt(draft, content, portId, levelNumber)),
    /** Call on the first accepted exit of an attempt; later calls do not save again. */
    markAttemptPlayed: (): Committed<boolean> =>
      profile.attempt && !profile.attempt.played ? commit(markAttemptPlayed) : { result: false, saved: !saveFailed },
    useBooster: (id: BoosterId, payWithCoins: boolean) => commit((draft) => useBooster(draft, content, id, payWithCoins)),
    finishAttempt: (result: AttemptResult) => commit((draft) => finishAttempt(draft, content, result, clock.now())),
    /** Restart or leaving the level. */
    abandonAttempt: () => commit(abandonAttempt),

    collectChest: (sourceId: string, double: boolean) => commit((draft) => collectChest(draft, sourceId, double)),
    claimLogin: (double: boolean) => commit((draft) => claimLogin(draft, content, clock.now(), double)),

    buyUpgrade: (portId: string) => commit((draft) => buyUpgrade(draft, content, portId)),
    buyPortSkin: (portId: string) => commit((draft) => buyPortSkin(draft, content, portId)),
    buyGoldSkin: (portId: string) => commit((draft) => buyGoldSkin(draft, content, portId)),
    equipSkin: (skin: string, gold: boolean) => commit((draft) => equipSkin(draft, skin, gold)),
    setVehicleEnabled: (id: VehicleTypeId, enabled: boolean) =>
      commit((draft) => setVehicleEnabled(draft, content, id, enabled)),

    applyOffer: (id: OfferId, transactionId: string) =>
      commit((draft) => applyOffer(draft, content.economy, id, transactionId)),
    interstitialRequested: () => commit(interstitialRequested),

    updateSettings: (settings: Partial<Settings>) =>
      commit((draft) => {
        draft.settings = { ...draft.settings, ...settings }
      }),
    markIntroSeen: (id: IntroId) =>
      commit((draft) => {
        if (!draft.introsSeen.includes(id)) draft.introsSeen.push(id)
      }),
  }
}
