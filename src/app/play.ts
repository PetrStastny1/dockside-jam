// One level in play: the game screen (WP05) joined to the meta session and the shell windows. It starts the attempt,
// marks it played, pays boosters only when they were applied, sends the win or the chosen loss to the meta layer once
// and leads from the result to the next screen (BRIEF §3, §7, §10).

import { campaignLevelNumber, levelKey } from '../content/load.ts'
import { BOOSTER_IDS, type BoosterId, type Content, type Level, type Port } from '../content/types.ts'
import { canAddSpace, canShuffle, canUndo, leftHasPriority, queueOccupancy } from '../game/logic/game.ts'
import type { Game } from '../game/logic/types.ts'
import { vehicleTypeFor } from '../game/meta/collections.ts'
import { dailyTasksView } from '../game/meta/tasks.ts'
import type { IntroId, WinSummary } from '../game/meta/types.ts'
import { upgradeView } from '../game/meta/upgrades.ts'
import { mountRotatePrompt } from '../ui/game/rotatePrompt.ts'
import { mountGameScreen, type BoosterCounts, type Lesson, type ScreenFeedback } from '../ui/game/screen.ts'
import { openConfirm } from '../ui/confirm.ts'
import { equippedLook } from '../ui/looks.ts'
import { openPauseWindow } from '../ui/pause.ts'
import { openBoosterWindow, openLossWindow, openWinWindow, type LossView, type WinNext } from '../ui/results.ts'
import { openUnlockWindow } from '../ui/rewards.ts'
import type { ShellWindow } from '../ui/windows.ts'
import type { Shell, Unlock, WindowStep } from './shell.ts'

/** The tip "Left ferry first" is repeated once from this campaign level on (BRIEF §6). */
const REMIND_PRIORITY_FROM = 3
/** The three basic lessons of the first port, on its levels 1–3 (BRIEF §6). */
const BASIC_LESSONS: readonly Lesson[] = ['direction', 'queue', 'lastSpace']

// Whether the priority tip was shown in this visit. The profile has no field for it, so it shows once per visit.
let priorityReminded = false

function lessonFor(content: Content, port: Port, levelNumber: number): Lesson | null {
  if (content.ports[0].port.id === port.id && levelNumber <= BASIC_LESSONS.length) return BASIC_LESSONS[levelNumber - 1]
  return levelNumber === 1 ? port.newMechanic : null
}

export interface LevelPlay {
  readonly portId: string
  readonly levelNumber: number
  /** A window is over the game: animation paused, input locked. */
  setCovered(covered: boolean): void
  /** The attempt is on screen and not finished: gameplay for the portal (BRIEF §12). */
  readonly active: boolean
  /** The rotate prompt is showing; it stays on top, so no window of the shell may open until it is gone. */
  readonly rotating: boolean
  /** Leaves the running attempt the way the pause Home does: a played attempt asks first, then it is abandoned. */
  requestLeave(): void
  destroy(): void
}

export interface LevelPlayOptions {
  port: Port
  level: Level
  levelNumber: number
  /** Number of this attempt in the visit, part of the `sourceId` of a rewarded video. */
  attempt: number
  /** Milliseconds of active play in this attempt so far (BRIEF §13). */
  activeTime(): number
  /** The game was covered or uncovered by its own Schedule or the rotate prompt; the shell updates gameplay for the portal and opens windows that waited behind the prompt. */
  activeChanged(): void
  feedback?(event: ScreenFeedback): void
}

