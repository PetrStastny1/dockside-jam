import { appClock } from './app/clock.ts'
import { startApp } from './app/app.ts'
import { createOfflinePlatform } from './app/offlinePlatform.ts'
import { loadGameContent, loadIntroBackdrop } from './content/index.ts'
import { chooseLanguage, createTranslator } from './i18n/index.ts'

// Entry point: the loading screen with the real state of the basic data, then the shell (src/app/app.ts).

const appElement = document.querySelector<HTMLElement>('#app')
if (!appElement) throw new Error('index.html has no #app element')
const app: HTMLElement = appElement

// The profile is not read yet, so loading speaks the browser language.
const t = createTranslator(chooseLanguage(null, navigator.language))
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

async function start(): Promise<void> {
  const content = loadGameContent()
  loadIntroBackdrop()
  const fixtureRoute = /^#\/fixture\/(\w+)$/.exec(location.hash)
  if (import.meta.env.DEV && location.hash === '#/lab/platform') {
    // Temporary page for the platform and audio e2e until WP08 wires the real screens.
    const { mountPlatformLab } = await import('./game/feedback/lab.ts')
    await mountPlatformLab(app, chooseLanguage(null, navigator.language))
    return
  }
  if (import.meta.env.DEV && fixtureRoute) {
    const { showFixture } = await import('./app/fixture.ts')
    showFixture(app, content, fixtureRoute[1])
    return
  }
  const platform = createOfflinePlatform()
  void platform.init()
  startApp(app, {
    content,
    platform,
    clock: appClock({ search: location.search, allowOverride: import.meta.env.DEV || import.meta.env.MODE === 'test', systemNow: Date.now }),
    browserLanguage: navigator.language,
  })
}

// Invalid content shows the retry screen; the error still reaches the console.
start().catch((error: unknown) => {
  showLoadError()
  throw error
})
