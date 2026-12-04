import { appClock } from './app/clock.ts'
import { startApp } from './app/app.ts'
import { loadGameContent, loadIntroBackdrop } from './content/index.ts'
import { createFeedback, type AudioState, type Feedback } from './game/feedback/index.ts'
import { newProfile } from './game/meta/profile.ts'
import { chooseLanguage, createTranslator } from './i18n/index.ts'
import { createPlatform } from './platform/index.ts'
import type { LocalDiagnostics } from './platform/local.ts'

// Entry point: the loading screen with the real state of the basic data, then the portal adapter of this build, the
// sound and the shell (src/app/app.ts), see docs/plan/API.md "Integrace (WP08)".

declare global {
  interface Window {
    /** Development server and test builds only: the audio graph and the local adapter's log for e2e (BRIEF §15). */
    docksideDiagnostics?: { audio(): AudioState; platform: LocalDiagnostics | null }
  }
}

const appElement = document.querySelector<HTMLElement>('#app')
if (!appElement) throw new Error('index.html has no #app element')
const app: HTMLElement = appElement
const testable = import.meta.env.DEV || import.meta.env.MODE === 'test'

// The profile is not read yet, so loading speaks the browser language.
const browserLanguage = chooseLanguage(null, navigator.language)
const t = createTranslator(browserLanguage)
document.title = t('common.gameTitle')
const logo = app.querySelector('.logo')
const status = app.querySelector('.boot-status')
if (logo) logo.textContent = t('common.gameTitle')
if (status) status.textContent = t('common.loading')

function showLoadError(): void {
  const main = app.querySelector<HTMLElement>('.boot')
  if (!main || !status) return
  main.dataset.state = 'error'
  status.className = 'boot-error'
  status.setAttribute('role', 'alert')
  status.textContent = t('common.loadFailed')
  const retry = document.createElement('button')
  retry.type = 'button'
  retry.className = 'button-primary'
  retry.textContent = t('common.retry')
  retry.addEventListener('click', () => location.reload())
  main.append(retry)
  retry.focus()
}

/** Music is fetched once the title screen and its pictures are loaded, and only while the player wants it (BRIEF §11, §14). */
function loadMusicLater(feedback: Feedback): void {
  if (document.readyState === 'complete') void feedback.loadMusic()
  else addEventListener('load', () => void feedback.loadMusic(), { once: true })
}

async function start(): Promise<void> {
  const content = loadGameContent()
  loadIntroBackdrop()
  const platform = await createPlatform({ language: browserLanguage, search: location.search })
  // A new player's settings until the shell reports the saved ones, which it does before anything can sound.
  const feedback = createFeedback({ platform, settings: newProfile(content).settings })
  let started = false
  startApp(app, {
    content,
    platform,
    clock: appClock({ search: location.search, allowOverride: testable, systemNow: Date.now }),
    browserLanguage: navigator.language,
    hooks: {
      settingsChanged(settings) {
        feedback.setSettings(settings)
        if (started && settings.music) loadMusicLater(feedback)
      },
      feedback: (event) => feedback.game(event),
      cue: (cue) => feedback.cue(cue),
      sceneChanged: (scene) => feedback.playMusic(scene === 'game' ? 'gameplay' : 'menu'),
    },
  })
  started = true
  if (feedback.state().settings.music) loadMusicLater(feedback)
  if (testable) {
    window.docksideDiagnostics = {
      audio: () => feedback.state(),
      platform: 'diagnostics' in platform ? (platform.diagnostics as LocalDiagnostics) : null,
    }
  }
}

// Invalid content shows the retry screen; the error still reaches the console.
start().catch((error: unknown) => {
  showLoadError()
  throw error
})
