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
  legalExits,
  rampFor,
  tideState,
  undo,
} from '../../game/logic/game.ts'
import type { Berth, Cell, ExitRejection, FerryRules, Game, GameEvent, GameStatus, ShuffleResult } from '../../game/logic/types.ts'
import { backdropSvg, type Orientation } from '../../game/render/backdrop.ts'
import { backdropImageUrl } from '../../game/render/backdropImages.ts'
import { cascadeDurations, type Step } from '../../game/render/cascade.ts'
import { ferrySkinOverlaySvg, ferrySvg, type FerryLook } from '../../game/render/ferry.ts'
import { deckPlaces } from '../../game/render/deck.ts'
import { chevronSvg, coinSvg, deckCarSvg, iconSvg, paintedArrowHeadSvg, paintedArrowSvg, parkingSvg, switchArrowSvg } from '../../game/render/icons.ts'
import {
  ASPHALT,
  asphaltSpread,
  bayMiddle,
  carFat,
  DECK_GAP,
  DEPTH,
  HULL,
  PLANE,
  gameLayout,
  QUEUE,
  planeConvergence,
  planeDepth,
  planeFor,
  queuePlace,
  standing,
  tapReach,
  type Box,
  type LaneSpan,
  type ParkingPlane,
  type Standing,
  type Way,
} from '../../game/render/layout.ts'
import { DEFAULT_HULL, spriteAspect } from '../../game/render/spriteNames.ts'
import { hullSprite, paintedHullSprite, vehicleSprite } from '../../game/render/sprites.ts'
import { patchStyle } from '../../game/render/patchColour.ts'
import { vehicleSvg } from '../../game/render/vehicles.ts'
import { createTranslator, type MessageKey } from '../../i18n/index.ts'
import { colorName, ferryInfoHtml, ferryMarksHtml, scheduleListHtml } from './ferryCards.ts'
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
  /** Pulse the button that leads to the Schedule, where priority is explained, once at the first shared colour (from level 3). */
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
/** Window height at which the top bar, labels and buttons have their token size; taller windows scale them up. */
const UI_REFERENCE_HEIGHT = 900
const TIP_MS = 3000
/** Share of a departure after which the next ferry starts to arrive (the short overlap of §8). */
const DEPARTURE_LEAD = 2 / 3
/** Pieces the ice of a car breaks into when it thaws. */
const ICE_SHARDS = 6
/** The disc of a switch's number is this share of a cell across, at least `--mechanic-mark-min` (game.css `.switch-mark`). */
const SWITCH_MARK = 0.24
/** An arrow in a gap or margin is at most this share of a cell long and of its room (game.css `.car-chevron`). */
const [ARROW_OF_CELL, ARROW_OF_ROOM] = [0.39, 0.9]

