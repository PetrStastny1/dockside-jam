// The application shell (BRIEF §10): the home screen or a level as the base, a stack of windows over it, the meta
// session behind every screen and the navigation between them. Sound, music and ads join through `AppHooks`,
// `leaveResult` and the platform adapter (WP08), see docs/plan/API.md "Shell (WP06)".

import '../ui/shell.css'
import type { Content, Language } from '../content/types.ts'
import { loginOffer } from '../game/meta/login.ts'
import { campaignPort } from '../game/meta/progress.ts'
import { openMetaSession, type Committed } from '../game/meta/session.ts'
import type { Clock, Settings } from '../game/meta/types.ts'
import { chooseLanguage, createTranslator, type Translate } from '../i18n/index.ts'
import type { PlatformAdapter, RewardedPlacement } from '../platform/types.ts'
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

/** Where sound, music and other reactions join the shell (WP07 feedback, wired by WP08). */
export interface AppHooks {
  /** Every game event as its animation starts, and refused taps. */
  feedback?(event: ScreenFeedback): void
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
  let saveWarned = false
  let loadNoticeShown = false
  let videoRequests = 0
  let gameplay = false
  let adPlaying = false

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
    if (active) platform.gameplayStart()
    else platform.gameplayStop()
  }

  function open(options: WindowOptions): ShellWindow {
    const opened = openWindow(root, () => ({ close: t('shell.common.close'), home: t('shell.common.home') }), options)
    const window: ShellWindow = {
      ...opened,
      close() {
        opened.close()
        windows.splice(windows.indexOf(window), 1)
        syncGame()
      },
    }
    windows.push(window)
    syncGame()
    return window
  }

  function closeWindows() {
    while (windows.length > 0) windows[windows.length - 1].close()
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
      onHome: () => {
        window.close()
        shell.goHome()
      },
    })
    function finish() {
      window.close()
      done()
    }
  }

  function runSteps(steps: WindowStep[]) {
    const run = (index: number) => {
      if (index < steps.length) steps[index](() => run(index + 1))
    }
    run(0)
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
    const unlocks = pendingUnlocks
    pendingUnlocks = []
    for (const unlock of unlocks) steps.push((next) => openUnlockWindow(shell, unlock, next))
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
    play = startLevelPlay(shell, base, { port, level, levelNumber, attempt: attempts, feedback: hooks.feedback })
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
      else if (!saveWarned) {
        saveWarned = true
        notice(t('shell.meta.saveFailed'), () => {})
      }
      return committed.result
    },
    open,
    runSteps,
    queueUnlocks(unlocks) {
      pendingUnlocks.push(...unlocks)
    },

    videoAvailable: () => platform.rewardedAvailable() && !platform.adsBlocked(),
    async requestVideo(placement: RewardedPlacement, sourceId: string) {
      if (!shell.videoAvailable()) return false
      videoRequests += 1
      // Input waits for the final result of the request (BRIEF §10 "Video a nedostupnost").
      root.inert = true
      const result = await platform.rewardedBreak({ requestId: `video-${videoRequests}`, sourceId, placement })
      root.inert = false
      if (result.outcome === 'error') notice(t('shell.common.videoFailed'), () => {})
      return result.outcome === 'completed'
    },

    setLanguage(next) {
      shell.commit(session.updateSettings({ language: next }))
      language = next
      translate = createTranslator(next)
      applyLanguage()
      if (home && !play) showHome()
      for (const window of windows) window.refresh()
    },
    settingsChanged: () => hooks.settingsChanged?.(session.profile.settings),

    leaveResult(go) {
      // WP08 asks for the interstitial here before `go`: shouldRequestInterstitial, session.interstitialRequested and
      // platform.commercialBreak, with input locked until the break resolves.
      go()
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

  platform.onAdPlayback((playback) => {
    adPlaying = playback === 'started'
    root.inert = adPlaying
    syncGame()
  })

  applyLanguage()
  hooks.settingsChanged?.(session.profile.settings)
  shell.goHome()
  platform.loadingFinished()
  return shell
}