export function startLevelPlay(shell: Shell, root: HTMLElement, { port, level, levelNumber, attempt, activeTime, activeChanged, feedback }: LevelPlayOptions): LevelPlay {
  const { content, session } = shell
  const { economy } = content
  const campaignNumber = campaignLevelNumber(content, port.id, levelNumber)
  const sourceId = `attempt:${levelKey(port.id, levelNumber)}:${attempt}`
  const remindPriority = !priorityReminded && campaignNumber >= REMIND_PRIORITY_FROM
  let boostersUsed = 0
  let giftsUsed = 0
  const videos: Record<BoosterId | 'total', number> = { total: 0, undo: 0, shuffle: 0, space: 0 }
  /** Boosters a completed video paid for that did not apply (a failed shuffle): the next tap uses them without a video. */
  const videoCredits = new Set<BoosterId>()
  let covered = false
  /** The screen's Schedule is open: an interruption like a window (BRIEF §12). */
  let scheduleOpen = false
  const key = levelKey(port.id, levelNumber)
  const lesson = lessonFor(content, port, levelNumber)

  /** Runs a meta action and reports a changed streak with its sound (BRIEF §8, §13). */
  function withStreak<T>(action: () => T): T {
    const before = session.profile.streak
    const result = action()
    const after = session.profile.streak
    if (after !== before) {
      shell.track('streak_changed', { level: key, streak: after })
      shell.cue(after > before ? 'streakUp' : 'streakLost')
    }
    return result
  }

  withStreak(() => shell.commit(session.startAttempt(port.id, levelNumber)))
  shell.track('level_start', { level: key, attempt })
  if (lesson) shell.track('tutorial_hint', { level: key, hint: lesson })

  const counts = (): BoosterCounts => {
    const { profile } = session
    const entries = BOOSTER_IDS.map((id) => [id, { gift: profile.attempt?.gifts[id] ?? 0, stock: profile.boosters[id] }])
    return Object.fromEntries(entries) as BoosterCounts
  }
  const profile = session.profile
  const screen = mountGameScreen(
    root,
    {
      port,
      level,
      levelNumber: campaignNumber,
      spaceLimit: economy.attempt.spacePerAttempt,
      language: shell.language,
      skin: equippedLook(shell),
      vehicleTypes: level.cars.map((car, carId) => vehicleTypeFor(profile, content, car[4], campaignNumber, carId)),
      upgrades: port.upgrades.slice(0, profile.upgrades[port.id] ?? 0).map((upgrade) => upgrade.id),
      boosters: counts(),
      coins: profile.coins,
      reducedMotion: false,
      lesson,
      remindPriority,
    },
    {
      exitAccepted(game) {
        if (!session.profile.attempt?.played) shell.commit(session.markAttemptPlayed())
        if (remindPriority && !priorityReminded && leftHasPriority(game)) {
          priorityReminded = true
          shell.track('tutorial_hint', { level: key, hint: 'priority' })
        }
      },
      boosterRequested: (id) => requestBooster(id),
      scheduleOpened() {
        scheduleOpen = true
        shell.track('schedule_open', { level: key })
        activeChanged()
      },
      scheduleClosed() {
        scheduleOpen = false
        activeChanged()
      },
      pauseRequested() {
        if (!covered && !rotate.shown) openPauseWindow(shell, { resume() {}, restart: requestRestart, home: requestLeave })
      },
      attemptEnded({ status, game }) {
        if (status.phase === 'won') showWin(game)
        else showLoss(game)
      },
      feedback,
    },
  )

  // A phone held in landscape with a low window shows the rotate prompt: the level stands as under a window and goes on
  // by itself after turning, unless a window (the pause menu) still covers it.
  const rotate = mountRotatePrompt(root, shell.t, () => {
    hold()
    activeChanged()
  })
  function hold() {
    const held = covered || rotate.shown
    if (held) screen.pause()
    else screen.resume()
    screen.setInputLocked(held)
  }

  const sync = () => {
    screen.setBoosters(counts())
    screen.setCoins(session.profile.coins)
  }

  const videoAllowed = (id: BoosterId) =>
    shell.videoAvailable() &&
    videos.total < economy.attempt.rewardedVideosPerAttempt &&
    videos[id] < economy.attempt.rewardedVideosPerBooster

  // ---------------------------------------------------------------------------------------------------------------
  // Boosters: the screen applies them, the meta layer is paid only for one that was applied.

  async function applyBooster(id: BoosterId, payment: 'owned' | 'coins' | 'video') {
    const applied = id === 'undo' ? screen.undo() : id === 'space' ? screen.addSpace() : (await screen.shuffle()) === 'shuffled'
    if (payment === 'video') {
      if (applied) videoCredits.delete(id)
      else videoCredits.add(id)
    }
    if (applied) {
      const paidWith = payment === 'video' ? 'video' : shell.commit(session.useBooster(id, payment === 'coins'))
      if (paidWith === 'gift') giftsUsed++
      else boostersUsed++
      shell.track('booster_used', { level: key, booster: id, payment: paidWith })
      sync()
    }
    showLoss(screen.game)
  }

  function requestBooster(id: BoosterId) {
    if (videoCredits.has(id)) {
      void applyBooster(id, 'video')
      return
    }
    const owned = counts()[id]
    if (owned.gift + owned.stock > 0) {
      void applyBooster(id, 'owned')
      return
    }
    openBoosterWindow(shell, {
      id,
      price: economy.boosterPrices[id],
      video: videoAllowed(id),
      buy(window) {
        window.close()
        void applyBooster(id, 'coins')
      },
      async watch(window) {
        if (!(await shell.requestVideo('booster', sourceId))) return
        videos.total++
        videos[id]++
        window.close()
        await applyBooster(id, 'video')
      },
      close(window) {
        window.close()
        showLoss(screen.game)
      },
      home: requestLeave,
    })
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Leaving and restarting: a played attempt asks first (BRIEF §10 "Navigace").

  function requestLeave() {
    if (!session.profile.attempt?.played) return leave()
    openConfirm(shell, {
      name: 'confirm-leave',
      title: shell.t('shell.confirm.leaveTitle'),
      text: shell.t('shell.confirm.leaveText'),
      confirmLabel: shell.t('shell.confirm.leave'),
      stayLabel: shell.t('shell.confirm.stay'),
      onConfirm: leave,
    })
  }

  function leave() {
    shell.track('level_exit', { level: key, attempt, activeMs: activeTime() })
    withStreak(() => shell.commit(session.abandonAttempt()))
    shell.goHome()
  }

  function requestRestart() {
    if (!session.profile.attempt?.played) return shell.play(port.id, levelNumber)
    openConfirm(shell, {
      name: 'confirm-restart',
      title: shell.t('shell.confirm.restartTitle'),
      text: shell.t('shell.confirm.restartText'),
      confirmLabel: shell.t('shell.confirm.restart'),
      stayLabel: shell.t('shell.confirm.stay'),
      onConfirm: () => shell.play(port.id, levelNumber),
      onHome: requestLeave,
    })
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Results

  const resultOf = (game: Game, won: boolean) => ({
    portId: port.id,
    levelNumber,
    won,
    boostersUsed,
    giftsUsed,
    queuePeak: game.peakOccupancy,
    // A level without solver metrics (the hand-made first levels) has no stricter goal than its own peak.
    targetOccupancy: level.metrics?.targetOccupancy ?? game.peakOccupancy,
    cars: level.cars.length,
    ferries: level.berths[0].length + level.berths[1].length,
  })

  function showWin(game: Game) {
    const weeklyBefore = session.profile.weekly.progress
    const summary = withStreak(() => shell.commit(session.finishAttempt(resultOf(game, true))))
    if (summary === 'rejected' || summary === null) {
      // The result was not accepted (no attempt of this level was running), so there is nothing new to show.
      shell.openMap(port.id)
      return
    }
    trackWin(game, summary, weeklyBefore)
    if (summary.stamp) shell.cue('stamp')
    const stamp: Unlock[] = summary.stamp ? [{ kind: 'stamp', portId: port.id }] : []
    const collection: Unlock[] = [
      ...summary.vehiclesUnlocked.map((id) => ({ kind: 'vehicle', id }) as const),
      ...summary.skinsUnlocked.map((id) => ({ kind: 'skin', id }) as const),
    ]
    shell.queueUnlocks([...collection, ...stamp])
    // The coins of the win count up in the top bar while the result window opens over it.
    screen.countCoins(session.profile.coins)

    // The first look at a meta feature, at the moment it first appears (BRIEF §6).
    const { profile, now } = session
    const appeared: Record<Exclude<IntroId, 'login'>, boolean> = {
      streak: summary.streak > 0,
      chest: summary.chests.length > 0,
      upgrade: upgradeView(profile, content, port.id).next?.winsMet === true,
      dailyTasks: dailyTasksView(profile, content, now()) !== null,
    }
    const intros = (Object.keys(appeared) as (keyof typeof appeared)[]).filter((id) => appeared[id] && !profile.introsSeen.includes(id))

    // Only the result first; once it is closed, whichever way, the chests, news and introductions follow one by one,
    // and then the way the player chose, through the interstitial (BRIEF revision 4. 12. 2026, §12).
    const next: WinNext = summary.portUnlocked ? 'sail' : levelNumber < content.levelsPerPort ? 'next' : 'map'
    let go: () => void
    shell.runSteps([
      (done) => {
        const window = openWinWindow(shell, port, summary, next, {
          next: () =>
            choose(() => {
              if (summary.portUnlocked) shell.openVoyage(port.id, summary.portUnlocked)
              else if (next === 'next') shell.play(port.id, levelNumber + 1)
              else shell.openMap(port.id)
            }),
          replay: () => choose(() => shell.play(port.id, levelNumber)),
          levels: () => choose(() => shell.openMap(port.id)),
          home: () => choose(() => shell.goHome()),
        })
        function choose(way: () => void) {
          go = way
          window.close()
          done()
        }
      },
      (done) =>
        shell.openChests(
          summary.chests.map(({ sourceId }) => sourceId),
          () => {
            screen.countCoins(session.profile.coins)
            done()
          },
        ),
      ...collection.map(shell.unlockStep),
      ...intros.map((id): WindowStep => (done) => openUnlockWindow(shell, { kind: 'intro', id }, done)),
      ...stamp.map(shell.unlockStep),
      (done) =>
        shell.leaveResult(() => {
          go()
          done()
        }),
    ])
  }

  function trackWin(game: Game, summary: WinSummary, weeklyBefore: number) {
    const { track } = shell
    track('level_win', { level: key, attempt, activeMs: activeTime(), queuePeak: game.peakOccupancy, boosters: boostersUsed + giftsUsed, stars: summary.stars })
    for (const chest of summary.chests) track('chest_created', { chest: chest.sourceId, kind: chest.kind })
    for (const task of summary.tasksCompleted) track('daily_reward', { task: task.task, coins: task.coins })
    const weekly = session.profile.weekly
    if (weekly.progress !== weeklyBefore) track('weekly_progress', { progress: weekly.progress })
    if (summary.weeklyCompleted) track('weekly_done', { challenge: summary.weeklyCompleted })
    if (summary.stamp) track('stamp_earned', { port: port.id, gold: false })
    if (summary.goldStampCoins !== null) track('stamp_earned', { port: port.id, gold: true, coins: summary.goldStampCoins })
    for (const vehicle of summary.vehiclesUnlocked) track('vehicle_unlocked', { vehicle })
    for (const skin of summary.skinsUnlocked) track('skin_unlocked', { skin })
    if (summary.portUnlocked) track('port_unlocked', { port: summary.portUnlocked })
  }

  function lossView(game: Game, reason: LossView['reason']): LossView {
    const owned = counts()
    const { used, capacity } = queueOccupancy(game)
    const usable: Record<BoosterId, boolean> = { undo: canUndo(game), space: canAddSpace(game), shuffle: canShuffle(game) }
    return {
      reason,
      used,
      capacity,
      streak: session.profile.streak,
      boosters: BOOSTER_IDS.filter((id) => usable[id]).map((id) => ({ id, owned: owned[id].gift + owned[id].stock, price: economy.boosterPrices[id] })),
      video: usable.space && videoAllowed('space'),
    }
  }

  let lossWindow: ShellWindow | null = null
  let lossWaiting = false
  function showLoss(game: Game) {
    const { status } = game
    if (status.phase !== 'lost' || lossWaiting || lossWindow?.dialog.isConnected) return
    const closeWith = (go: () => void) => {
      // The loss counts only now that the player chose how to go on (BRIEF §7 "Série výher").
      shell.track('level_loss', {
        level: key,
        attempt,
        activeMs: activeTime(),
        queuePeak: screen.game.peakOccupancy,
        boosters: boostersUsed + giftsUsed,
        reason: status.reason,
      })
      withStreak(() => shell.commit(session.finishAttempt(resultOf(screen.game, false))))
      shell.leaveResult(go)
    }
    lossWaiting = true
    shell.runSteps([
      (done) => {
        lossWaiting = false
        lossWindow = openLossWindow(shell, lossView(game, status.reason), {
          retry: () => closeWith(() => shell.play(port.id, levelNumber)),
          levels: () => closeWith(() => shell.openMap(port.id)),
          home: () => closeWith(() => shell.goHome()),
          booster(id) {
            lossWindow?.close()
            requestBooster(id)
          },
          async continueWithVideo() {
            if (!(await shell.requestVideo('continue', sourceId))) return
            videos.total++
            videos.space++
            boostersUsed++
            lossWindow?.close()
            screen.addSpace()
            showLoss(screen.game)
          },
        })
        done()
      },
    ])
  }

  return {
    portId: port.id,
    levelNumber,
    get active() {
      return !covered && !scheduleOpen && !rotate.shown && screen.game.status.phase === 'playing'
    },
    get rotating() {
      return rotate.shown
    },
    setCovered(next) {
      covered = next
      hold()
    },
    requestLeave,
    destroy() {
      rotate.destroy()
      screen.destroy()
    },
  }
}
