// Teaching marks of the game screen (BRIEF §6). They point at things and never block a move. Which lesson a level
// has is decided by the caller; repeating the level shows the marks again.

import type { Berth, Game, GameEvent, ExitRejection } from '../../game/logic/types.ts'
import { berthView, leftHasPriority, legalExits, queueOccupancy, rampFor } from '../../game/logic/game.ts'
import type { Mechanic } from '../../content/types.ts'
import type { MessageKey } from '../../i18n/index.ts'

/** Lesson of a level: the three basics of the first port or the new mechanic of a port's first level. */
export type Lesson = 'direction' | 'queue' | 'lastSpace' | Mechanic

/** What the lessons may point at on the screen. */
export interface LessonView {
  root: HTMLElement
  car(carId: number): HTMLElement | undefined
  /** The small icon of the next ferry behind the one at the berth. */
  nextFerry(berth: Berth): HTMLElement
  queue: HTMLElement
  scheduleButton: HTMLElement
  sea: HTMLElement
  /** Dotted route from the car to the grid edge, `null` hides it. */
  showPath(carId: number | null): void
  /** A short tip; `brief` tips hide by themselves after a few seconds. `null` hides the tip. */
  showTip(key: MessageKey | null, brief: boolean): void
}

export interface Lessons {
  /** The game is idle again (start, after a move or a booster). */
  settle(game: Game): void
  /** The player made a move: tips that wait for an interaction go away. */
  accepted(): void
  /** One event of the move being played. */
  event(event: GameEvent): void
  rejected(rejection: ExitRejection): void
  reset(): void
}

const PULSE = 'data-pulse'

export function createLessons(view: LessonView, lesson: Lesson | null, remindPriority: boolean): Lessons {
  let moved = false
  let lastSpaceShown = false
  let priorityReminded = false
  let tideShown = false
  let nextFerryTip = false
  /** Pulses started by an event of the move; they outlive the settle that follows it. */
  let eventPulses: Element[] = []

  const clearPulses = () => {
    for (const element of view.root.querySelectorAll(`[${PULSE}]`)) element.removeAttribute(PULSE)
  }
  const pulse = (element: Element | null | undefined) => element?.setAttribute(PULSE, '')
  const mechanicPulse = (mechanic: Mechanic) => {
    for (const element of view.root.querySelectorAll(`[data-mechanic~="${mechanic}"]`)) pulse(element)
  }

  function settleDirection(game: Game) {
    const legal = legalExits(game)
    const shown = legal.find((carId) => rampFor(game, carId) !== null) ?? legal[0]
    if (shown === undefined) return view.showPath(null)
    pulse(view.car(shown))
    view.showPath(shown)
  }

  function settleQueue(game: Game) {
    if (!moved) view.showTip('game.tips.leftFirst', false)
    const waiting = game.board.queue[0]
    if (waiting === undefined) return
    pulse(view.queue)
    const color = game.rules.cars[waiting].color
    const berths: Berth[] = [0, 1]
    const next = berths.find((berth) => berthView(game, berth).upcoming[0]?.color === color)
    if (next !== undefined) {
      pulse(view.nextFerry(next))
      view.showTip('game.tips.nextFerry', true)
      nextFerryTip = true
    } else if (berths.some((berth) => berthView(game, berth).upcoming.some((ferry) => ferry.color === color))) {
      pulse(view.scheduleButton)
    }
  }

  return {
    settle(game) {
      clearPulses()
      for (const element of eventPulses) pulse(element)
      eventPulses = []
      if (game.status.phase !== 'playing') {
        view.showPath(null)
        return
      }
      if (lesson === 'direction') settleDirection(game)
      else if (lesson === 'queue') settleQueue(game)
      else if (lesson === 'lastSpace' && !lastSpaceShown && queueOccupancy(game).free === 1) {
        lastSpaceShown = true
        pulse(view.queue)
        view.showTip('game.tips.lastSpace', true)
      } else if (lesson !== null && lesson !== 'lastSpace' && !moved) {
        mechanicPulse(lesson)
        view.showTip(`game.tips.mechanics.${lesson}`, false)
      }
      if (remindPriority && !priorityReminded && leftHasPriority(game)) {
        priorityReminded = true
        view.showTip('game.tips.leftFirst', true)
      }
    },
    accepted() {
      if (!moved && lesson !== null && lesson !== 'direction') view.showTip(null, false)
      moved = true
      if (nextFerryTip) view.showTip(null, false)
      nextFerryTip = false
      clearPulses()
      view.showPath(null)
    },
    event(event) {
      if (event.type === 'depart' && nextFerryTip) {
        nextFerryTip = false
        view.showTip(null, false)
      }
      if (event.type === 'tide' && lesson === 'tide' && !tideShown) {
        tideShown = true
        eventPulses.push(view.sea)
        view.showTip('game.tips.mechanics.tide', true)
      }
    },
    rejected(rejection) {
      if (lesson !== 'oneway' || rejection.kind !== 'oneway') return
      pulse(view.root.querySelector(`.oneway[data-cell="${rejection.cell.join(',')}"]`))
      view.showTip('game.tips.mechanics.oneway', true)
    },
    reset() {
      moved = false
      lastSpaceShown = false
      priorityReminded = false
      tideShown = false
      nextFerryTip = false
      eventPulses = []
      clearPulses()
      view.showTip(null, false)
      view.showPath(null)
    },
  }
}
