// The game screen (BRIEF §3, §4, §6, §8, §9): it shows one attempt, turns taps into moves of the logic and replays
// the events the logic returns. Rules live in src/game/logic; meta, windows and navigation belong to the caller
// (WP06), which talks to the screen through the options, the events and the commands described in docs/plan/API.md.

import './game.css'
import type { BoosterId, Direction, Language, Level, Port, VehicleTypeId } from '../../content/types.ts'
import {
  addSpace,
  arrowOf,
  berthView,
  canAddSpace,
  canShuffle,
  canUndo,
  cellsOf,
  createGame,
  exitCar,
  gateOpen,
  iceLeft,
  isCovered,
  leftHasPriority,
  legalExits,
  rampFor,
  tideState,
  undo,
} from '../../game/logic/game.ts'
import type { Berth, Cell, ExitRejection, FerryRules, Game, GameEvent, GameStatus, ShuffleResult } from '../../game/logic/types.ts'
import { backdropSvg } from '../../game/render/backdrop.ts'
import { backdropImageUrl } from '../../game/render/backdropImages.ts'
import { cascadeDurations, type Step } from '../../game/render/cascade.ts'
import { ferrySkinOverlaySvg, ferrySvg, miniFerrySvg, type FerryLook } from '../../game/render/ferry.ts'
import { CAMPAIGN_GRID } from '../../game/render/campaignGrid.ts'
import { deckPlaces } from '../../game/render/deck.ts'
import { arrowSvg, coinSvg, iconSvg, parkingSvg } from '../../game/render/icons.ts'
import { gameLayout, tapReach, type Box } from '../../game/render/layout.ts'
import { DEFAULT_HULL } from '../../game/render/spriteNames.ts'
import { hullSprite, vehicleSprite } from '../../game/render/sprites.ts'
import { patchHtml, patchStyle, symbolSvg, tarpPatchHtml } from '../../game/render/symbols.ts'
import { vehicleSvg } from '../../game/render/vehicles.ts'
import { createTranslator, type MessageKey } from '../../i18n/index.ts'
import { colorName, ferryInfoHtml, scheduleListHtml } from './ferryCards.ts'
import { ARROW_KEYS, nearestCar, type GridCar } from './keyboard.ts'
import { createLessons, type Lesson } from './lessons.ts'
import { createMotion, motionMs, type MotionName } from './motion.ts'

export type { Lesson } from './lessons.ts'
export type { FerryLook } from '../../game/render/ferry.ts'

/** Gift pieces from the streak and pieces in stock, only shown on the buttons. */
export interface BoosterCount {
  gift: number
  stock: number
}
export type BoosterCounts = Record<BoosterId, BoosterCount>

export interface GameScreenOptions {
  port: Port
  level: Level
  /** Campaign level number: shown in the top bar and used for the Shuffle seed. */
  levelNumber: number
  /** `economy.attempt.spacePerAttempt`. */
  spaceLimit: number
  language: Language
  skin: FerryLook
  /** Vehicle type per car ID (meta `vehicleTypeFor`); cosmetic only. */
  vehicleTypes: readonly VehicleTypeId[]
  /** IDs of the bought upgrades of the port. */
  upgrades: readonly string[]
  boosters: BoosterCounts
  coins: number
  /** The player's reduced-motion choice; the system setting applies as well. */
  reducedMotion: boolean
  lesson: Lesson | null
  /** Show the "Left ferry first" tip once at the first shared colour (BRIEF §6, from level 3). */
  remindPriority: boolean
}

/** A move event as it is played (for sound and vibration), or a rejected tap. */
export type ScreenFeedback = GameEvent | { type: 'rejected'; rejection: ExitRejection }

export interface AttemptEnd {
  status: Exclude<GameStatus, { phase: 'playing' }>
  /** The game at the end: `peakOccupancy`, `acceptedExits` and the board for the result window. */
  game: Game
}

export type ShuffleOutcome = 'shuffled' | 'unsolvable' | 'unavailable' | 'cancelled' | 'busy'

export interface GameScreenEvents {
  /** A booster button was pressed; the caller pays or opens its window and then calls the command. */
  boosterRequested?(booster: BoosterId): void
  /** Pause button or Esc. The caller shows its menu and calls `pause()`. */
  pauseRequested?(): void
  scheduleOpened?(): void
  /** The Schedule was closed (cross, Esc); the game runs again unless the caller paused it. */
  scheduleClosed?(): void
  /** An exit was accepted; called before its animation. */
  exitAccepted?(game: Game): void
  /** Win or loss, after the move animation. After a loss Undo, +1 space or Shuffle can still bring back play. */
  attemptEnded?(end: AttemptEnd): void
  /** Each event when its animation starts, and rejected taps. */
  feedback?(event: ScreenFeedback): void
}

export interface GameScreen {
  readonly game: Game
  /** Each command applies the booster and animates it; `false` when the game does not allow it now. */
  undo(): boolean
  addSpace(): boolean
  /** Runs in a worker and gives up after 2 000 ms; only `shuffled` changed the game. */
  shuffle(): Promise<ShuffleOutcome>
  restart(): void
  pause(): void
  resume(): void
  /** While locked (a window or an ad is over the game), taps and booster buttons do nothing. */
  setInputLocked(locked: boolean): void
  setBoosters(boosters: BoosterCounts): void
  /** Shows the balance at once (after a purchase). */
  setCoins(coins: number): void
  /** Counts the balance up (or down) to `coins`, at once with reduced motion; for coins won in the result window. */
  countCoins(coins: number): void
  destroy(): void
}

const SHUFFLE_TIMEOUT_MS = 2000
/** How far the stock and gift badges stick out above the booster buttons (game.css `.tool-stock`). */
const TOOL_BADGE_OVERHANG = 8
/** Narrower booster zones put the four buttons in two rows (game.css `.tools[data-rows]`). */
const TOOLS_ONE_ROW_WIDTH = 248
/** Window height at which the top bar, labels and buttons have their token size; taller windows scale them up. */
const UI_REFERENCE_HEIGHT = 900
const TIP_MS = 3000
/** Share of a departure after which the next ferry starts to arrive (the short overlap of §8). */
const DEPARTURE_LEAD = 2 / 3

const BERTHS: readonly Berth[] = [0, 1]
const BOOSTERS: readonly BoosterId[] = ['undo', 'shuffle', 'space']
const TURN: Record<Direction, number> = { N: 0, E: 90, S: 180, W: 270 }
const berthMark = (berth: Berth) => `var(--berth-${berth === 0 ? 'left' : 'right'})`

interface Track {
  queue: number[]
  used: number[]
  capacity: number[]
  departed: number
}

interface Played {
  step: Step
  run(duration: number): Promise<unknown>
}

function centerShift(from: DOMRect, to: DOMRect): string {
  const dx = from.left + from.width / 2 - (to.left + to.width / 2)
  const dy = from.top + from.height / 2 - (to.top + to.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${from.height / to.height})`
}

const shifted = (rect: DOMRect, dx: number, dy: number) => new DOMRect(rect.x + dx, rect.y + dy, rect.width, rect.height)

const spriteImg = (url: string, className: string) => `<img class="${className}" src="${url}" alt="" draggable="false">`

const boxStyle = (element: HTMLElement, box: Box) =>
  Object.assign(element.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` })

