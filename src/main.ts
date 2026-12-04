import { loadGameContent } from './content/index.ts'
import { campaignLevelNumber } from './content/load.ts'
import type { BoosterId, Content, Level, Port, VehicleTypeId } from './content/types.ts'
import { chooseLanguage, createTranslator } from './i18n/index.ts'
import { mountGameScreen, type BoosterCounts, type GameScreen, type Lesson } from './ui/game/screen.ts'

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

function showLoadError(): void {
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
}

// Temporary entry for development and tests: #/play/<portId>/<n> starts the game screen on a level from the content.
// WP06 replaces it with the real navigation, which also owns pausing, boosters and the result windows.

interface PlaySetup {
  port: Port
  level: Level
  levelNumber: number
  vehicleTypes: VehicleTypeId[]
  gold: boolean
  upgrades: string[]
  lesson: Lesson | null
}

function play(content: Content, setup: PlaySetup): void {
  const { economy, fleet } = content
  const boosters = Object.fromEntries(
    (Object.keys(economy.newProfile.boosters) as BoosterId[]).map((id) => [id, { gift: 0, stock: economy.newProfile.boosters[id] }]),
  ) as BoosterCounts
  const look = setup.gold ? setup.port.ferrySkin : (fleet.skins.find((skin) => skin.source === 'default') ?? setup.port.ferrySkin)
  let gameScreen: GameScreen | null = null
  const resume = () => gameScreen?.resume()
  gameScreen = mountGameScreen(
    app,
    {
      port: setup.port,
      level: setup.level,
      levelNumber: setup.levelNumber,
      spaceLimit: economy.attempt.spacePerAttempt,
      language,
      skin: { look, gold: setup.gold ? setup.port.ferrySkin.gold : null },
      vehicleTypes: setup.vehicleTypes,
      upgrades: setup.upgrades,
      boosters,
      coins: economy.newProfile.coins,
      reducedMotion: false,
      lesson: setup.lesson,
      remindPriority: setup.levelNumber >= 3,
    },
    {
      boosterRequested(booster) {
        if (booster === 'undo') gameScreen?.undo()
        else if (booster === 'space') gameScreen?.addSpace()
        else void gameScreen?.shuffle()
      },
      // Stand-in for the pause menu: Esc or the pause button pauses, the next key or tap resumes.
      pauseRequested() {
        gameScreen?.pause()
        setTimeout(() => {
          addEventListener('keydown', resume, { once: true })
          addEventListener('pointerdown', resume, { once: true })
        })
      },
    },
  )
}

function lessonFor(content: Content, port: Port, n: number): Lesson | null {
  const basics: Lesson[] = ['direction', 'queue', 'lastSpace']
  if (content.ports[0]?.port.id === port.id && n <= basics.length) return basics[n - 1]
  return n === 1 ? port.newMechanic : null
}

async function start(): Promise<void> {
  const content = loadGameContent()
  addEventListener('hashchange', () => location.reload())
  const playRoute = /^#\/play\/([a-z-]+)\/(\d+)$/.exec(location.hash)
  const fixtureRoute = /^#\/fixture\/(\w+)$/.exec(location.hash)
  const labRoute = location.hash === '#/lab/platform'
  const defaultVehicles = (level: Level): VehicleTypeId[] => level.cars.map((car) => (car[4] === 2 ? 'van' : 'car'))

  if (import.meta.env.DEV && labRoute) {
    // Temporary page for the platform and audio e2e until WP08 wires the real screens.
    const { mountPlatformLab } = await import('./game/feedback/lab.ts')
    await mountPlatformLab(app, language)
  } else if (playRoute) {
    const [, portId, number] = playRoute
    const n = Number(number)
    const entry = content.ports.find((candidate) => candidate.port.id === portId)
    if (!entry) throw new Error(`Unknown port ${portId}`)
    const level = await content.loadLevel(portId, n)
    play(content, {
      port: entry.port,
      level,
      levelNumber: campaignLevelNumber(content, portId, n),
      vehicleTypes: defaultVehicles(level),
      gold: false,
      upgrades: [],
      lesson: lessonFor(content, entry.port, n),
    })
  } else if (import.meta.env.DEV && fixtureRoute) {
    const { fixtures } = await import('./ui/game/fixtures.ts')
    const fixture = fixtures[fixtureRoute[1]]
    const entry = content.ports.find((candidate) => candidate.port.id === fixture?.portId)
    if (!fixture || !entry) throw new Error(`Unknown fixture ${fixtureRoute[1]}`)
    play(content, {
      port: entry.port,
      level: fixture.level,
      levelNumber: fixture.levelNumber,
      vehicleTypes: fixture.vehicleTypes,
      gold: fixture.gold,
      upgrades: fixture.allUpgrades ? entry.port.upgrades.map((upgrade) => upgrade.id) : [],
      lesson: null,
    })
  } else {
    screen('ready')
  }
}

// A missing level or invalid content shows the retry screen; the error still reaches the console.
start().catch((error: unknown) => {
  showLoadError()
  throw error
})
