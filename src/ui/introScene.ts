// The eight-second harbour scene of the title screen (BRIEF §10 "Úvod"): both berths with their current and next
// ferries, the waiting row and a few parked cars. It only shows; nothing in it can be tapped. With reduced motion it is
// a still picture of both ramps with room left in the waiting row.

import type { ColorId, QuayEdgePicture, SkinLook, VehicleTypeId } from '../content/types.ts'
import { ferrySvg } from '../game/render/ferry.ts'
import { arrowSvg } from '../game/render/icons.ts'
import { patchHtml } from '../game/render/symbols.ts'
import { vehicleSvg } from '../game/render/vehicles.ts'

/** Moments of the scene in ms from its start (BRIEF §10). */
export const INTRO_TIMES = { redExit: 1000, blueArrives: 2000, yellowExit: 3600, rightDeparts: 4200, loop: 8000 } as const

type Actor =
  | 'redCar'
  | 'yellowCar'
  | 'redShip'
  | 'blueShip'
  | 'yellowShip'
  | 'greenShip'
  | 'leftDeck'
  | 'rightDeck'
  | 'blueDeck'
  | 'greenDeck'
  | 'queue'
  | 'leftNext'
  | 'rightNext'

type Cast = Record<Actor, string>

const START: Cast = {
  redCar: 'parked',
  yellowCar: 'parked',
  redShip: 'docked',
  blueShip: 'away',
  yellowShip: 'docked',
  greenShip: 'away',
  leftDeck: 'half',
  rightDeck: 'half',
  blueDeck: 'empty',
  greenDeck: 'empty',
  queue: 'two',
  leftNext: 'blue',
  rightNext: 'green',
}

/** Durations of the moves the scene is made of, from tokens.css. */
export interface SceneMotion {
  exit: number
  board: number
  ferry: number
}

/**
 * Changes of the cast over one loop. The four moments of the brief start the moves; the steps between them follow
 * from the move durations (a car drives out and boards, then its full ferry leaves).
 */
export function introTimeline({ exit, board, ferry }: SceneMotion): { at: number; cast: Partial<Cast> }[] {
  const { redExit, blueArrives, yellowExit, rightDeparts } = INTRO_TIMES
  return [
    { at: redExit, cast: { redCar: 'gone', leftDeck: 'full' } },
    { at: redExit + exit + board, cast: { redShip: 'gone' } },
    { at: blueArrives, cast: { blueShip: 'docked', leftNext: 'none' } },
    { at: blueArrives + ferry, cast: { queue: 'none', blueDeck: 'full' } },
    { at: blueArrives + ferry + board, cast: { blueShip: 'gone' } },
    { at: yellowExit, cast: { yellowCar: 'gone', rightDeck: 'full' } },
    { at: rightDeparts, cast: { yellowShip: 'gone', greenShip: 'docked', rightNext: 'none' } },
  ]
}

/**
 * Where the title picture goes so its quay edge meets `frame.quayY`, centred. The picture is always whole in height
 * (BRIEF "Kulisa"): at most as tall as the frame allows above and below the quay edge, so a frame wider or taller than
 * it shows the blurred continuation around it instead of a crop.
 */
export function introPlacement(picture: QuayEdgePicture, frame: { width: number; height: number; quayY: number }) {
  const edge = picture.quayEdgeY / picture.height
  const aspect = picture.width / picture.height
  const height = Math.min(frame.quayY / edge, (frame.height - frame.quayY) / (1 - edge))
  const width = height * aspect
  return { left: (frame.width - width) / 2, top: frame.quayY - height * edge, width, height }
}

export interface IntroSceneOptions {
  look: SkinLook
  /** Car types the player has switched on, for the parked cars (BRIEF §7 "Vozidla"). */
  vehicles: readonly VehicleTypeId[]
  label: string
}

const deckUnit = (actor: Actor, color: ColorId, unit: number) =>
  `<span class="scene-unit" data-actor="${actor}" data-unit="${unit}" style="--patch: var(--car-${color.toLowerCase()})"></span>`

