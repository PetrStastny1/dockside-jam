// The application shell (BRIEF §10): the home screen or a level as the base, a stack of windows over it, the meta
// session behind every screen and the navigation between them. Sound and music join through `AppHooks`, ads through
// `leaveResult`, `requestVideo` and the platform adapter, see docs/plan/API.md "Shell (WP06)" and "Integrace (WP08)".

import '../ui/shell.css'
import { levelKey } from '../content/load.ts'
import type { Content, Language } from '../content/types.ts'
import type { MetaCue } from '../game/feedback/cues.ts'
import { loginOffer } from '../game/meta/login.ts'
import { shouldRequestInterstitial } from '../game/meta/offers.ts'
import { campaignPort } from '../game/meta/progress.ts'
import { openMetaSession, type Committed } from '../game/meta/session.ts'
import { PROFILE_KEY, type Clock, type Settings } from '../game/meta/types.ts'
import { chooseLanguage, createTranslator, type Translate } from '../i18n/index.ts'
import type { AnalyticsEvent, PlatformAdapter, RewardedPlacement } from '../platform/types.ts'
import type { ScreenFeedback } from '../ui/game/screen.ts'
import { openHarbourPage } from '../ui/harbour.ts'
import { renderHome } from '../ui/home.ts'
import { openLogbookPage } from '../ui/logbook.ts'
import { openMapPage } from '../ui/map.ts'
import { openChestWindows, openLoginWindow, openUnlockWindow } from '../ui/rewards.ts'
import { openSettingsWindow } from '../ui/settings.ts'
import { openDailyTasksWindow, openWeeklyWindow } from '../ui/tasks.ts'
import { openVoyagePage } from '../ui/voyage.ts'
import { openWindow, type ShellWindow, type WindowOptions } from '../ui/windows.ts'
import { startLevelPlay, type LevelPlay } from './play.ts'
import type { Shell, Unlock, WindowStep } from './shell.ts'

/** Where sound, music and other reactions join the shell (WP07 feedback, wired in src/main.ts). */
export interface AppHooks {
  /** Every game event as its animation starts, and refused taps. */
  feedback?(event: ScreenFeedback): void
  /** Meta moments outside the game screen: chest, stamp, unlock, upgrade, streak, a new port. */
  cue?(cue: MetaCue): void
  /** At start and whenever sound, music or vibration change. */
  settingsChanged?(settings: Readonly<Settings>): void
  /** The menu screens or a level are shown: menu or gameplay music (BRIEF §11). */
  sceneChanged?(scene: 'menu' | 'game'): void
}

export interface AppOptions {
  content: Content
  platform: PlatformAdapter
  clock: Clock
  /** `navigator.language`; a language chosen in the settings wins. */
  browserLanguage: string | undefined
  hooks?: AppHooks
}