const BERTHS: readonly Berth[] = [0, 1]
const BOOSTERS: readonly BoosterId[] = ['undo', 'shuffle', 'space']
/** Undo and Shuffle are the large round buttons; +1 space and the Schedule are in the panel of the small one. */
const ROUND_TOOLS: readonly BoosterId[] = ['undo', 'shuffle']
const TURN: Record<Direction, number> = { N: 0, E: 90, S: 180, W: 270 }
const STEP: Record<Direction, Cell> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }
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
  const counts = '<span class="tool-stock" aria-hidden="true"></span><span class="tool-gift" aria-hidden="true"></span>'
  // The round buttons show only their icon, as in the reference; their name is the accessible label.
  const roundToolHtml = (tool: BoosterId) =>
    `<button type="button" class="tool tool-round" data-tool="${tool}">${iconSvg(tool)}<span class="visually-hidden">${t(toolLabel[tool])}</span>${counts}</button>`
  const panelToolHtml = (tool: BoosterId | 'schedule') =>
    `<button type="button" class="tool" data-tool="${tool}">${iconSvg(tool)}<span class="tool-label">${t(toolLabel[tool])}</span>${tool === 'schedule' ? '' : counts}</button>`
  const berthName = (berth: Berth) => t(berth === 0 ? 'game.berth.left' : 'game.berth.right')
  const berthHtml = (berth: Berth) => `
    <section class="berth" data-berth="${berth}" aria-label="${berthName(berth)}" style="--berth-mark: ${berthMark(berth)}">
      <div class="dock">
        <div class="ship-wrap">
          <div class="ship">
            <div class="ship-picture"></div>
            <div class="deck"></div>
            <div class="ramp"><span class="ramp-shadow"></span><span class="ramp-body"><span class="ramp-plate"></span><span class="ramp-chevrons">${chevronSvg()}</span></span></div>
            <div class="ferry-info visually-hidden"></div>
            <div class="ferry-marks" aria-hidden="true" hidden></div>
          </div>
          <span class="ramp-barrier" aria-hidden="true"><span class="barrier-post"></span><span class="barrier-arm"></span><span class="barrier-post"></span></span>
          <p class="ferry-waiting" hidden>${t('game.berth.waitingPartner')}</p>
        </div>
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
      <div class="berths zone">${BERTHS.map(berthHtml).join('')}<span class="pair-line" data-mechanic="pairs" aria-hidden="true" hidden></span></div>
      <div class="sea-notes zone">
        <p class="tip" role="status" hidden></p>
        <p class="sea" data-mechanic="tide" hidden></p>
      </div>
      <section class="queue zone" aria-label="${t('game.queue.label')}">
        <p class="queue-free visually-hidden"></p>
        <div class="queue-slots"><span class="asphalt"></span></div>
      </section>
      <div class="board-area zone">
        <div class="board" role="group" aria-label="${t('game.screen.parking')}"><span class="asphalt"></span></div>
      </div>
      <nav class="tools zone">
        ${ROUND_TOOLS.map(roundToolHtml).join('')}
        <div class="tool-more">
          <button type="button" class="tool tool-round" data-tool="more" aria-expanded="false" aria-controls="game-tool-panel" aria-label="${t('game.screen.boosters.more')}">${iconSvg('more')}</button>
          <div class="tool-panel" id="game-tool-panel" hidden>${panelToolHtml('space')}${panelToolHtml('schedule')}</div>
        </div>
      </nav>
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
  // Development only: the reference over the screen to lay it out against (referenceOverlay.ts), never in a build.
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('reference')) {
    void import('./referenceOverlay.ts').then(({ showReference }) => showReference(gameEl))
  }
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
  const moreButton = find<HTMLButtonElement>('[data-tool="more"]')
  const toolPanel = find('.tool-panel')
  const seaEl = find('.sea')
  const tipEl = find('.tip')
  const coinCount = find('.coin-count')
  const coinLabel = find('.coins .visually-hidden')
  const dialog = find<HTMLDialogElement>('dialog.schedule')
  const berthEls = BERTHS.map((berth) => find(`.berth[data-berth="${berth}"]`))
  const pairLine = find('.pair-line')
  const part = (berth: Berth, selector: string) => find(selector, berthEls[berth])
  const motion = createMotion(gameEl, find('.motion-timer'))
  const reduced = () => gameEl.dataset.motion === 'reduced'
  const carEls = new Map<number, HTMLButtonElement>()
  /** Car ID per `berth:ferry:deck unit` it boarded from (see `deckHtml`). */
  const boarded = new Map<string, number>()
  const gateEls: HTMLElement[] = []
  const easing = (name: 'out' | 'in-out') => getComputedStyle(gameEl).getPropertyValue(`--ease-${name}`).trim()
  const px = (name: string) => Number.parseFloat(getComputedStyle(gameEl).getPropertyValue(name))
  /** Cell size of the current layout in CSS px, and the box of the waiting row (`layoutScreen`). */
  let cellSize = 0
  /** The shorter side of a cell, its depth: it sets how far the tap area of a small car reaches. */
  let tapSize = 0
  let queueBox: Box | null = null
  let queueCapacity = game.board.queueCapacity
  /** The parking in perspective of the current layout (`layoutScreen`). */
  let parking: ParkingPlane | null = null

  // -------------------------------------------------------------------------------------------------------------
  // Static board: parking lots, gates and one-way lanes

  const place = (element: HTMLElement, [x, y]: Cell) => {
    element.style.gridColumn = String(x + 1)
    element.style.gridRow = String(y + 1)
  }
  const directionName = (dir: Direction) => t(`game.car.directions.${dir}`)

  // The cells of the grid are bare asphalt: they only hold the grid together; the lanes are painted over them
  // (`renderLanes`).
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
    // Only the picture is replaced: the ice over it stays (`renderIce`).
    const body = find('.car-body', element)
    body.querySelector(':scope > .vehicle-sprite, :scope > .vehicle-body')?.remove()
    body.insertAdjacentHTML(
      'afterbegin',
      sprite ? `<img class="vehicle-sprite" src="${sprite.url}" alt="" draggable="false"${sprite.mirrored ? ' data-mirrored' : ''}>` : vehicleSvg(type),
    )
  }

  /**
   * The frost over the picture of a frozen car with the departures it still needs in it (LOG, v1.4 "Mechaniky"); gone
   * when the car has thawed.
   */
  function renderIce(element: HTMLButtonElement, left: number) {
    const body = find('.car-body', element)
    const shell = body.querySelector('.car-ice')
    if (left === 0) return shell?.remove()
    if (shell) return void (find('.ice-number', shell).textContent = String(left))
    body.insertAdjacentHTML('beforeend', `<span class="car-ice" aria-hidden="true"><b class="ice-number">${left}</b></span>`)
  }

  /**
   * Where the arrow in front of a car is painted (LOG, v1.4 chevrons): a white arrow as in the reference in the cell
   * ahead when it is free, a chevron in the gap when a car, a gate or a one-way lane stands there, and in the margin of
   * the parking at the edge of the grid.
   */
  function frontOf(carId: number): 'free' | 'gap' | 'edge' {
    const ahead = aheadOf(carId)
    return ahead === null ? 'edge' : ahead.taken ? 'gap' : 'free'
  }

  /** The cell in front of a car, whether it is taken and by which car; null beyond the grid. */
  function aheadOf(carId: number): { taken: boolean; carId: number | null } | null {
    const head = game.board.carCell[carId]
    const [dx, dy] = STEP[arrowOf(game, carId)]
    const [x, y] = [(head % width) + dx, Math.floor(head / width) + dy]
    if (x < 0 || y < 0 || x >= width || y >= height) return null
    const car = gridCars().find(({ cells }) => cells.some(([cx, cy]) => cx === x && cy === y))
    const taken = car !== undefined || game.rules.gates.some((gate) => gate.cell[0] === x && gate.cell[1] === y) || game.rules.onewayAt[y * width + x] !== null
    return { taken, carId: car?.id ?? null }
  }

  /**
   * How far the picture of a car on the parking lies inside the edges of its cells, in px of the plane: from its left
   * and right edge, and from its far and near edge (by what its picture covers of the plane, layout.ts `standing`).
   */
  function insetOf(carId: number): Record<Direction, number> | null {
    const parked = parkedOf(carId)
    const stand = standingOf(parked)
    if (stand === null || parking === null) return null
    const [xs, ys] = [parked.cells.map(([x]) => x), parked.cells.map(([, y]) => y)]
    const gap = px('--grid-gap')
    const across = (Math.max(...xs) - Math.min(...xs) + 1) * (cellSize + gap) - gap
    const deep = parking.rows.slice(Math.min(...ys), Math.max(...ys) + 1).reduce((sum, row) => sum + row + gap, -gap)
    const side = (across - stand.picture.width) / 2
    return { W: side, E: side, S: stand.footprint.bottom, N: deep - stand.footprint.bottom - stand.footprint.depth }
  }

  /**
   * The free asphalt in front of a car whose cell ahead is taken or beyond the grid, for its arrow (game.css
   * `.car-chevron`): from the front of its picture to the picture of the car ahead, or to the edge of the asphalt.
   */
  function paintArrowRoom(element: HTMLElement, carId: number) {
    const own = insetOf(carId)
    const ahead = aheadOf(carId)
    if (own === null || parking === null || (ahead !== null && !ahead.taken)) return
    const dir = arrowOf(game, carId)
    const facing: Record<Direction, Direction> = { N: 'S', S: 'N', E: 'W', W: 'E' }
    const margin: Record<Direction, number> = { N: parking.margin.far, S: parking.margin.near, E: parking.margin.side, W: parking.margin.side }
    const beyond = ahead === null ? margin[dir] : px('--grid-gap') + (ahead.carId === null ? 0 : (insetOf(ahead.carId)?.[facing[dir]] ?? 0))
    element.style.setProperty('--room-from', `${-own[dir]}px`)
    element.style.setProperty('--room', `${own[dir] + beyond}px`)
  }

  /**
   * Keeps the arrows in gaps and margins off every picture as drawn (OK to sketch 6, point 1): the room of
   * `paintArrowRoom` counts with the pictures as they stand in the plane, but a picture drawn upright and moved towards
   * the middle of the plane (game.css `.board .car-body`) reaches a pixel or two further on screen, most in the edge
   * columns. Where it does, that end of the room is cut by the overlap and a pixel more, brought back into the plane by
   * the arrow's own scale on screen.
   */
  function fitArrowRooms() {
    const sprites = [...boardEl.querySelectorAll('.car:not([data-moving]) .vehicle-sprite')].map((sprite) => sprite.getBoundingClientRect())
    for (const { id } of gridCars()) {
      const element = carEls.get(id)
      if (!element || element.dataset.front === 'free' || element.hasAttribute('data-moving')) continue
      paintArrowRoom(element, id)
      const arrow = find('.car-chevron', element).getBoundingClientRect()
      const dir = arrowOf(game, id)
      const along = dir === 'E' || dir === 'W'
      const [lower, upper] = along ? [arrow.left, arrow.right] : [arrow.top, arrow.bottom]
      // Overlaps at the end towards the car (lower end for E and S) and at the end away from it.
      let [atStart, atEnd] = [0, 0]
      for (const sprite of sprites) {
        if (sprite.right <= arrow.left || sprite.left >= arrow.right || sprite.bottom <= arrow.top || sprite.top >= arrow.bottom) continue
        const [from, to] = along ? [sprite.left, sprite.right] : [sprite.top, sprite.bottom]
        const before = from + to < lower + upper
        const [behind, ahead] = dir === 'E' || dir === 'S' ? [before, !before] : [!before, before]
        if (behind) atStart = Math.max(atStart, dir === 'E' || dir === 'S' ? to - lower + 1 : upper - from + 1)
        if (ahead) atEnd = Math.max(atEnd, dir === 'E' || dir === 'S' ? upper - from + 1 : to - lower + 1)
      }
      if (atStart === 0 && atEnd === 0) continue
      const [roomFrom, room] = ['--room-from', '--room'].map((name) => Number.parseFloat(element.style.getPropertyValue(name)))
      const toPlane = Math.min(cellSize * ARROW_OF_CELL, room * ARROW_OF_ROOM) / (upper - lower)
      element.style.setProperty('--room-from', `${roomFrom + atStart * toPlane}px`)
      element.style.setProperty('--room', `${room - (atStart + atEnd) * toPlane}px`)
    }
  }

  /**
   * Where the disc with the ferry number of a car on a switch lies (LOG, v1.4 "kontrola celku a upřesnění mechanik"):
   * beside its arrow in a free cell ahead, else at the end of its way out of the grid (`data-switch-end`: `--end-d`
   * from the front of its cells along its way, `--end-aside` across it, `--end-mark` its size). There it lies beyond
   * the far margin, on the paving under the waiting row, as the cars of the far row stand up into that margin; at the
   * near edge and the sides in the margin and the paving beyond it up to the edge of the parking zone, as large as
   * they leave room for (at least `--mechanic-mark-min`). Discs at the end of one row or column stand side by side,
   * the one of the car nearest the edge first, alternately after and before the middle of the line, where an arrow at
   * the edge lies. Where even the smallest disc does not fit beside the cells, it moves along that edge to a row or
   * column whose edge cell leaves room for it, else, at a side, to the far corner of that side.
   */
  function placeSwitchMarks() {
    if (parking === null) return
    const gap = px('--grid-gap')
    const { rows, margin } = parking
    const [smallest, mark] = [px('--mechanic-mark-min'), Math.max(px('--mechanic-mark-min'), cellSize * SWITCH_MARK)]
    const rowTop = (row: number) => rows.slice(0, row).reduce((sum, depth) => sum + depth + gap, 0)
    const rowMiddle = (row: number) => rowTop(row) + rows[row] / 2
    const columnMiddle = (column: number) => column * (cellSize + gap) + cellSize / 2
    // The paving beyond the asphalt reaches to the window, under the parking only to the boosters below it. Measured
    // on screen from the edge cell of the disc's row or column, and brought back into the plane by its scale there.
    const [screen, tools] = [gameEl, toolsEl].map((element) => element.getBoundingClientRect())
    const lots = [...boardEl.querySelectorAll('.lot')]
    const lotAt = (x: number, y: number) => lots[y * width + x].getBoundingClientRect()
    type Edge = 'S' | 'E' | 'W'
    const room = (dir: Edge, line: number) => {
      if (dir === 'S') {
        const lot = lotAt(line, height - 1)
        const below = tools.top >= lot.bottom && tools.left < lot.right && lot.left < tools.right ? tools.top : screen.bottom
        return ((below - lot.bottom) * rows[height - 1]) / lot.height
      }
      const lot = lotAt(dir === 'E' ? width - 1 : 0, line)
      return ((dir === 'E' ? screen.right - lot.right : lot.left - screen.left) * cellSize) / lot.width
    }
    // From the edge of the cells to the middle of the disc, and its size.
    const end = (dir: Direction, line: number): { middle: number; size: number; tight: boolean } => {
      if (dir === 'N') return { middle: margin.far + gap + mark / 2, size: mark, tight: false }
      // The cars of the edge columns lean out with the plane: a disc at a side lies beyond the margin when it can. Below
      // the grid the plane grows towards the player faster than the scale of its last row: a gap keeps it in the window.
      const [lean, space] = [gap, room(dir, line)]
      const size = Math.max(smallest, Math.min(mark, space - lean))
      const wanted = dir === 'S' ? Math.max(margin.near / 2, size / 2) : margin.side + gap + size / 2
      const middle = Math.min(wanted, space - size / 2)
      return { middle, size, tight: middle < size / 2 + lean }
    }
    /** An edge cell beside which a disc fits: empty, or at a side with a car along the rows, narrower than its cell. */
    const clearAt = (x: number, y: number, dir: Edge) => {
      const standing = gridCars().find(({ cells }) => cells.some(([cx, cy]) => cx === x && cy === y))
      const blocked = game.rules.gates.some(({ cell }) => cell[0] === x && cell[1] === y) || game.rules.onewayAt[y * width + x] !== null
      if (blocked || (standing !== undefined && dir === 'S')) return false
      return standing === undefined || (game.rules.cars[standing.id].size === 1 && ['N', 'S'].includes(arrowOf(game, standing.id)))
    }
    const taken = new Set<string>()
    const ends = new Map<string, { element: HTMLElement; distance: number; dir: Direction; at: number }[]>()
    for (const { id, cells } of gridCars()) {
      const element = carEls.get(id)
      if (!element || game.rules.cars[id].switchBerth === null) continue
      if (frontOf(id) === 'free') {
        delete element.dataset.switchEnd
        continue
      }
      const dir = arrowOf(game, id)
      const [xs, ys] = [cells.map(([x]) => x), cells.map(([, y]) => y)]
      const toEdge = {
        N: rowTop(Math.min(...ys)),
        S: rowTop(height) - rowTop(Math.max(...ys) + 1),
        E: (width - 1 - Math.max(...xs)) * (cellSize + gap),
        W: Math.min(...xs) * (cellSize + gap),
      }[dir]
      const along = dir === 'N' || dir === 'S'
      const line = `${dir}:${along ? xs[0] : ys[0]}`
      ends.set(line, [...(ends.get(line) ?? []), { element, distance: toEdge, dir, at: along ? xs[0] : ys[0] }])
    }
    for (const discs of ends.values()) {
      discs.sort((a, b) => a.distance - b.distance)
      discs.forEach(({ element, distance, dir, at }, index) => {
        let place = end(dir, at)
        let aside = (index % 2 === 0 ? 1 : -1) * (cellSize * 0.1 + place.size / 2 + Math.floor(index / 2) * (place.size + gap))
        if (place.tight && dir !== 'N') {
          const along = dir === 'S'
          const [count, edge] = along ? [width, height - 1] : [height, dir === 'E' ? width - 1 : 0]
          const middleOf = along ? columnMiddle : rowMiddle
          const free = [...Array(count).keys()]
            .sort((a, b) => Math.abs(a - at) - Math.abs(b - at))
            .find((candidate) => (along ? clearAt(candidate, edge, dir) : clearAt(edge, candidate, dir)) && !taken.has(`${dir}:${candidate}`))
          taken.add(`${dir}:${free ?? 'corner'}`)
          // With every edge cell of a side taken: the far corner of that side, beyond the far margin.
          if (free !== undefined) {
            aside = middleOf(free) - middleOf(at)
            place = end(dir, free)
          } else if (!along) {
            // On the side edge of the grid, above it.
            const corner = end('N', 0)
            aside = -rowMiddle(at) - corner.middle
            place = { ...corner, middle: 0 }
          }
        }
        element.dataset.switchEnd = ''
        element.style.setProperty('--end-d', `${distance + place.middle}px`)
        element.style.setProperty('--end-aside', `${aside}px`)
        element.style.setProperty('--end-mark', `${place.size}px`)
      })
    }
  }

  /**
   * Only the vehicle sprite (and the tarp over a covered one): no arrow, colour mark or mechanic mark lies over it; its
   * direction is painted on the asphalt in front of it (`frontOf`). The mechanics of the car are named in its label and
   * in `data-mechanic`, where the lessons find them.
   */
  function renderCar(element: HTMLButtonElement, carId: number, legal: boolean, pose: Direction) {
    const car = game.rules.cars[carId]
    const covered = isCovered(game, carId)
    const ice = iceLeft(game, carId)
    if (element.dataset.covered !== String(covered)) {
      element.dataset.covered = String(covered)
      delete element.dataset.pose
      // A switch turns the arrow: it is painted bent, the number of the ferry whose departures turn it beside it.
      const arrow = car.switchBerth === null ? `${paintedArrowSvg()}${paintedArrowHeadSvg()}<span class="arrow-stem"></span>` : switchArrowSvg()
      const mark =
        car.switchBerth === null ? '' : `<span class="switch-mark" data-mechanic="switches" aria-hidden="true">${car.switchBerth + 1}</span>`
      element.innerHTML = `<span class="car-chevron">${arrow}</span>${mark}<span class="car-body"></span>${covered ? '<span class="car-cover"></span>' : ''}`
    }
    setPose(element, carId, pose)
    renderIce(element, ice)
    element.style.setProperty('--body', covered ? 'var(--tarp)' : `var(--car-${car.color.toLowerCase()})`)
    const mechanics = [car.size === 2 && 'vans', car.switchBerth !== null && 'switches', ice > 0 && 'ice', covered && 'tarp'].filter(Boolean)
    if (mechanics.length > 0) element.dataset.mechanic = mechanics.join(' ')
    else delete element.dataset.mechanic
    const dir = arrowOf(game, carId)
    setTurn(element, dir)
    element.dataset.legal = String(legal)
    element.dataset.size = String(car.size)
    element.dataset.color = covered ? 'W' : car.color
    if (game.board.carCell[carId] >= 0) {
      element.dataset.front = frontOf(carId)
      paintArrowRoom(element, carId)
    }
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

  /** Grid lines of the cells of a vehicle: a van spans its head and tail cells. */
  function spanCells(element: HTMLElement, cells: readonly Cell[]) {
    const [xs, ys] = [cells.map(([x]) => x), cells.map(([, y]) => y)]
    element.style.gridColumn = `${Math.min(...xs) + 1} / span ${Math.max(...xs) - Math.min(...xs) + 1}`
    element.style.gridRow = `${Math.min(...ys) + 1} / span ${Math.max(...ys) - Math.min(...ys) + 1}`
  }

  /** A vehicle as it stands on the parking: its cells, its way and the shape of its picture. */
  interface Parked {
    cells: readonly Cell[]
    way: Way
    aspect: number
  }

  function parkedOf(carId: number): Parked {
    const dir = arrowOf(game, carId)
    return { cells: cellsOf(game, carId), way: dir === 'N' || dir === 'S' ? 'along' : 'across', aspect: spriteAspect(vehicleType(carId), dir) }
  }

  /** The picture of a vehicle on the parking and its lane in the current layout (layout.ts `standing`). */
  function standingOf({ cells, way, aspect }: Parked): Standing | null {
    if (parking === null) return null
    const [xs, ys] = [cells.map(([x]) => x), cells.map(([, y]) => y)]
    return standing(parking, cellSize, px('--grid-gap'), [Math.min(...ys), Math.max(...ys)], Math.max(...xs) - Math.min(...xs) + 1, way, aspect)
  }

  /** Stands the picture of a car upright in the middle of its cells (game.css `.board .car-body`). */
  function standOnGrid(element: HTMLButtonElement, carId: number) {
    const stand = standingOf(parkedOf(carId))
    if (stand === null) return
    element.style.setProperty('--picture-w', `${stand.picture.width}px`)
    element.style.setProperty('--picture-h', `${stand.picture.height}px`)
    element.style.setProperty('--car-base', `${stand.base}px`)
    element.style.setProperty('--plane-k', String(stand.shrink))
    element.style.setProperty('--foot-bottom', `${stand.footprint.bottom}px`)
    element.style.setProperty('--foot-depth', `${stand.footprint.depth}px`)
    element.style.setProperty('--foot-width', `${stand.footprint.width}px`)
    paintArrowRoom(element, carId)
  }

  function placeOnGrid(element: HTMLButtonElement, carId: number) {
    if (element.parentElement !== boardEl) boardEl.append(element)
    element.disabled = false
    const cells = cellsOf(game, carId)
    spanCells(element, cells)
    // Middle of the car across the grid, in cells from its left: its upright picture leans with the plane (game.css).
    const xs = cells.map(([x]) => x)
    element.style.setProperty('--car-x', String((Math.min(...xs) + Math.max(...xs) + 1) / 2))
    standOnGrid(element, carId)
  }

  /**
   * The vehicle that last stood in each cell (`x,y`): the lanes are painted where vehicles stand and stay when they
   * leave, as on a real parking; a shuffle or a turned arrow paints them anew under the vehicles.
   */
  const parkedIn = new Map<string, Parked>()
  /** Vehicles whose lanes differ by more than this share across stand in lanes of their own. */
  const LANE_STEP = 0.02

  /**
   * Lanes as in the reference (BRIEF v1.4, "Oprava k bodu 2 náčrtu 4"): thin white lines along the sides of the
   * vehicles, none between the vehicles of a lane, which stand close nose to tail, and open at both ends. A lane runs
   * over the neighbouring cells of one column (vehicles along the rows) or one row (across them) whose vehicles need
   * the same width (layout.ts `standing`). Painted again when the vehicles move or the layout changes.
   */
  function renderLanes() {
    for (const lane of boardEl.querySelectorAll('.lane')) lane.remove()
    for (const { id } of gridCars()) {
      const parked = parkedOf(id)
      for (const [x, y] of parked.cells) parkedIn.set(`${x},${y}`, parked)
    }
    const spans = new Map<string, { way: Way; lane: LaneSpan }>()
    for (const [key, parked] of parkedIn) {
      const stand = standingOf(parked)
      if (stand !== null) spans.set(key, { way: parked.way, lane: stand.lane })
    }
    for (const way of ['along', 'across'] as const) {
      // Along the rows a lane runs down a column, across them along a row.
      const [lines, length] = way === 'along' ? [width, height] : [height, width]
      for (let line = 0; line < lines; line++) {
        let run: LaneSpan[] = []
        const paint = (end: number) => {
          if (run.length === 0) return
          const lane = document.createElement('span')
          lane.className = 'lane'
          lane.dataset.way = way
          const [start, count] = [end - run.length + 1, run.length]
          lane.style.gridColumn = way === 'along' ? String(line + 1) : `${start + 1} / span ${count}`
          lane.style.gridRow = way === 'along' ? `${start + 1} / span ${count}` : String(line + 1)
          const near = Math.min(...run.map((span) => span.bottom))
          lane.style.setProperty('--lane-bottom', `${near}px`)
          lane.style.setProperty('--lane-depth', `${Math.max(...run.map((span) => span.bottom + span.depth)) - near}px`)
          lane.style.setProperty('--lane-width', `${Math.max(...run.map((span) => span.width))}px`)
          boardEl.prepend(lane)
          run = []
        }
        for (let step = 0; step < length; step++) {
          const span = spans.get(way === 'along' ? `${line},${step}` : `${step},${line}`)
          if (span?.way !== way) {
            paint(step - 1)
            continue
          }
          // A narrower vehicle (a caravan behind a car) starts a lane of its own, so each fills its lane.
          const across = (lane: LaneSpan) => (way === 'along' ? lane.width : lane.depth)
          if (run.length > 0 && Math.abs(across(span.lane) / across(run[0]) - 1) > LANE_STEP) paint(step - 1)
          run.push(span.lane)
        }
        paint(length - 1)
      }
    }
  }

  function placeInQueue(element: HTMLButtonElement, start: number, size: number) {
    if (element.parentElement !== queueSlots) queueSlots.append(element)
    element.disabled = true
    element.tabIndex = -1
    element.style.gridRow = '1'
    element.style.gridColumn = `${start + 1} / span ${size}`
    element.style.setProperty('--car-x', String(start + size / 2))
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

  /** The waiting places share the width of the row (layout.ts `queuePlace`); set again when a place is added. */
  function sizeQueue(capacity: number) {
    if (queueBox === null || parking === null) return
    const place = queuePlace(queueBox, capacity, px('--grid-gap'), px('--queue-pad'), cellSize, parking)
    queueSlots.style.setProperty('--place-w', `${place.width}px`)
    queueSlots.style.setProperty('--place-h', `${place.height}px`)
    queueSlots.style.setProperty('--queue-car', `${place.size}px`)
    tipPlane(queueSlots, queueBox.height, 0.5)
    // A waiting car stands up from the near edge of its place: `--plane-k` brings its picture back to the middle of it.
    const depth = queueSlots.offsetHeight
    queueSlots.style.setProperty('--plane-k', String(bayMiddle(place.size / depth, planeConvergence(parking.perspective, depth))))
  }

  /**
   * Tips the parking or the waiting row back into the perspective of the parking (layout.ts `parkingPlane`) and lifts
   * it so the drawn plane, shorter than its box, lies at `place` of the free height of its band (0 its bottom, 1 its top).
   * The parking is drawn at its own size above its near edge (`drawnAs`, layout.ts `ParkingPlane.lift`), so its near
   * edge lies a little above the bottom of its box, which drops by as much.
   */
  function tipPlane(plane: HTMLElement, band: number, place: number, drawnAs?: ParkingPlane) {
    if (parking === null) return
    const depth = plane.offsetHeight
    const [drawn, raised] = drawnAs ? [drawnAs.height, drawnAs.raised] : [depth * planeDepth(planeConvergence(parking.perspective, depth)), 0]
    plane.style.setProperty('--plane-lift', `${Math.max(0, (band - drawn) * place) - raised}px`)
  }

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
    queueCapacity = capacity
    sizeQueue(capacity)
    const ordered = [...queueSlots.querySelectorAll<HTMLElement>('.slot')].sort((a, b) => Number(a.style.gridColumn) - Number(b.style.gridColumn))
    ordered.forEach((slot, unit) => {
      slot.toggleAttribute('data-taken', unit < used)
      slot.toggleAttribute('data-last', free === 1 && unit === used)
    })
    // Only for screen readers: the painted places show how many are free.
    queueFree.textContent = t('game.queue.free', { count: free })
    queueEl.toggleAttribute('data-last-free', free === 1)
  }

  // -------------------------------------------------------------------------------------------------------------
  // Berths and sea

  /**
   * The places on the active ferry of `berth` (render/deck.ts), painted on the deck in 2 columns and 2 rows shortened into
   * the depth like the parking: an open empty one with the light outline of a car, a closed one (beyond the capacity)
   * darkened and hatched, a vehicle of 2 over both places of its column. A loaded vehicle stands upright in the middle of
   * its place, seen from behind in the ferry colour, with its shadow. The boarding events remember each vehicle at the unit it started from, so the deck is read back from there
   * after Undo or Shuffle too. `arriving` is drawn hidden: the boarding car drives there.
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
      .map(({ column, row, rows, vehicle, open }) => {
        const grid = `grid-column: ${column + 1}; grid-row: ${row + 1} / span ${rows}`
        if (vehicle === null) return open ? `<span class="deck-unit" style="${grid}">${deckMark}</span>` : `<span class="deck-unit" data-closed style="${grid}"></span>`
        const carId = vehicles[vehicle]
        const sprite = vehicleSprite(carId < 0 ? 'car' : vehicleType(carId), 'N', ferry.color)?.url
        const marks = `${sizes[vehicle] > 1 ? ' data-span="2"' : ''}${carId >= 0 && carId === arriving ? ' data-arriving' : ''}`
        return `<span class="deck-unit" data-filled${marks} style="${grid}"><span class="deck-vehicle" data-color="${ferry.color}">${sprite ? spriteImg(sprite, 'deck-sprite') : ''}</span></span>`
      })
      .join('')
  }

  const deckMark = deckCarSvg()

  // The equipped skin: its hull sprite, with the pennant of the skin on the bridge (gold-rimmed for the gold variant).
  // The hull is painted in the colour of the cars it carries (`renderBerth`); the ramp hangs from its stern (`.ramp`).
  // An empty berth shows no ferry, so the plain hull is only the first picture before the ferry arrives.
  const hull = options.skin.look.hullSprite ?? DEFAULT_HULL
  const hullUrl = hullSprite(hull)
  for (const berth of BERTHS) {
    const picture = part(berth, '.ship-picture')
    picture.innerHTML = hullUrl ? `${spriteImg(hullUrl, 'hull-sprite')}${ferrySkinOverlaySvg(options.skin)}` : ferrySvg(options.skin)
    if (options.skin.gold) {
      picture.dataset.gold = ''
      picture.style.setProperty('--ship-rim', options.skin.gold.trim)
    }
  }

  /** The ferry at each berth as drawn, for the order of two ferries of one colour (`renderOrder`). */
  const shownFerry: ({ color: FerryRules['color']; pair: string | null; free: number; used: number } | null)[] = [null, null]

  /**
   * Two ferries of one colour that both have room (logic `leftHasPriority`): the later one, the right, is dimmed and
   * its ramp closed by a striped barrier until it starts loading (LOG, v1.4 "Pořadí trajektů"). No number, no label.
   */
  function renderOrder() {
    const [left, right] = shownFerry
    const later = left !== null && right !== null && left.color === right.color && left.free > 0 && right.free > 0 && right.used === 0
    part(1, '.ship').toggleAttribute('data-later', later)
    part(0, '.ship').removeAttribute('data-later')
    // Both active ferries of one pair: a line painted on the quay joins their ramps (LOG, v1.4 "kontrola celku a
    // upřesnění mechanik"); the code beside each ramp tells the pair.
    pairLine.hidden = left === null || right === null || left.pair === null || left.pair !== right.pair
  }

  function renderBerth(berth: Berth, ferry: FerryRules | null, ferryIndex: number, capacity: number, used: number, arriving: number | null = null) {
    shownFerry[berth] = ferry && { color: ferry.color, pair: ferry.pair, free: capacity - used, used }
    renderOrder()
    part(berth, '.ferry-info').innerHTML = ferryInfoHtml(t, ferry, capacity, used)
    const marks = part(berth, '.ferry-marks')
    marks.innerHTML = ferryMarksHtml(t, ferry, capacity)
    marks.hidden = marks.innerHTML === ''
    berthEls[berth].setAttribute('aria-label', ferry ? berthName(berth) : `${berthName(berth)}, ${t('game.berth.none')}`)
    const deck = part(berth, '.deck')
    deck.innerHTML = deckHtml(berth, ferryIndex, ferry, capacity, used, arriving)
    const ship = part(berth, '.ship')
    ship.toggleAttribute('data-empty', ferry === null)
    if (ferry) ship.setAttribute('style', patchStyle(ferry.color))
    else ship.removeAttribute('style')
    if (ferry) ship.dataset.color = ferry.color
    else delete ship.dataset.color
    const sprite = part(berth, '.ship-picture').querySelector<HTMLImageElement>('.hull-sprite')
    const painted = ferry ? paintedHullSprite(hull, ferry.color) : undefined
    if (sprite && painted) sprite.src = painted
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
      button.toggleAttribute('data-out', stock + gift === 0)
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
    renderLanes()
    fitArrowRooms()
    placeSwitchMarks()
    for (const berth of BERTHS) {
      const view = berthView(game, berth)
      renderBerth(berth, view.active, board.ferry[berth], view.capacity, view.used)
      part(berth, '.ship').removeAttribute('data-away')
      part(berth, '.ferry-waiting').hidden = !view.waitingForPartner
    }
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
    const [dx, dy] = STEP[dir]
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
      queue: queueEl,
      scheduleOpener: moreButton,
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
      case 'ice':
        return flash(carEls.get(carId)?.querySelector('.car-ice'), 'wrong-tap')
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
            renderBerth(event.berth, ferry, event.ferry, track.capacity[event.berth], track.used[event.berth], event.carId)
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
            // A car on the deck is drawn at its own size (layout.ts `DECK_CAR`), smaller or larger than in the row.
            const scale = Math.min(target.width, target.height) / Math.min(first.width, first.height)
            const boarding = motion.animate(element, [{ transform: 'none' }, { transform: `translate(${target.x + target.width / 2 - (first.x + first.width / 2)}px, ${target.y + target.height / 2 - (first.y + first.height / 2)}px) scale(${scale})` }], {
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
                renderBerth(event.berth, ferry, event.ferry, track.capacity[event.berth], track.used[event.berth])
              }),
            ])
          },
        }
      case 'depart':
        return {
          step: step('ferry', DEPARTURE_LEAD, true),
          run(duration) {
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
            renderBerth(event.berth, schedule[event.ferry], event.ferry, event.capacity, 0)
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
            renderBerth(event.berth, null, 0, 0, 0)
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
      // The number in the ice counts down with a short pop; at 0 the ice breaks into shards. With reduced motion both
      // change at once.
      case 'thaw':
        return {
          step: step('ice', 0),
          run(duration) {
            const element = carEls.get(event.carId)
            if (!element) return Promise.resolve()
            renderIce(element, event.remaining)
            const number = element.querySelector('.ice-number')
            if (!number || reduced()) return Promise.resolve()
            return motion.animate(number, [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration, easing: easing('out') }).finished
          },
        }
      case 'iceCrack':
        return {
          step: step('ice', 0),
          run(duration) {
            const element = carEls.get(event.carId)
            const shell = element?.querySelector('.car-ice')
            if (!element || !shell) return Promise.resolve()
            if (reduced()) return Promise.resolve(renderIce(element, 0))
            shell.replaceChildren()
            const shards = Array.from({ length: ICE_SHARDS }, (_, index) => {
              const shard = document.createElement('span')
              shard.className = 'ice-shard'
              shell.append(shard)
              const angle = (index / ICE_SHARDS) * Math.PI * 2
              return motion.animate(
                shard,
                [{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(angle) * 60}%, ${Math.sin(angle) * 60}%) rotate(${index * 40}deg)`, opacity: 0 }],
                { duration, easing: easing('out'), fill: 'forwards' },
              ).finished
            })
            return Promise.all(shards).then(() => {
              if (alive()) renderIce(element, 0)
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
    const reach = tapReach(tapSize, px('--grid-gap'), px('--target-min'))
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
    if (!toolPanel.hidden && !inputLocked && !externalPause) {
      setPanelOpen(false)
      moreButton.focus()
      return
    }
    events.pauseRequested?.()
  }
  window.addEventListener('keydown', onKey)

  find('.pause-button').addEventListener('click', () => events.pauseRequested?.())
  /** The panel of the small round button with +1 space and the Schedule. */
  function setPanelOpen(open: boolean) {
    toolPanel.hidden = !open
    moreButton.setAttribute('aria-expanded', String(open))
  }

  find('.tools').addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.tool') : null
    if (!button || inputLocked || externalPause) return
    const tool = button.dataset.tool
    if (tool === 'more') return setPanelOpen(moreButton.getAttribute('aria-expanded') !== 'true')
    if (tool === 'schedule') {
      setPanelOpen(false)
      return openSchedule()
    }
    if (busy) return
    const booster = BOOSTERS.find((id) => id === tool)
    // +1 space keeps the panel open, so its count stays in view and the focus comes back to it after a window.
    if (booster) events.boosterRequested?.(booster)
  })
  // A tap anywhere else closes the panel.
  gameEl.addEventListener('click', (event) => {
    if (!toolPanel.hidden && event.target instanceof Node && !find('.tool-more').contains(event.target)) setPanelOpen(false)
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
    moreButton.focus()
    events.scheduleClosed?.()
  })

  // -------------------------------------------------------------------------------------------------------------
  // Layout (layout.ts): the backdrop of the window's orientation covers the window; on a portrait window one column in
  // bands of the picture height, on a landscape one the free places of the landscape picture; the cell from the grid of
  // the level.

  const systemReduced = matchMedia('(prefers-reduced-motion: reduce)')
  const zoneEls = { sea: berthsEl, notes: notesEl, queue: queueEl, board: boardArea, tools: toolsEl }
  let shownOrientation: Orientation | null = null

  function showBackdrop(orientation: Orientation) {
    if (orientation === shownOrientation) return
    shownOrientation = orientation
    backdropEl.innerHTML = backdropSvg(port, { orientation, upgrades: options.upgrades, imageUrl: backdropImageUrl(port.id, orientation) })
    backdropFill.innerHTML = backdropEl.innerHTML
    backdropFill.querySelector('svg')?.setAttribute('preserveAspectRatio', 'xMidYMid slice')
    gameEl.dataset.orientation = orientation
  }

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
    const badge = px('--tool-badge')
    const screenWidth = gameEl.clientWidth
    const layout = gameLayout(
      {
        width: screenWidth,
        height: screenHeight,
        inset: { top: safe.top + margin, right: safe.right + margin, bottom: safe.bottom + margin, left: safe.left + margin },
        topBar: { height: topbarEl.offsetHeight + margin },
        gap: margin,
      },
      {
        grid: { cols: width, rows: height },
        cellGap: px('--grid-gap'),
        pad: px('--board-pad'),
        queuePad: px('--queue-pad'),
        places: game.board.queueCapacity + options.spaceLimit,
        badge,
        target: px('--target-min'),
      },
    )
    showBackdrop(layout.orientation)
    const { stage, zones, cell, cellDepth, ship, plane } = layout
    cellSize = cell
    tapSize = cellDepth
    queueBox = zones.queue
    parking = plane
    gameEl.style.height = `${screenHeight}px`
    gameEl.style.setProperty('--depth', String(DEPTH))
    gameEl.style.setProperty('--cell', `${cell}px`)
    gameEl.style.setProperty('--tilt', `${PLANE.tilt}deg`)
    // A waiting vehicle faces the ferries and takes the depth of its place as in the reference (layout.ts `QUEUE`).
    gameEl.style.setProperty('--car-across', String(QUEUE.fill))
    gameEl.style.setProperty('--car-along', String(QUEUE.fill))
    // Cells are square in the plane of the parking, and the rows deeper in it the farther they lie, so each is drawn as
    // deep as its width there (layout.ts `parkingPlane`).
    gameEl.style.setProperty('--cell-h', `${cell}px`)
    gameEl.style.setProperty('--board-rows', plane.rows.map((row) => `${row}px`).join(' '))
    // A narrow margin of asphalt around the grid for the chevrons at its edge, as in the reference: no empty strip; wider
    // only to hold the tap reach of small cars.
    gameEl.style.setProperty('--asphalt-far', `${plane.margin.far}px`)
    gameEl.style.setProperty('--asphalt-near', `${plane.margin.near}px`)
    gameEl.style.setProperty('--plane-origin', `${plane.lift}px`)
    gameEl.style.setProperty('--asphalt-side', `${plane.margin.side}px`)
    gameEl.style.setProperty('--scene-p', `${plane.perspective}px`)
    // The asphalt widens beyond the plane far away (layout.ts `ASPHALT`): a trapezoid in the plane, its slanted sides
    // fading into the paving as its ends do (game.css `--edge-fade`), drawn as a blurred polygon.
    const spread = asphaltSpread(plane)
    const [asphaltWidth, asphaltDepth] = [plane.width + 2 * spread, plane.depth]
    const fade = Math.max(ASPHALT.fadeMin, cell * ASPHALT.fade)
    const sides = [
      [fade / 2, -fade],
      [asphaltWidth - fade / 2, -fade],
      [asphaltWidth - spread - fade / 2, asphaltDepth + fade],
      [spread + fade / 2, asphaltDepth + fade],
    ]
    const sidesSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${asphaltWidth} ${asphaltDepth}' preserveAspectRatio='none'><filter id='f' filterUnits='userSpaceOnUse' x='${-2 * fade}' y='${-2 * fade}' width='${asphaltWidth + 4 * fade}' height='${asphaltDepth + 4 * fade}'><feGaussianBlur stdDeviation='${fade / 3}'/></filter><polygon filter='url(#f)' points='${sides.map((point) => point.join(',')).join(' ')}'/></svg>`
    gameEl.style.setProperty('--asphalt-spread', `${spread}px`)
    gameEl.style.setProperty('--asphalt-sides', `url("data:image/svg+xml,${encodeURIComponent(sidesSvg)}")`)
    gameEl.style.setProperty('--deck-car', `${layout.deckCar}px`)
    gameEl.style.setProperty('--car-up-aspect', String(spriteAspect('car', 'N')))
    gameEl.style.setProperty('--car-fat', String(carFat(plane, cell, px('--grid-gap'))))
    // The deck plane, drawn over the deck of the sprite in the perspective of the parking: two rows of places fill it
    // (BRIEF v1.4, "Náčrt 6 schválen", 3), short of it by a pixel and by the 1 % the painted hulls differ from the
    // measured one (layout.ts `SPRITE`), so neither rounding nor a hull a little lower lifts a place over the bow rail.
    const deckPlane = Math.floor(planeFor((HULL.deck.bottom - HULL.deck.top) * ship.height * 0.98 - 1, plane.perspective))
    gameEl.style.setProperty('--deck-plane', `${deckPlane}px`)
    gameEl.style.setProperty('--switch-mark', String(SWITCH_MARK))
    gameEl.style.setProperty('--deck-gap', `${px('--grid-gap') * DECK_GAP}px`)
    gameEl.style.setProperty('--deck-plane-h', `${(deckPlane - px('--grid-gap') * DECK_GAP) / 2}px`)
    gameEl.style.setProperty('--ship-h', `${ship.height}px`)
    gameEl.style.setProperty('--hull-sprite', String(HULL.sprite))
    gameEl.style.setProperty('--hull-stern', String(HULL.stern))
    for (const [side, share] of Object.entries(HULL.deck)) gameEl.style.setProperty(`--deck-${side}`, String(share))
    gameEl.style.setProperty('--ship-visible', `${ship.visible}px`)
    gameEl.style.setProperty('--round-large', `${layout.button}px`)
    boxStyle(backdropEl, stage)
    // The blurred copy fills the sides of a window wider than the scene.
    backdropFill.hidden = !layout.fill
    topbarEl.style.left = `${layout.topBar.left}px`
    topbarEl.style.right = `${layout.topBar.right}px`
    for (const [name, element] of Object.entries(zoneEls)) boxStyle(element, zones[name as keyof typeof zoneEls])
    for (const berth of BERTHS) {
      const box = layout.ferries[berth]
      boxStyle(berthEls[berth], { ...box, left: box.left - zones.sea.left, top: box.top - zones.sea.top })
    }
    // The pair line runs between the inner rails of the ramps at their foot (game.css `.ramp-body`, 6 % of a ramp wider
    // than the deck opening on each side).
    const [leftFerry, rightFerry] = layout.ferries
    const rampSpread = (HULL.deck.right - HULL.deck.left) * 0.06
    pairLine.style.left = `${leftFerry.left - zones.sea.left + leftFerry.width * (HULL.deck.right + rampSpread)}px`
    pairLine.style.right = `${zones.sea.left + zones.sea.width - rightFerry.left - rightFerry.width * (HULL.deck.left - rampSpread)}px`
    pairLine.style.top = `${leftFerry.top + leftFerry.height - zones.sea.top}px`
    sizeQueue(queueCapacity)
    // On a portrait window the parking reaches down to the boosters, the paving above it takes the height its grid does
    // not need (BRIEF v1.4, "Po náčrtu 5"); the landscape square keeps it in its middle.
    tipPlane(boardEl, zones.board.height, layout.orientation === 'portrait' ? 0 : 0.5, plane)
    for (const [carId, element] of carEls) if (element.parentElement === boardEl) standOnGrid(element, carId)
    renderLanes()
    fitArrowRooms()
    placeSwitchMarks()

    // An upgrade is shown whole or not at all: one cut by the screen edge or standing behind the top bar or the
    // boosters is hidden.
    const origin = gameEl.getBoundingClientRect()
    const covers = [
      ...[...topbarEl.children].map((element) => element.getBoundingClientRect()),
      ...[...toolsEl.querySelectorAll('.tool-round')].map((element) => {
        const box = element.getBoundingClientRect()
        return new DOMRect(box.x, box.y - badge, box.width, box.height + badge)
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