function shipHtml(actor: Actor, deck: Actor, color: ColorId, look: SkinLook) {
  return `<div class="scene-ship" data-actor="${actor}" data-color="${color}">
    ${ferrySvg({ look, gold: null })}
    <div class="scene-deck">${deckUnit(deck, color, 1)}${deckUnit(deck, color, 2)}</div>
    <span class="scene-ship-patch">${patchHtml(color)}</span>
  </div>`
}

function carHtml(type: VehicleTypeId, color: ColorId, actor?: Actor) {
  return `<span class="scene-car"${actor ? ` data-actor="${actor}"` : ''} style="--body: var(--car-${color.toLowerCase()})">${vehicleSvg(type)}<span class="scene-car-arrow">${arrowSvg()}</span></span>`
}

const nextHtml = (actor: Actor, color: ColorId) => `<span class="scene-next" data-actor="${actor}">${patchHtml(color)}<b>2</b></span>`

export function introSceneHtml({ look, vehicles, label }: IntroSceneOptions): string {
  const type = (index: number) => vehicles[index % vehicles.length]
  return `<div class="scene" role="img" aria-label="${label}">
    <div class="scene-berths">
      <div class="scene-berth">${nextHtml('leftNext', 'B')}${shipHtml('redShip', 'leftDeck', 'R', look)}${shipHtml('blueShip', 'blueDeck', 'B', look)}</div>
      <div class="scene-berth">${shipHtml('yellowShip', 'rightDeck', 'Y', look)}${shipHtml('greenShip', 'greenDeck', 'G', look)}${nextHtml('rightNext', 'G')}</div>
    </div>
    <div class="scene-ramps"><span class="scene-ramp" style="--patch: var(--car-r)"></span><span class="scene-ramp" style="--patch: var(--car-y)"></span></div>
    <div class="scene-queue" data-actor="queue">
      ${[0, 1, 2, 3, 4].map((slot) => `<span class="scene-slot">${slot < 2 ? carHtml(type(slot), 'B') : ''}</span>`).join('')}
    </div>
    <div class="scene-lot">
      ${carHtml(type(2), 'G')}${carHtml(type(3), 'R', 'redCar')}${carHtml(type(4), 'O')}${carHtml(type(5), 'V')}${carHtml(type(6), 'Y', 'yellowCar')}${carHtml(type(7), 'T')}
    </div>
  </div>`
}

const msOf = (element: Element, token: string) => Number.parseFloat(getComputedStyle(element).getPropertyValue(token)) || 0

/** Runs the loop in the scene until `stop()`. With reduced motion the scene keeps its first picture. */
export function playIntroScene(scene: HTMLElement, reducedMotion: boolean): { stop(): void } {
  const actors = [...scene.querySelectorAll<HTMLElement>('[data-actor]')]
  const cast = (changes: Partial<Cast>) => {
    for (const element of actors) {
      const state = changes[element.dataset.actor as Actor]
      if (state) element.dataset.state = state
    }
  }
  cast(START)
  scene.dataset.motion = reducedMotion ? 'still' : 'loop'
  if (reducedMotion) return { stop() {} }

  const timeline = introTimeline({
    exit: msOf(scene, '--motion-exit'),
    board: msOf(scene, '--motion-board'),
    ferry: msOf(scene, '--motion-ferry'),
  })
  const timers: ReturnType<typeof setTimeout>[] = []
  function loop() {
    // The loop starts again without moving: the ships are back at once, not sailing in reverse.
    scene.dataset.reset = ''
    cast(START)
    requestAnimationFrame(() => delete scene.dataset.reset)
    timers.length = 0
    for (const { at, cast: changes } of timeline) timers.push(setTimeout(() => cast(changes), at))
    timers.push(setTimeout(loop, INTRO_TIMES.loop))
  }
  loop()
  return {
    stop() {
      for (const timer of timers) clearTimeout(timer)
    },
  }
}