export function mountGameScreen(root: HTMLElement, options: GameScreenOptions, events: GameScreenEvents = {}): GameScreen {
  const t = createTranslator(options.language)
  const { port, level } = options
  let game = createGame(level, { levelNumber: options.levelNumber, spaceLimit: options.spaceLimit })
  let boosters = options.boosters
  let coins = options.coins
  let busy = false
  let inputLocked = false
  let externalPause = false
  let generation = 0
  let rovingCar: number | null = null
  let refocusGrid = false
  let cancelShuffle: (() => void) | null = null
  let tipTimer: ReturnType<typeof setTimeout> | undefined

  const [width, height] = level.grid
  const toolLabel: Record<BoosterId | 'schedule', MessageKey> = {
    undo: 'game.screen.boosters.undo',
    shuffle: 'game.screen.boosters.shuffle',
    space: 'game.screen.boosters.space',
    schedule: 'game.screen.boosters.schedule',
  }
  const toolHtml = (tool: BoosterId | 'schedule') =>
    `<button type="button" class="tool" data-tool="${tool}">${iconSvg(tool)}<span class="tool-label">${t(toolLabel[tool])}</span>${tool === 'schedule' ? '' : '<span class="tool-stock" aria-hidden="true"></span><span class="tool-gift" aria-hidden="true"></span>'}</button>`
  const berthName = (berth: Berth) => t(berth === 0 ? 'game.berth.left' : 'game.berth.right')
  const berthHtml = (berth: Berth) => `
    <section class="berth" data-berth="${berth}" aria-label="${berthName(berth)}" style="--berth-mark: ${berthMark(berth)}">
      <div class="dock">
        <div class="ship-wrap">
          <div class="ship">
            <div class="ship-picture"></div>
            <div class="deck"></div>
            <div class="ramp"></div>
            <div class="ferry-info"></div>
          </div>
          <p class="ferry-waiting" hidden>${t('game.berth.waitingPartner')}</p>
        </div>
        <div class="next-ferry" role="img" hidden></div>
        <p class="ferry-badge" data-kind="${berth === 0 ? 'priority' : 'then'}" hidden>${t(berth === 0 ? 'game.berth.priority' : 'game.berth.then')}</p>
      </div>
    </section>`

  root.innerHTML = `
    <section class="game" aria-label="${t('game.screen.label')}" data-phase="playing" data-busy="false" style="--cols: ${width}; --rows: ${height}">
      <div class="backdrop-fill" aria-hidden="true"></div>
      <div class="backdrop"></div>
      <span class="safe-probe" aria-hidden="true"></span>
      <header class="topbar">
        <div class="title">
          <p class="game-title">${t('common.gameTitle')}</p>
          <p class="level-pill">${t('game.screen.level', { number: options.levelNumber })}</p>
        </div>
        <p class="coins">${coinSvg()}<span class="coin-count" aria-hidden="true"></span><span class="visually-hidden"></span></p>
        <button type="button" class="icon-button pause-button" aria-label="${t('game.screen.pause')}">${iconSvg('pause')}</button>
      </header>
      <div class="berths zone">${BERTHS.map(berthHtml).join('')}</div>
      <div class="sea-notes zone">
        <p class="tip" role="status" hidden></p>
        <p class="sea" data-mechanic="tide" hidden></p>
      </div>
      <section class="queue zone" aria-label="${t('game.queue.label')}">
        <p class="queue-free"></p>
        <div class="queue-slots"></div>
      </section>
      <div class="board-area zone">
        <div class="board" role="group" aria-label="${t('game.screen.parking')}"></div>
      </div>
      <nav class="tools zone">${[...BOOSTERS, 'schedule' as const].map(toolHtml).join('')}</nav>
      <dialog class="schedule" aria-labelledby="schedule-title">
        <header class="schedule-head">
          <h2 id="schedule-title">${t('game.schedule.title')}</h2>
          <button type="button" class="icon-button schedule-close" aria-label="${t('game.schedule.close')}">${iconSvg('close')}</button>
        </header>
        <p class="schedule-priority">${t('game.schedule.priority')}</p>
        <div class="schedule-body">
          ${BERTHS.map((berth) => `<section style="--berth-mark: ${berthMark(berth)}"><h3>${berthName(berth)}</h3><div class="schedule-list" data-berth="${berth}"></div></section>`).join('')}
        </div>
      </dialog>
      <span class="motion-timer" aria-hidden="true"></span>
    </section>`

  const find = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = root): T => {
    const element = scope.querySelector<T>(selector)
    if (!element) throw new Error(`Game screen is missing ${selector}`)
    return element
  }
  const gameEl = find('.game')
  const backdropEl = find('.backdrop')
  const backdropFill = find('.backdrop-fill')
  const safeProbe = find('.safe-probe')
  const topbarEl = find('.topbar')
  const boardEl = find('.board')
  const boardArea = find('.board-area')
  const toolsEl = find('.tools')
  const berthsEl = find('.berths')
  const notesEl = find('.sea-notes')
  const queueEl = find('.queue')
  const queueSlots = find('.queue-slots')
  const queueFree = find('.queue-free')
  const seaEl = find('.sea')
  const tipEl = find('.tip')
  const coinCount = find('.coin-count')
  const coinLabel = find('.coins .visually-hidden')
  const dialog = find<HTMLDialogElement>('dialog.schedule')
  const scheduleButton = find<HTMLButtonElement>('[data-tool="schedule"]')
  const berthEls = BERTHS.map((berth) => find(`.berth[data-berth="${berth}"]`))
  const part = (berth: Berth, selector: string) => find(selector, berthEls[berth])
  const motion = createMotion(gameEl, find('.motion-timer'))
  const carEls = new Map<number, HTMLButtonElement>()
  /** Car ID per `berth:ferry:deck unit` it boarded from (see `deckHtml`). */
  const boarded = new Map<string, number>()
  const gateEls: HTMLElement[] = []
  const easing = (name: 'out' | 'in-out') => getComputedStyle(gameEl).getPropertyValue(`--ease-${name}`).trim()
  const px = (name: string) => Number.parseFloat(getComputedStyle(gameEl).getPropertyValue(name))
  /** Cell size of the current layout in CSS px (`layoutScreen`). */
  let cellSize = 0

  // -------------------------------------------------------------------------------------------------------------
  // Static board: parking lots, gates and one-way lanes

  const place = (element: HTMLElement, [x, y]: Cell) => {
    element.style.gridColumn = String(x + 1)
    element.style.gridRow = String(y + 1)
  }
  const directionName = (dir: Direction) => t(`game.car.directions.${dir}`)

  // A free lot is only asphalt inside its white lines.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const lot = document.createElement('span')
      lot.className = 'lot'
      place(lot, [x, y])
      boardEl.append(lot)
    }
  }
  game.rules.gates.forEach((gate, index) => {
    const element = document.createElement('span')
    element.className = 'gate'
    element.setAttribute('role', 'img')
    element.dataset.mechanic = 'gates'
    element.style.setProperty('--berth-mark', berthMark(gate.berth))
    element.innerHTML = `<span class="gate-post"></span><span class="gate-arm"></span><span class="gate-light"></span><b class="gate-berth">${gate.berth + 1}</b>`
    place(element, gate.cell)
    gateEls[index] = element
    boardEl.append(element)
  })
  game.rules.onewayAt.forEach((dir, cell) => {
    if (dir === null) return
    const element = document.createElement('span')
    element.className = 'oneway'
    element.setAttribute('role', 'img')
    element.setAttribute('aria-label', t('game.grid.oneway', { direction: directionName(dir) }))
    element.dataset.mechanic = 'oneway'
    const at: Cell = [cell % width, Math.floor(cell / width)]
    element.dataset.cell = at.join(',')
    element.style.setProperty('--turn', `${TURN[dir]}deg`)
    element.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 13l6-6 6 6M6 19l6-6 6 6" fill="none" stroke="var(--oneway-arrow)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    place(element, at)
    boardEl.append(element)
  })

  // -------------------------------------------------------------------------------------------------------------
  // Cars

  /** Turns the arrow (clockwise, as a switch turns it); the vehicle picture is chosen by `setPose`, never turned. */
  function setTurn(element: HTMLElement, dir: Direction) {
    const target = TURN[dir]
    const previous = element.dataset.turn === undefined ? target : Number(element.dataset.turn)
    const next = previous + ((((target - previous) % 360) + 360) % 360)
    element.dataset.turn = String(next)
    element.dataset.dir = dir
    element.style.setProperty('--turn', `${next}deg`)
  }

  const vehicleType = (carId: number): VehicleTypeId => options.vehicleTypes[carId] ?? (game.rules.cars[carId].size === 2 ? 'van' : 'car')

  /** Waiting cars face the ferries; a van lies across its two places, front first in the row. */
  const queuePose = (carId: number): Direction => (game.rules.cars[carId].size === 2 ? 'W' : 'N')

  /**
   * Draws the vehicle from the sheet of `pose`: the arrow on the grid, `queuePose` in the waiting row. East is the west
   * sprite mirrored. A covered car shows the white sprite greyed under its tarp, so the picture never gives the colour
   * away.
   */
  function setPose(element: HTMLButtonElement, carId: number, pose: Direction) {
    const covered = isCovered(game, carId)
    const key = `${pose}:${covered}`
    if (element.dataset.pose === key) return
    element.dataset.pose = key
    const type = vehicleType(carId)
    const sprite = vehicleSprite(type, pose, covered ? 'W' : game.rules.cars[carId].color)
    find('.car-body', element).innerHTML = sprite
      ? `<img class="vehicle-sprite" src="${sprite.url}" alt="" draggable="false"${sprite.mirrored ? ' data-mirrored' : ''}>`
      : vehicleSvg(type)
  }

  function renderCar(element: HTMLButtonElement, carId: number, legal: boolean, pose: Direction) {
    const car = game.rules.cars[carId]
    const covered = isCovered(game, carId)
    const ice = iceLeft(game, carId)
    const key = `${covered}:${ice}`
    if (element.dataset.key !== key) {
      element.dataset.key = key
      delete element.dataset.pose
      element.innerHTML = [
        '<span class="car-body"></span>',
        covered ? '<span class="car-cover"></span>' : '',
        `<span class="car-arrow">${arrowSvg()}</span>`,
        covered ? tarpPatchHtml() : patchHtml(car.color),
        car.size === 2 ? '<span class="car-double" data-mechanic="vans">×2</span>' : '',
        car.switchBerth === null
          ? ''
          : `<span class="car-switch" data-mechanic="switches" style="--berth-mark: ${berthMark(car.switchBerth)}">${iconSvg('turn')}<b>${car.switchBerth + 1}</b></span>`,
        ice > 0 ? `<span class="car-ice" data-mechanic="ice"><b class="ice-number">${ice}</b></span>` : '',
      ].join('')
    }
    setPose(element, carId, pose)
    element.style.setProperty('--body', covered ? 'var(--tarp)' : `var(--car-${car.color.toLowerCase()})`)
    if (covered) element.dataset.mechanic = 'tarp'
    else delete element.dataset.mechanic
    const dir = arrowOf(game, carId)
    setTurn(element, dir)
    element.dataset.legal = String(legal)
    element.dataset.size = String(car.size)
    const direction = directionName(dir)
    const vehicle = t(`content.vehicles.${vehicleType(carId)}`)
    const parts = [covered ? t('game.car.covered', { direction }) : t('game.car.label', { vehicle, color: colorName(t, car.color), direction })]
    if (car.size === 2) parts.push(t('game.car.double'))
    if (car.switchBerth !== null) parts.push(t('game.car.switch', { berth: car.switchBerth + 1 }))
    parts.push(ice > 0 ? t('game.car.frozen', { count: ice }) : legal ? t('game.car.ready') : t('game.car.blocked'))
    element.setAttribute('aria-label', parts.join(', '))
  }

  function carElement(carId: number): HTMLButtonElement {
    const existing = carEls.get(carId)
    if (existing) return existing
    const element = document.createElement('button')
    element.type = 'button'
    element.className = 'car'
    element.dataset.car = String(carId)
    element.tabIndex = -1
    carEls.set(carId, element)
    return element
  }

  /** A van spans its head and tail cells. */
  function placeOnGrid(element: HTMLButtonElement, carId: number) {
    if (element.parentElement !== boardEl) boardEl.append(element)
    element.disabled = false
    const cells = cellsOf(game, carId)
    place(element, cells[0])
    if (cells.length === 1) return
    const [[headX, headY], [tailX, tailY]] = cells
    element.style.gridColumn = `${Math.min(headX, tailX) + 1} / span ${Math.abs(headX - tailX) + 1}`
    element.style.gridRow = `${Math.min(headY, tailY) + 1} / span ${Math.abs(headY - tailY) + 1}`
  }

  function placeInQueue(element: HTMLButtonElement, start: number, size: number) {
    if (element.parentElement !== queueSlots) queueSlots.append(element)
    element.disabled = true
    element.tabIndex = -1
    element.style.gridRow = '1'
    element.style.gridColumn = `${start + 1} / span ${size}`
  }

  /** First queue unit of each waiting car. */
  function queueStarts(queue: readonly number[]): Map<number, number> {
    const starts = new Map<number, number>()
    let unit = 0
    for (const carId of queue) {
      starts.set(carId, unit)
      unit += game.rules.cars[carId].size
    }
    return starts
  }

  const slotPicture = parkingSvg()

  function renderQueue(queue: readonly number[], capacity: number) {
    const used = queue.reduce((sum, carId) => sum + game.rules.cars[carId].size, 0)
    const free = capacity - used
    const slots = queueSlots.querySelectorAll('.slot')
    if (slots.length !== capacity) {
      for (const slot of slots) slot.remove()
      for (let unit = 0; unit < capacity; unit++) {
        const slot = document.createElement('span')
        slot.className = 'slot'
        slot.innerHTML = slotPicture
        slot.style.gridColumn = String(unit + 1)
        slot.style.gridRow = '1'
        queueSlots.prepend(slot)
      }
    }
    queueSlots.style.setProperty('--capacity', String(capacity))
    const ordered = [...queueSlots.querySelectorAll<HTMLElement>('.slot')].sort((a, b) => Number(a.style.gridColumn) - Number(b.style.gridColumn))
    ordered.forEach((slot, unit) => {
      slot.toggleAttribute('data-taken', unit < used)
      slot.toggleAttribute('data-last', free === 1 && unit === used)
    })
    queueFree.textContent = t('game.queue.free', { count: free })
    queueEl.toggleAttribute('data-last-free', free === 1)
  }

  // -------------------------------------------------------------------------------------------------------------
  // Berths and sea

  /**
   * The places on the active ferry of `berth` (render/deck.ts), painted as white outlines in the size of a car or, for
   * a vehicle of 2, of both its cells. A loaded vehicle stands upright in its place at the scale of the parking, seen
   * from behind in the ferry colour. The boarding events remember each vehicle at the unit it started from, so the
   * deck is read back from there after Undo or Shuffle too. `arriving` is drawn hidden: the boarding car drives there.
   */
  function deckHtml(berth: Berth, ferryIndex: number, ferry: FerryRules | null, capacity: number, used: number, arriving: number | null): string {
    if (!ferry) return ''
    const vehicles: number[] = []
    for (let unit = 0; unit < used; ) {
      const carId = boarded.get(`${berth}:${ferryIndex}:${unit}`) ?? -1
      vehicles.push(carId)
      unit += carId < 0 ? 1 : game.rules.cars[carId].size
    }
    const sizes = vehicles.map((carId) => (carId < 0 ? 1 : game.rules.cars[carId].size))
    return deckPlaces(capacity, sizes)
      .map(({ column, row, span, vehicle }) => {
        const grid = `grid-column: ${column + 1}; grid-row: ${row + 1} / span ${span}`
        if (vehicle === null) return `<span class="deck-unit" style="${grid}"></span>`
        const carId = vehicles[vehicle]
        const sprite = vehicleSprite(carId < 0 ? 'car' : vehicleType(carId), 'N', ferry.color)?.url
        const marks = `${span > 1 ? ' data-span="2"' : ''}${carId >= 0 && carId === arriving ? ' data-arriving' : ''}`
        return `<span class="deck-unit" data-filled${marks} style="${grid}; ${patchStyle(ferry.color)}"><span class="deck-vehicle">${sprite ? spriteImg(sprite, 'deck-sprite') : ''}</span>${symbolSvg(ferry.color)}</span>`
      })
      .join('')
  }

  // The equipped skin: its hull sprite, with the pennant of the skin on the bridge (gold-rimmed for the gold variant).
  const hullUrl = hullSprite(options.skin.look.hullSprite ?? DEFAULT_HULL)
  // The ramp takes the colour of the cars by toning the grey ramp of the sprite: the tone is masked by the sprite
  // itself and cut to the ramp between its striped edges, so chevrons, stripes and shadow stay in view. One layer gives
  // the hue, the other the lightness, so a white and a black ramp differ too (game.css `.ramp-tint`).
  const rampTint = hullUrl
    ? ['hue', 'light'].map((blend) => `<span class="ramp-tint" data-blend="${blend}" style="--hull: url('${hullUrl}')"></span>`).join('')
    : ''
  for (const berth of BERTHS) {
    const picture = part(berth, '.ship-picture')
    picture.innerHTML = hullUrl ? `${spriteImg(hullUrl, 'hull-sprite')}${rampTint}${ferrySkinOverlaySvg(options.skin)}` : ferrySvg(options.skin)
    if (options.skin.gold) {
      picture.dataset.gold = ''
      picture.style.setProperty('--ship-rim', options.skin.gold.trim)
    }
  }

  function renderNextFerry(berth: Berth, next: FerryRules | null) {
    const element = part(berth, '.next-ferry')
    element.hidden = next === null
    if (next === null) {
      element.replaceChildren()
      element.removeAttribute('aria-label')
      element.removeAttribute('style')
      return
    }
    element.setAttribute('style', patchStyle(next.color))
    element.setAttribute('aria-label', t('game.berth.nextFerry', { color: colorName(t, next.color), capacity: t('game.berth.places', { count: next.capacity }) }))
    element.innerHTML = hullUrl
      ? `${spriteImg(hullUrl, 'hull-sprite')}${rampTint}${symbolSvg(next.color)}`
      : `${miniFerrySvg()}${symbolSvg(next.color)}`
  }

  function renderBerth(berth: Berth, ferry: FerryRules | null, ferryIndex: number, capacity: number, used: number, next: FerryRules | null, arriving: number | null = null) {
    part(berth, '.ferry-info').innerHTML = ferryInfoHtml(t, ferry, capacity, used)
    berthEls[berth].setAttribute('aria-label', ferry ? berthName(berth) : `${berthName(berth)}, ${t('game.berth.none')}`)
    renderNextFerry(berth, next)
    const deck = part(berth, '.deck')
    deck.innerHTML = deckHtml(berth, ferryIndex, ferry, capacity, used, arriving)
    const ship = part(berth, '.ship')
    ship.toggleAttribute('data-empty', ferry === null)
    if (ferry) ship.setAttribute('style', patchStyle(ferry.color))
    else ship.removeAttribute('style')
  }

  function renderBadges(priority: boolean) {
    for (const berth of BERTHS) part(berth, '.ferry-badge').hidden = !priority
  }

  function renderSea(departed: number) {
    const period = game.rules.tidePeriod
    seaEl.hidden = period === null
    if (period === null) return
    const phase = Math.floor(departed / period) % 2
    const until = period - (departed % period)
    seaEl.dataset.phase = phase === 0 ? 'high' : 'low'
    seaEl.innerHTML = `<span class="sea-icon">${iconSvg('tide')}</span><b>${t(phase === 0 ? 'game.sea.high' : 'game.sea.low')}</b><span>${t(phase === 0 ? 'game.sea.lowIn' : 'game.sea.highIn', { count: until })}</span>`
  }

  // -------------------------------------------------------------------------------------------------------------
  // Whole state

  function renderTools() {
    for (const booster of BOOSTERS) {
      const button = find<HTMLButtonElement>(`[data-tool="${booster}"]`)
      const { gift, stock } = boosters[booster]
      const allowed = booster === 'undo' ? canUndo(game) : booster === 'shuffle' ? canShuffle(game) : canAddSpace(game)
      button.disabled = !allowed
      find('.tool-stock', button).textContent = String(stock)
      const giftEl = find('.tool-gift', button)
      giftEl.hidden = gift === 0
      giftEl.innerHTML = gift > 0 ? `${iconSvg('anchor')}${gift}` : ''
      const label = [t(toolLabel[booster]), t('game.screen.stock', { count: stock })]
      if (gift > 0) label.push(t('game.screen.gifts', { count: gift }))
      button.setAttribute('aria-label', label.join(', '))
    }
  }

  let countFrame = 0
  function renderCoins(shown = coins) {
    coinCount.textContent = String(shown)
    coinLabel.textContent = t('game.screen.coins', { count: coins })
  }

  /** Counts the shown balance from `from` to the current one on animation frames, so it runs while the game is paused. */
  function countCoinsFrom(from: number) {
    cancelAnimationFrame(countFrame)
    const duration = gameEl.dataset.motion === 'reduced' ? 0 : motionMs(getComputedStyle(gameEl).getPropertyValue('--motion-coins-count'))
    if (duration <= 0 || from === coins) return renderCoins()
    find('.coins').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration, easing: easing('out') })
    const start = performance.now()
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      renderCoins(Math.round(from + (coins - from) * progress))
      if (progress < 1) countFrame = requestAnimationFrame(step)
    }
    renderCoins(from)
    countFrame = requestAnimationFrame(step)
  }

  function renderGates() {
    game.rules.gates.forEach((gate, index) => {
      const open = gateOpen(game, index)
      gateEls[index].dataset.open = String(open)
      gateEls[index].setAttribute('aria-label', t(open ? 'game.grid.gateOpen' : 'game.grid.gateClosed', { berth: gate.berth + 1 }))
    })
  }

  function gridCars(): GridCar[] {
    return game.board.carCell.flatMap((cell, id) => (cell >= 0 ? [{ id, cells: cellsOf(game, id) }] : []))
  }

  function updateRoving() {
    const onGrid = gridCars()
    if (rovingCar === null || !onGrid.some((car) => car.id === rovingCar)) rovingCar = onGrid[0]?.id ?? null
    for (const [carId, element] of carEls) element.tabIndex = carId === rovingCar ? 0 : -1
  }

  /** Puts every element where the game says, without animation. */
  function sync() {
    const { board, rules } = game
    const legal = new Set(legalExits(game))
    const starts = queueStarts(board.queue)
    rules.cars.forEach((car, carId) => {
      const cell = board.carCell[carId]
      const start = starts.get(carId)
      if (cell < 0 && start === undefined) {
        carEls.get(carId)?.remove()
        carEls.delete(carId)
        return
      }
      const element = carElement(carId)
      renderCar(element, carId, legal.has(carId), cell >= 0 ? arrowOf(game, carId) : queuePose(carId))
      if (cell >= 0) placeOnGrid(element, carId)
      else placeInQueue(element, start ?? 0, car.size)
    })
    renderQueue(board.queue, board.queueCapacity)
    for (const berth of BERTHS) {
      const view = berthView(game, berth)
      renderBerth(berth, view.active, board.ferry[berth], view.capacity, view.used, view.upcoming[0] ?? null)
      part(berth, '.ship').removeAttribute('data-away')
      part(berth, '.ferry-waiting').hidden = !view.waitingForPartner
    }
    renderBadges(leftHasPriority(game))
    renderSea(tideState(game)?.departures ?? 0)
    renderGates()
    renderTools()
    gameEl.dataset.phase = game.status.phase
    if (game.status.phase === 'lost') gameEl.dataset.reason = game.status.reason
    else delete gameEl.dataset.reason
    updateRoving()
    if (refocusGrid && rovingCar !== null) carEls.get(rovingCar)?.focus()
    refocusGrid = false
  }

  /** `sync` with every car gliding from where it was: Undo, +1 space and Shuffle. */
  function syncGliding(): Promise<unknown> {
    const before = new Map([...carEls].map(([carId, element]) => [carId, element.getBoundingClientRect()]))
    sync()
    const duration = motion.duration('exit')
    return Promise.all(
      [...carEls].map(([carId, element]) => {
        const first = before.get(carId)
        const keyframes = first
          ? [{ transform: centerShift(first, element.getBoundingClientRect()) }, { transform: 'none' }]
          : [{ opacity: 0 }, { opacity: 1 }]
        return motion.animate(element, keyframes, { duration, easing: easing('out') }).finished
      }),
    )
  }

  // -------------------------------------------------------------------------------------------------------------
  // Tips, highlights and lessons

  function showTip(key: MessageKey | null, brief: boolean) {
    clearTimeout(tipTimer)
    tipEl.hidden = key === null
    tipEl.textContent = key === null ? '' : t(key)
    if (key !== null && brief) tipTimer = setTimeout(() => showTip(null, false), TIP_MS)
  }

  function showPath(carId: number | null) {
    for (const dot of boardEl.querySelectorAll('.path-dot')) dot.remove()
    if (carId === null) return
    const cell = game.board.carCell[carId]
    const dir = arrowOf(game, carId)
    const [dx, dy] = dir === 'N' ? [0, -1] : dir === 'S' ? [0, 1] : dir === 'E' ? [1, 0] : [-1, 0]
    for (let x = (cell % width) + dx, y = Math.floor(cell / width) + dy; x >= 0 && x < width && y >= 0 && y < height; x += dx, y += dy) {
      const dot = document.createElement('span')
      dot.className = 'path-dot'
      place(dot, [x, y])
      boardEl.append(dot)
    }
  }

  const lessons = createLessons(
    {
      root: gameEl,
      car: (carId) => carEls.get(carId),
      nextFerry: (berth) => part(berth, '.next-ferry'),
      queue: queueEl,
      scheduleButton,
      sea: seaEl,
      showPath,
      showTip,
    },
    options.lesson,
    options.remindPriority,
  )

  /** Marks the cause of a refused tap for the wrong-tap (or full-queue) time. */
  async function flash(element: Element | null | undefined, name: MotionName) {
    if (!element) return
    element.setAttribute('data-obstacle', '')
    await motion.wait(motion.duration(name))
    element.removeAttribute('data-obstacle')
  }

  function showRejection(carId: number, rejection: ExitRejection) {
    switch (rejection.kind) {
      case 'car':
        return flash(carEls.get(rejection.carId), 'wrong-tap')
      case 'gate':
        return flash(gateEls[rejection.gate], 'wrong-tap')
      case 'oneway':
        return flash(boardEl.querySelector(`.oneway[data-cell="${rejection.cell.join(',')}"]`), 'wrong-tap')
      case 'ice': {
        const number = carEls.get(carId)?.querySelector('.ice-number')
        if (number) motion.animate(number, [{ transform: 'scale(1)' }, { transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: motion.duration('wrong-tap') })
        return flash(carEls.get(carId)?.querySelector('.car-ice'), 'wrong-tap')
      }
      case 'queue':
        return flash(queueEl, 'full-queue')
      case 'notOnGrid':
      case 'notPlaying':
        return undefined
    }
  }

  // -------------------------------------------------------------------------------------------------------------
  // Playing a move

  /** Distance between neighbouring cells across and down; cells need not be square. */
  function cellPitch(): [number, number] {
    const lot = find('.lot', boardEl).getBoundingClientRect()
    const gaps = getComputedStyle(boardEl)
    return [lot.width + Number.parseFloat(gaps.columnGap), lot.height + Number.parseFloat(gaps.rowGap)]
  }

  /** The animation of one event; `track` follows the queue and the decks while the move is played. */
  function played(event: GameEvent, track: Track, gen: number): Played {
    const alive = () => gen === generation
    const step = (name: MotionName | null, lead: number, departure = false): Step => ({
      duration: name === null ? 0 : motion.duration(name),
      lead,
      departure,
    })
    switch (event.type) {
      case 'exit':
        return {
          step: step('exit', 1),
          run(duration) {
            const element = carElement(event.carId)
            const first = element.getBoundingClientRect()
            const [pitchX, pitchY] = cellPitch()
            const edge = shifted(first, (event.edge[0] - event.from[0]) * pitchX, (event.edge[1] - event.from[1]) * pitchY)
            track.queue.push(event.carId)
            placeInQueue(element, queueStarts(track.queue).get(event.carId) ?? 0, game.rules.cars[event.carId].size)
            renderQueue(track.queue, game.board.queueCapacity)
            const last = element.getBoundingClientRect()
            const straight = Math.hypot(edge.x - first.x, edge.y - first.y)
            const link = Math.hypot(last.x - edge.x, last.y - edge.y)
            element.dataset.moving = ''
            const animation = motion.animate(
              element,
              [
                { transform: centerShift(first, last) },
                { transform: centerShift(edge, last), offset: straight / (straight + link || 1) },
                { transform: 'none' },
              ],
              { duration, easing: easing('out') },
            )
            return animation.finished.then(() => {
              delete element.dataset.moving
              if (alive()) setPose(element, event.carId, queuePose(event.carId))
            })
          },
        }
      case 'board':
        return {
          step: step('board', 1),
          run(duration) {
            const element = carElement(event.carId)
            const size = game.rules.cars[event.carId].size
            // The deck is drawn with the vehicle in its place, hidden, so it drives to where it will stand; vehicles of
            // 2 take whole columns, so a car already on board may move to the next column.
            boarded.set(`${event.berth}:${event.ferry}:${event.deckSlot}`, event.carId)
            track.used[event.berth] += size
            const ferry = game.rules.schedules[event.berth][event.ferry]
            const next = game.rules.schedules[event.berth][event.ferry + 1] ?? null
            renderBerth(event.berth, ferry, event.ferry, track.capacity[event.berth], track.used[event.berth], next, event.carId)
            const target = find('.deck-unit[data-arriving] .deck-vehicle', berthEls[event.berth]).getBoundingClientRect()
            const first = element.getBoundingClientRect()
            track.queue = track.queue.filter((carId) => carId !== event.carId)
            const waiting = track.queue.map((carId) => [carId, carElement(carId).getBoundingClientRect()] as const)
            const starts = queueStarts(track.queue)
            for (const [carId] of waiting) placeInQueue(carElement(carId), starts.get(carId) ?? 0, game.rules.cars[carId].size)
            renderQueue(track.queue, game.board.queueCapacity)
            const sliding = waiting.map(([carId, before]) => {
              const waitingEl = carElement(carId)
              return motion.animate(waitingEl, [{ transform: centerShift(before, waitingEl.getBoundingClientRect()) }, { transform: 'none' }], {
                duration,
                easing: easing('in-out'),
              }).finished
            })
            element.dataset.moving = ''
            // Same scale on the deck as in the waiting row: the vehicle only moves, upright cars and vans alike.
            const boarding = motion.animate(element, [{ transform: 'none' }, { transform: `translate(${target.x + target.width / 2 - (first.x + first.width / 2)}px, ${target.y + target.height / 2 - (first.y + first.height / 2)}px)` }], {
              duration,
              easing: easing('in-out'),
              fill: 'forwards',
            })
            return Promise.all([
              ...sliding,
              boarding.finished.then(() => {
                if (!alive()) return
                element.remove()
                carEls.delete(event.carId)
                renderBerth(event.berth, ferry, event.ferry, track.capacity[event.berth], track.used[event.berth], next)
              }),
            ])
          },
        }
      case 'depart':
        return {
          step: step('ferry', DEPARTURE_LEAD, true),
          run(duration) {
            renderBadges(false)
            return Promise.all(
              event.departures.map(({ berth }) => {
                const ship = part(berth, '.ship')
                const ghost = ship.cloneNode(true) as HTMLElement
                ghost.classList.add('ship-ghost')
                ship.after(ghost)
                ship.setAttribute('data-away', '')
                part(berth, '.ferry-waiting').hidden = true
                track.used[berth] = 0
                track.departed += 1
                renderSea(track.departed)
                return motion
                  .animate(ghost, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], {
                    duration,
                    easing: easing('in-out'),
                    fill: 'forwards',
                  })
                  .finished.then(() => ghost.remove())
              }),
            )
          },
        }
      case 'arrive':
        return {
          step: step('ferry', 1),
          run(duration) {
            track.capacity[event.berth] = event.capacity
            const schedule = game.rules.schedules[event.berth]
            renderBerth(event.berth, schedule[event.ferry], event.ferry, event.capacity, 0, schedule[event.ferry + 1] ?? null)
            const ship = part(event.berth, '.ship')
            ship.removeAttribute('data-away')
            return motion.animate(ship, [{ transform: 'translateY(-45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], {
              duration,
              easing: easing('in-out'),
            }).finished
          },
        }
      case 'scheduleComplete':
        return {
          step: step('fade', 0),
          run(duration) {
            renderBerth(event.berth, null, 0, 0, 0, null)
            part(event.berth, '.ship').removeAttribute('data-away')
            return motion.animate(part(event.berth, '.ferry-info'), [{ opacity: 0 }, { opacity: 1 }], { duration }).finished
          },
        }
      case 'gate':
        return {
          step: step('fade', 0),
          run: async () => {
            gateEls[event.gate].dataset.open = String(event.open)
          },
        }
      case 'turn':
        return {
          step: step('fade', 0),
          run: async () => {
            const element = carElement(event.carId)
            setTurn(element, event.dir)
            setPose(element, event.carId, event.dir)
          },
        }
      case 'thaw':
        return {
          step: step('fade', 0),
          run(duration) {
            const number = carEls.get(event.carId)?.querySelector('.ice-number')
            if (!number) return Promise.resolve()
            number.textContent = String(event.remaining)
            return motion.animate(number, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration }).finished
          },
        }
      case 'iceCrack':
        return {
          step: step('ice', 0),
          run(duration) {
            const shell = carEls.get(event.carId)?.querySelector('.car-ice')
            if (!shell) return Promise.resolve()
            shell.replaceChildren()
            const shards = Array.from({ length: 6 }, (_, index) => {
              const shard = document.createElement('span')
              shard.className = 'ice-shard'
              shell.append(shard)
              const angle = (index / 6) * Math.PI * 2
              return motion.animate(
                shard,
                [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(angle) * 60}%, ${Math.sin(angle) * 60}%) rotate(${index * 40}deg)`, opacity: 0 }],
                { duration, easing: easing('out'), fill: 'forwards' },
              ).finished
            })
            return Promise.all(shards).then(() => {
              if (alive()) shell.remove()
            })
          },
        }
      case 'tide':
        return {
          step: step('tide', 0),
          run(duration) {
            renderSea(event.departures)
            return motion.animate(find('.sea-icon', seaEl), [{ transform: `translateY(${event.phase === 1 ? -6 : 6}px)` }, { transform: 'none' }], {
              duration,
              easing: easing('in-out'),
            }).finished
          },
        }
      case 'reveal':
        return {
          step: step('tarp', 0),
          run(duration) {
            const element = carEls.get(event.carId)
            const cover = element?.querySelector('.car-cover')
            if (!element || !cover) return Promise.resolve()
            return motion
              .animate(cover, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration, fill: 'forwards' })
              .finished.then(() => {
                if (alive()) renderCar(element, event.carId, legalExits(game).includes(event.carId), arrowOf(game, event.carId))
              })
          },
        }
      case 'lose':
        return event.reason === 'queueFull' ? { step: step('full-queue', 1), run: () => flash(queueEl, 'full-queue') } : { step: step(null, 0), run: async () => undefined }
      case 'win':
        return { step: step(null, 0), run: async () => undefined }
    }
  }

  async function playEvents(before: Game, moveEvents: readonly GameEvent[]) {
    const gen = generation
    const track: Track = {
      queue: [...before.board.queue],
      used: [...before.board.deck],
      capacity: [...before.board.capacity],
      departed: before.board.ferry[0] + before.board.ferry[1],
    }
    const plays = moveEvents.map((event) => played(event, track, gen))
    const durations = cascadeDurations(
      plays.map(({ step }) => step),
      motion.duration('cascade-max'),
    )
    const pending: Promise<unknown>[] = []
    for (const [index, { step, run }] of plays.entries()) {
      await motion.running()
      if (gen !== generation) return
      events.feedback?.(moveEvents[index])
      lessons.event(moveEvents[index])
      const done = run(durations[index])
      if (step.lead >= 1) await done
      else {
        pending.push(done)
        await motion.wait(durations[index] * step.lead)
      }
      if (gen !== generation) return
    }
    await Promise.all(pending)
    if (gen !== generation) return
    finishMove(before.status)
  }

  function setBusy(value: boolean) {
    busy = value
    gameEl.dataset.busy = String(value)
  }

  function finishMove(previous: GameStatus) {
    sync()
    setBusy(false)
    lessons.settle(game)
    const status = game.status
    if (status.phase !== 'playing' && previous.phase === 'playing') events.attemptEnded?.({ status, game })
  }

  function tapCar(carId: number) {
    if (busy || inputLocked || externalPause || dialog.open) return
    const result = exitCar(game, carId)
    if (!result.ok) {
      if (result.rejection.kind === 'notOnGrid' || result.rejection.kind === 'notPlaying') return
      void showRejection(carId, result.rejection)
      lessons.rejected(result.rejection)
      events.feedback?.({ type: 'rejected', rejection: result.rejection })
      return
    }
    const before = game
    game = result.game
    refocusGrid = gameEl.contains(document.activeElement) && document.activeElement === carEls.get(carId)
    setBusy(true)
    clearRamps()
    lessons.accepted()
    events.exitAccepted?.(game)
    void playEvents(before, result.events)
  }

  /** Undo, +1 space and Shuffle: the new game glides into place, then reveals play. */
  async function applyBooster(next: Game, boosterEvents: readonly GameEvent[]) {
    const gen = generation
    const previous = game.status
    game = next
    setBusy(true)
    lessons.accepted()
    await syncGliding()
    if (gen !== generation) return
    if (boosterEvents.length > 0) await playEvents(game, boosterEvents)
    else finishMove(previous)
  }

  function runShuffleWorker(current: Game): Promise<ShuffleResult | 'cancelled'> {
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./shuffle.worker.ts', import.meta.url), { type: 'module' })
      const stop = (outcome: ShuffleResult | 'cancelled') => {
        clearTimeout(timer)
        worker.terminate()
        cancelShuffle = null
        resolve(outcome)
      }
      const timer = setTimeout(() => stop('cancelled'), SHUFFLE_TIMEOUT_MS)
      cancelShuffle = () => stop('cancelled')
      worker.addEventListener('message', (message: MessageEvent<ShuffleResult>) => stop(message.data))
      worker.addEventListener('error', (error) => {
        clearTimeout(timer)
        worker.terminate()
        cancelShuffle = null
        reject(new Error(`Shuffle worker failed: ${error.message}`))
      })
      worker.postMessage(current)
    })
  }

  // -------------------------------------------------------------------------------------------------------------
  // Ramps, focus and keys

  function clearRamps() {
    for (const berth of BERTHS) part(berth, '.ramp').removeAttribute('data-ready')
  }

  function showRamp(carId: number) {
    clearRamps()
    if (busy || game.board.carCell[carId] < 0) return
    const berth = rampFor(game, carId)
    if (berth !== null) part(berth, '.ramp').setAttribute('data-ready', '')
  }

  const carOf = (target: EventTarget | null): number | null => {
    const button = target instanceof Element ? target.closest<HTMLButtonElement>('.car') : null
    return button && button.parentElement === boardEl ? Number(button.dataset.car) : null
  }

  /**
   * A car under cells smaller than a tap target also takes taps around it (layout.ts `tapReach`): the nearest car whose
   * cell, widened by the reach, holds the point. A tap on a car itself always goes to that car.
   */
  function carNear(x: number, y: number): number | null {
    const reach = tapReach(cellSize, px('--grid-gap'), px('--target-min'))
    let nearest: { carId: number; distance: number } | null = null
    for (const [carId, element] of carEls) {
      if (element.parentElement !== boardEl) continue
      const box = element.getBoundingClientRect()
      const dx = Math.max(box.left - x, 0, x - box.right)
      const dy = Math.max(box.top - y, 0, y - box.bottom)
      const distance = Math.hypot(dx, dy)
      if (dx <= reach && dy <= reach && (nearest === null || distance < nearest.distance)) nearest = { carId, distance }
    }
    return nearest?.carId ?? null
  }

  boardArea.addEventListener('click', (event) => {
    const carId = carOf(event.target) ?? carNear(event.clientX, event.clientY)
    if (carId !== null) tapCar(carId)
  })
  boardEl.addEventListener('focusin', (event) => {
    const carId = carOf(event.target)
    if (carId === null) return
    rovingCar = carId
    updateRoving()
    showRamp(carId)
  })
  boardEl.addEventListener('focusout', clearRamps)
  boardEl.addEventListener('keydown', (event) => {
    const dir = ARROW_KEYS[event.key]
    const carId = carOf(event.target)
    if (dir === undefined || carId === null) return
    event.preventDefault()
    const cars = gridCars()
    const from = cars.find((car) => car.id === carId)
    const target = from ? nearestCar(cars, from, dir) : null
    if (target) carEls.get(target.id)?.focus()
  })

  const onKey = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || dialog.open) return
    event.preventDefault()
    events.pauseRequested?.()
  }
  window.addEventListener('keydown', onKey)

  find('.pause-button').addEventListener('click', () => events.pauseRequested?.())
  find('.tools').addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.tool') : null
    if (!button || inputLocked || externalPause) return
    const tool = button.dataset.tool
    if (tool === 'schedule') return openSchedule()
    if (busy) return
    const booster = BOOSTERS.find((id) => id === tool)
    if (booster) events.boosterRequested?.(booster)
  })

  // -------------------------------------------------------------------------------------------------------------
  // Schedule window: pauses the game while open, Esc and the cross close it.

  function openSchedule() {
    for (const berth of BERTHS) {
      const view = berthView(game, berth)
      const ferries = view.active ? [view.active, ...view.upcoming] : []
      find(`.schedule-list[data-berth="${berth}"]`, dialog).innerHTML = scheduleListHtml(t, ferries, view.active ? view.capacity : null)
    }
    motion.pause()
    dialog.showModal()
    events.scheduleOpened?.()
  }
  find('.schedule-close', dialog).addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => {
    if (!externalPause) motion.resume()
    scheduleButton.focus()
    events.scheduleClosed?.()
  })

  // -------------------------------------------------------------------------------------------------------------
  // Layout over the backdrop (layout.ts): the portrait picture at the window height, the game one column on its free
  // places, one cell size for the whole campaign.

  const systemReduced = matchMedia('(prefers-reduced-motion: reduce)')
  const zoneEls = { sea: berthsEl, notes: notesEl, board: boardArea, tools: toolsEl }
  /** Every +1 space of the attempt lengthens the waiting row, so the scale leaves room for the longest. */
  const queuePlaces = game.board.queueCapacity + options.spaceLimit
  backdropEl.innerHTML = backdropSvg(port, { orientation: 'portrait', upgrades: options.upgrades, imageUrl: backdropImageUrl(port.id, 'portrait') })
  backdropFill.innerHTML = backdropEl.innerHTML
  backdropFill.querySelector('svg')?.setAttribute('preserveAspectRatio', 'xMidYMid slice')

  function layoutScreen() {
    const screenHeight = document.documentElement.clientHeight
    // Labels and buttons grow with a tall window, never below their size, so targets stay at least 44 px.
    const uiScale = Math.max(1, screenHeight / UI_REFERENCE_HEIGHT)
    gameEl.style.setProperty('--ui-scale', String(uiScale))
    const style = getComputedStyle(safeProbe)
    const safe = {
      top: Number.parseFloat(style.paddingTop),
      right: Number.parseFloat(style.paddingRight),
      bottom: Number.parseFloat(style.paddingBottom),
      left: Number.parseFloat(style.paddingLeft),
    }
    const margin = px('--space-2')
    const tool = find('.tool', toolsEl)
    const toolHeight = Number.parseFloat(getComputedStyle(tool).minHeight) * uiScale
    const toolRowGap = Number.parseFloat(getComputedStyle(toolsEl).rowGap)
    const toolRows = (zoneWidth: number) => (zoneWidth >= TOOLS_ONE_ROW_WIDTH * uiScale ? 1 : 2)
    const screenWidth = gameEl.clientWidth
    const [title, ...right] = [...topbarEl.children].map((element) => element.getBoundingClientRect().width)
    // One-line labels: the priority marks over the ferries, and the tip under the quay with the same height (game.css
    // `.ferry-badge`, `.tip`), above the label of the waiting row that rises over its kerb. A hidden mark keeps its box.
    const label = part(0, '.ferry-badge').getBoundingClientRect().height + px('--space-1')
    const queueLabelRise = queueEl.getBoundingClientRect().top - queueFree.getBoundingClientRect().top
    const layout = gameLayout(
      {
        width: screenWidth,
        height: screenHeight,
        inset: { top: safe.top + margin, right: safe.right + margin, bottom: safe.bottom + margin, left: safe.left + margin },
        topBar: { height: topbarEl.offsetHeight + margin, left: title, right: right.reduce((sum, width) => sum + width + margin, 0) },
        gap: margin,
      },
      {
        grid: CAMPAIGN_GRID,
        levelRows: height,
        cellGap: px('--grid-gap'),
        pad: margin,
        queuePlaces,
        tools: (zoneWidth) => toolRows(zoneWidth) * toolHeight + (toolRows(zoneWidth) - 1) * toolRowGap + TOOL_BADGE_OVERHANG,
        marks: label,
        notes: label,
        queueLabel: Math.max(0, queueLabelRise),
        target: px('--target-min'),
      },
    )
    const { stage, zones, cell, ship } = layout
    cellSize = cell
    gameEl.style.height = `${screenHeight}px`
    gameEl.style.setProperty('--cell', `${cell}px`)
    gameEl.style.setProperty('--ship-h', `${ship.height}px`)
    gameEl.style.setProperty('--ship-visible', `${ship.visible}px`)
    gameEl.style.setProperty('--marks', `${label}px`)
    boxStyle(backdropEl, stage)
    backdropEl.toggleAttribute('data-moved', stage.top > 0)
    // The blurred copy fills the sides of a wide window and the band above a picture moved down with the ferries.
    backdropFill.hidden = stage.width >= screenWidth && stage.top === 0
    topbarEl.style.left = `${layout.topBar.left}px`
    topbarEl.style.right = `${layout.topBar.right}px`
    for (const [name, element] of Object.entries(zoneEls)) boxStyle(element, zones[name as keyof typeof zoneEls])
    // The grid of the level stands right under the waiting row, the boosters right under it.
    boardArea.style.paddingTop = `${layout.tapRoom}px`
    // The waiting row is as long as its places and stands in the middle of the quay.
    Object.assign(queueEl.style, { left: `${zones.queue.left + zones.queue.width / 2}px`, top: `${zones.queue.top + zones.queue.height / 2}px` })
    toolsEl.dataset.rows = String(toolRows(zones.tools.width))
    toolsEl.toggleAttribute('data-beside', layout.toolsBeside)
    notesEl.toggleAttribute('data-beside', layout.notesBeside)

    // An upgrade is shown whole or not at all: one cut by the screen edge or standing behind the top bar or the
    // boosters is hidden.
    const origin = gameEl.getBoundingClientRect()
    const covers = [
      ...[...topbarEl.children].map((element) => element.getBoundingClientRect()),
      ...[...toolsEl.children].map((element) => {
        const box = element.getBoundingClientRect()
        return new DOMRect(box.x, box.y - TOOL_BADGE_OVERHANG, box.width, box.height + TOOL_BADGE_OVERHANG)
      }),
    ]
    for (const upgrade of backdropEl.querySelectorAll<SVGElement>('[data-upgrade]')) {
      const box = upgrade.getBoundingClientRect()
      const cut = box.left < origin.left || box.top < origin.top || box.right > origin.left + screenWidth || box.bottom > origin.top + screenHeight
      const behind = covers.some((cover) => box.left < cover.right && cover.left < box.right && box.top < cover.bottom && cover.top < box.bottom)
      upgrade.style.visibility = cut || behind ? 'hidden' : ''
    }
  }
  // The probe spans the width of the game at no height, so setting the game height does not observe itself; the window
  // height comes through `resize`.
  const resizeObserver = new ResizeObserver(layoutScreen)
  resizeObserver.observe(safeProbe)
  window.addEventListener('resize', layoutScreen)

  function applyMotionPreference() {
    motion.setReduced(options.reducedMotion)
    gameEl.dataset.motion = options.reducedMotion || systemReduced.matches ? 'reduced' : 'full'
  }
  systemReduced.addEventListener('change', applyMotionPreference)

  applyMotionPreference()
  renderCoins()
  sync()
  layoutScreen()
  lessons.settle(game)

  return {
    get game() {
      return game
    },
    undo() {
      if (busy) return false
      const result = undo(game)
      if (!result.ok) return false
      void applyBooster(result.game, result.events)
      return true
    },
    addSpace() {
      if (busy) return false
      const result = addSpace(game)
      if (!result.ok) return false
      void applyBooster(result.game, result.events)
      return true
    },
    async shuffle() {
      if (busy) return 'busy'
      if (!canShuffle(game)) return 'unavailable'
      const gen = generation
      setBusy(true)
      const result = await runShuffleWorker(game)
      if (gen !== generation) return 'cancelled'
      if (result === 'cancelled' || !result.ok) {
        setBusy(false)
        if (result === 'cancelled') showTip('game.screen.shuffleCancelled', true)
        else if (result.reason === 'unsolvable') showTip('game.screen.shuffleFailed', true)
        return result === 'cancelled' ? 'cancelled' : result.reason
      }
      await applyBooster(result.game, result.events)
      return 'shuffled'
    },
    restart() {
      generation += 1
      cancelShuffle?.()
      motion.finishAll()
      for (const element of gameEl.querySelectorAll('.ship-ghost')) element.remove()
      for (const element of carEls.values()) element.remove()
      carEls.clear()
      boarded.clear()
      game = createGame(level, { levelNumber: options.levelNumber, spaceLimit: options.spaceLimit })
      if (externalPause || dialog.open) motion.pause()
      lessons.reset()
      setBusy(false)
      sync()
      lessons.settle(game)
    },
    pause() {
      externalPause = true
      gameEl.dataset.paused = 'true'
      motion.pause()
    },
    resume() {
      externalPause = false
      delete gameEl.dataset.paused
      if (!dialog.open) motion.resume()
    },
    setInputLocked(locked) {
      inputLocked = locked
      gameEl.toggleAttribute('data-locked', locked)
    },
    setBoosters(next) {
      boosters = next
      renderTools()
    },
    setCoins(next) {
      cancelAnimationFrame(countFrame)
      coins = next
      renderCoins()
    },
    countCoins(next) {
      const from = Number(coinCount.textContent)
      coins = next
      countCoinsFrom(from)
    },
    destroy() {
      generation += 1
      cancelShuffle?.()
      motion.finishAll()
      clearTimeout(tipTimer)
      cancelAnimationFrame(countFrame)
      resizeObserver.disconnect()
      window.removeEventListener('resize', layoutScreen)
      window.removeEventListener('keydown', onKey)
      systemReduced.removeEventListener('change', applyMotionPreference)
      root.replaceChildren()
    },
  }
}
