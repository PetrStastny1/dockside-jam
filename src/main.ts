import { loadGameContent } from './content/index.ts'
import { chooseLanguage, createTranslator } from './i18n/index.ts'

// Skeleton start: loads the content and shows the game name. The real screens replace this (WP06).

const language = chooseLanguage(null, navigator.language)
const t = createTranslator(language)
document.documentElement.lang = language
document.title = t('common.gameTitle')

const appElement = document.querySelector<HTMLElement>('#app')
if (!appElement) throw new Error('index.html has no #app element')
const app: HTMLElement = appElement

function screen(state: 'ready' | 'error', ...children: HTMLElement[]): void {
  const main = document.createElement('main')
  main.className = 'boot'
  main.dataset.state = state
  const logo = document.createElement('h1')
  logo.className = 'logo'
  logo.textContent = t('common.gameTitle')
  main.append(logo, ...children)
  app.replaceChildren(main)
}

try {
  loadGameContent()
  screen('ready')
} catch (error) {
  const message = document.createElement('p')
  message.className = 'boot-error'
  message.setAttribute('role', 'alert')
  message.textContent = t('common.loadFailed')
  const retry = document.createElement('button')
  retry.type = 'button'
  retry.className = 'button-primary'
  retry.textContent = t('common.retry')
  retry.addEventListener('click', () => location.reload())
  screen('error', message, retry)
  throw error
}