export function startApp(root: HTMLElement, { content, platform, clock, browserLanguage, hooks = {} }: AppOptions): Shell {
  const session = openMetaSession({ content, store: platform.store, clock })
  let language: Language = chooseLanguage(session.profile.settings.language, browserLanguage)
  let translate = createTranslator(language)
  const t: Translate = (key, params) => translate(key, params)
  const reducedMotionQuery = matchMedia('(prefers-reduced-motion: reduce)')

  const base = document.createElement('div')
  base.className = 'app-base'
  root.replaceChildren(base)
  const windows: ShellWindow[] = []
  let home: { destroy(): void } | null = null
  let play: LevelPlay | null = null
  let attempts = 0
  let pendingUnlocks: Unlock[] = []
  /** Windows waiting for their turn: one runs at a time, and only while no other window is open. */
  let pendingSteps: WindowStep[] = []
  let stepRunning = false
  /** Bumped by navigation, so a step left behind by it cannot start the next one. */
  let stepsRound = 0
  let saveWarned = false
  let saveNoticeWaiting = false
  let loadNoticeShown = false
  let videoRequests = 0
  /** Ad requests not settled yet: input stays locked until each one ends (BRIEF §12). */
  let pendingAds = 0
  let gameplay = false
  let adPlaying = false
  /** Active play time of the level on screen: closed stretches and the start of the open one (BRIEF §13). */
  let activeMs = 0
  let activeSince: number | null = null
  let lastLevel: string | null = null

  function applyLanguage() {
    document.documentElement.lang = language
    document.title = t('common.gameTitle')
  }

  /** Windows over a level pause it and lock its input; the portal hears about active play (BRIEF §12). */
  function syncGame() {
    play?.setCovered(windows.length > 0 || adPlaying)
    const active = !adPlaying && (play?.active ?? false)
    if (active === gameplay) return
    gameplay = active
    if (active) {
      activeSince = performance.now()
      platform.gameplayStart()
    } else {
      activeMs += activeSince === null ? 0 : performance.now() - activeSince
      activeSince = null
      platform.gameplayStop()
    }
  }

  const activeTime = () => Math.round(activeMs + (activeSince === null ? 0 : performance.now() - activeSince))

  const adOpen = () => adPlaying || pendingAds > 0
  /** Where the focus was when an ad request locked the input; it comes back there afterwards. */
  let focusBeforeAd: HTMLElement | null = null

  function syncInput() {
    const locked = adOpen()
    if (locked === root.inert) return
    if (locked && document.activeElement instanceof HTMLElement) focusBeforeAd = document.activeElement
    // A modal dialog is not made inert by an inert ancestor, so each open window is locked on its own.
    root.inert = locked
    for (const window of windows) window.dialog.inert = locked
    if (!locked) {
      if (focusBeforeAd?.isConnected) focusBeforeAd.focus()
      focusBeforeAd = null
    }
  }

  /** Locks the input while an ad request is open; the lock ends however the request ends. */
  async function withAdRequest<T>(request: () => Promise<T>): Promise<T> {
    pendingAds += 1
    syncInput()
    try {
      return await request()
    } finally {
      pendingAds -= 1
      syncInput()
    }
  }

  /** The level on screen as a measurement field. */
  const levelField = (): AnalyticsEvent['fields'] => (play ? { level: levelKey(play.portId, play.levelNumber) } : {})

  function open(options: WindowOptions): ShellWindow {
    // `inert` stops clicks, but Esc still reaches a modal dialog: while an ad is asked for or plays, the cross, Esc and
    // Home of every window do nothing, so the request ends on the screen that made it (BRIEF §12).
    const { onClose, onHome } = options
    const guarded: WindowOptions = {
      ...options,
      onClose: () => {
        if (!adOpen()) onClose()
      },
      onHome: onHome && (() => {
        if (!adOpen()) onHome()
      }),
    }
    const opened = openWindow(root, () => ({ close: t('shell.common.close'), home: t('shell.common.home') }), guarded)
    const window: ShellWindow = {
      ...opened,
      close() {
        opened.close()
        windows.splice(windows.indexOf(window), 1)
        syncGame()
        nextStep()
      },
    }
    windows.push(window)
    window.dialog.inert = adOpen()
    syncGame()
    return window
  }

  /** Navigation: the open windows go and the waiting ones are dropped (waiting chests and news wait in the profile). */
  function closeWindows() {
    pendingSteps = []
    saveNoticeWaiting = false
    stepRunning = false
    stepsRound += 1
    while (windows.length > 0) windows[windows.length - 1].close()
  }

  /**
   * The warning about saving comes right after the window the failed action opens (a result first), ahead of the
   * windows waiting after it, so the action finishes before it is queued.
   */
  function saveNotice() {
    if (saveNoticeWaiting) return
    saveNoticeWaiting = true
    queueMicrotask(() => {
      if (!saveNoticeWaiting) return
      pendingSteps.unshift((next) => {
        saveNoticeWaiting = false
        saveWarned = true
        notice(t('shell.meta.saveFailed'), next)
      })
      nextStep()
    })
  }

  function notice(text: string, done: () => void) {
    const window = open({
      name: 'notice',
      title: () => t('shell.notice.title'),
      render(body) {
        body.innerHTML = `<p class="window-text" role="alert">${text}</p>
          <div class="window-actions"><button type="button" class="button-primary" data-action="continue">${t('shell.common.continue')}</button></div>`
        body.querySelector('[data-action="continue"]')?.addEventListener('click', finish)
      },
      onClose: () => finish(),
      onHome: () => shell.goHome(),
    })
    function finish() {
      window.close()
      done()
    }
  }

  /**
   * A failed video is told inside the window that asked for it (its status line), so no second window opens over a
   * chest or a result. The asking window redraws once this answer returns, so the text is set after that.
   */
  function videoFailed() {
    const asking = windows[windows.length - 1]
    if (!asking?.body.querySelector('.video-wait')) return notice(t('shell.common.videoFailed'), () => {})
    setTimeout(() => {
      const status = asking.body.querySelector('.video-wait')
      if (status) status.textContent = t('shell.common.videoFailed')
    })
  }

  // Never two windows over each other (BRIEF revision 4. 12. 2026): a step opens its window only when nothing else is
  // open. Windows a player opens from a window (confirmations, Settings from the pause) open directly over it.
  function runSteps(steps: WindowStep[]) {
    pendingSteps.push(...steps)
    nextStep()
  }

  function nextStep() {
    if (stepRunning || play?.rotating || windows.some((window) => window.dialog.dataset.kind === 'window')) return
    const step = pendingSteps.shift()
    if (!step) return
    stepRunning = true
    const round = stepsRound
    let finished = false
    step(() => {
      if (finished || round !== stepsRound) return
      finished = true
      stepRunning = false
      nextStep()
    })
  }

  /** The "New" window of a waiting unlock; it leaves the waiting list as it opens, so the unshown ones stay for home. */
  function unlockStep(unlock: Unlock): WindowStep {
    return (next) => {
      if (!pendingUnlocks.includes(unlock)) return next()
      pendingUnlocks = pendingUnlocks.filter((waiting) => waiting !== unlock)
      openUnlockWindow(shell, unlock, next)
    }
  }

  function activeChanged() {
    syncGame()
    nextStep()
  }

  function endPlay() {
    play?.destroy()
    play = null
    syncGame()
  }

  function showHome() {
    home?.destroy()
    home = renderHome(shell, base)
  }

  /** The home screen under the menu pages; a level in play is closed first (its attempt is already settled). */
  function homeBase() {
    if (play) endPlay()
    if (!home) showHome()
    hooks.sceneChanged?.('menu')
  }

  /** Windows the home screen shows on arrival, in this order (BRIEF §7 "7denní přihlašovací odměna"). */
  function homeSteps(): WindowStep[] {
    const steps: WindowStep[] = []
    if (session.loadProblem && !loadNoticeShown) {
      steps.push((next) => {
        loadNoticeShown = true
        notice(t('shell.meta.loadFailed'), next)
      })
    }
    if (loginOffer(session.profile, content, session.now())) {
      if (!session.profile.introsSeen.includes('login')) steps.push((next) => openUnlockWindow(shell, { kind: 'intro', id: 'login' }, next))
      steps.push((next) => openLoginWindow(shell, next))
    }
    steps.push((next) => openChestWindows(shell, session.profile.chests.map(({ sourceId }) => sourceId), next))
    steps.push(...pendingUnlocks.map(unlockStep))
    // Rewards taken in the windows change the coins and badges behind them.
    steps.push((next) => {
      if (play || windows.length > 0) return next()
      showHome()
      next()
    })
    return steps
  }

  async function startLevel(portId: string, levelNumber: number) {
    closeWindows()
    const { port } = campaignPort(content, portId)
    // A missing or broken level file shows the retry window; the error still reaches the console.
    const level = await content.loadLevel(portId, levelNumber).catch((error: unknown) => {
      showLevelError(portId, levelNumber)
      throw error
    })
    home?.destroy()
    home = null
    if (play) endPlay()
    attempts += 1
    const key = levelKey(portId, levelNumber)
    if (lastLevel === key) shell.track('level_retry', { level: key, attempt: attempts })
    lastLevel = key
    activeMs = 0
    play = startLevelPlay(shell, base, { port, level, levelNumber, attempt: attempts, activeTime, activeChanged, feedback: hooks.feedback })
    hooks.sceneChanged?.('game')
    syncGame()
  }

  function showLevelError(portId: string, levelNumber: number) {
    const window = open({
      name: 'load-error',
      title: () => t('common.gameTitle'),
      render(body) {
        body.innerHTML = `<p class="window-text" role="alert">${t('common.loadFailed')}</p>
          <div class="window-actions"><button type="button" class="button-primary" data-action="retry">${t('common.retry')}</button></div>`
        body.querySelector('[data-action="retry"]')?.addEventListener('click', () => shell.play(portId, levelNumber))
      },
      onClose: () => window.close(),
      onHome: () => shell.goHome(),
    })
  }

  const shell: Shell = {
    content,
    session,
    platform,
    get language() {
      return language
    },
    t,
    reducedMotion: () => reducedMotionQuery.matches,

    commit<T>(committed: Committed<T>): T {
      if (committed.saved) saveWarned = false
      else if (!saveWarned) saveNotice()
      return committed.result
    },
    open,
    runSteps,
    queueUnlocks(unlocks) {
      pendingUnlocks.push(...unlocks)
    },
    unlockStep,

    videoAvailable: () => platform.rewardedAvailable() && !platform.adsBlocked(),
    async requestVideo(placement: RewardedPlacement, sourceId: string) {
      if (!shell.videoAvailable()) return false
      videoRequests += 1
      const fields = { kind: 'rewarded', placement, ...levelField() }
      shell.track('ad_request', fields)
      // Input waits for the final result of the request (BRIEF §10 "Video a nedostupnost").
      const result = await withAdRequest(() => platform.rewardedBreak({ requestId: `video-${videoRequests}`, sourceId, placement }))
      shell.track('ad_outcome', { ...fields, outcome: result.outcome })
      if (result.outcome === 'error') videoFailed()
      if (result.outcome !== 'completed') return false
      shell.track('ad_reward', fields)
      return true
    },
    cue: (cue) => hooks.cue?.(cue),
    track: (name, fields = {}) => platform.track({ name, fields }),

    setLanguage(next) {
      shell.commit(session.updateSettings({ language: next }))
      language = next
      translate = createTranslator(next)
      applyLanguage()
      if (home && !play) showHome()
      for (const window of windows) window.refresh()
    },
    settingsChanged: () => hooks.settingsChanged?.(session.profile.settings),

    async leaveResult(go) {
      // The meta layer knows the rules (never with noAds, not before the first win of level 3); the portal decides
      // whether an ad plays. The result stays on screen, locked, until the break is over (BRIEF §12).
      if (!shouldRequestInterstitial(session.profile, content)) return go()
      const round = stepsRound
      shell.commit(session.interstitialRequested())
      const fields = { kind: 'interstitial', placement: 'between', ...levelField() }
      shell.track('ad_request', fields)
      let played = false
      const stopListening = platform.onAdPlayback((playback) => {
        if (playback === 'started') played = true
      })
      await withAdRequest(() => platform.commercialBreak()).finally(stopListening)
      shell.track('ad_outcome', { ...fields, outcome: played ? 'shown' : 'none' })
      // The player went elsewhere meanwhile, so the way chosen on the result no longer applies.
      if (round === stepsRound) go()
    },

    goHome() {
      // Every Home over a running attempt leads through the same confirmation and abandon (BRIEF §10 "Navigace").
      if (play && session.profile.attempt) return play.requestLeave()
      closeWindows()
      if (play) endPlay()
      showHome()
      hooks.sceneChanged?.('menu')
      runSteps(homeSteps())
    },
    openMap(portId) {
      closeWindows()
      homeBase()
      openMapPage(shell, portId)
    },
    openVoyage(fromPortId, toPortId) {
      closeWindows()
      homeBase()
      openVoyagePage(shell, fromPortId, toPortId)
    },
    openHarbour: () => openHarbourPage(shell),
    openLogbook: () => openLogbookPage(shell),
    openSettings: () => openSettingsWindow(shell),
    openDailyTasks: () => openDailyTasksWindow(shell),
    openWeekly: () => openWeeklyWindow(shell),
    openChests(sourceIds, done) {
      openChestWindows(shell, sourceIds, () => {
        if (done) done()
        else if (home && !play && windows.length === 0) showHome()
      })
    },
    play(portId, levelNumber) {
      void startLevel(portId, levelNumber)
    },
  }

  // Another tab of the game saved its progress: this one goes on from it instead of writing older progress over it.
  addEventListener('storage', (event) => {
    if (event.key !== PROFILE_KEY) return
    session.reload()
    if (home && !play && windows.length === 0) showHome()
  })

  platform.onAdPlayback((playback) => {
    adPlaying = playback === 'started'
    syncInput()
    syncGame()
  })

  applyLanguage()
  hooks.settingsChanged?.(session.profile.settings)
  shell.goHome()
  // The title screen never waits for the SDK. Once it answers, the portal hears that loading is over and the windows
  // already open (login reward, chest) show the video buttons it allows (BRIEF §12).
  void platform.init().then(() => {
    platform.loadingFinished()
    if (!shell.videoAvailable()) return
    for (const window of windows) {
      const focused = window.body.contains(document.activeElement)
      window.refresh()
      if (focused) window.body.querySelector<HTMLElement>('[data-autofocus], button:not(:disabled)')?.focus()
    }
  })
  return shell
}
