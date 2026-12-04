// Does every mechanic element really act in the level (BRIEF §5 "Měření a výběr")? Each element is compared with
// the same level without it along the winning paths; the tarp, which does not change the rules, has its own test.

import type { Level, Tier } from '../../src/content/types.ts'
import { applyExit, compileRules, exitObstacle, hasClearPath, legalExits, outcome, stateKey } from '../../src/game/logic/rules.ts'
import type { Board, Rules } from '../../src/game/logic/types.ts'
import { STATE_LIMIT, sampleOrder, type Exploration, type StateNode } from './explore.ts'

/** One element of a mechanic and the same level without it (`null` for a van, which is tested in place). */
interface Element {
  name: string
  without: Level | null
  carId?: number
}

function elements(level: Level): Element[] {
  const list: Element[] = []
  level.cars.forEach(([, , , , size], carId) => {
    if (size === 2) list.push({ name: `van ${carId}`, without: null, carId })
  })
  level.gates?.forEach((gate, index) => {
    const gates = level.gates!.filter((_, other) => other !== index)
    list.push({ name: `gate ${gate[0]},${gate[1]}`, without: { ...level, gates } })
  })
  for (const key of Object.keys(level.switches ?? {})) {
    const { [key]: _removed, ...switches } = level.switches!
    list.push({ name: `switch ${key}`, without: { ...level, switches } })
  }
  for (const key of Object.keys(level.ice ?? {})) {
    const { [key]: _removed, ...ice } = level.ice!
    list.push({ name: `ice ${key}`, without: { ...level, ice } })
  }
  level.oneway?.forEach((lane, index) => {
    const oneway = level.oneway!.filter((_, other) => other !== index)
    list.push({ name: `oneway ${lane[0]},${lane[1]}`, without: { ...level, oneway } })
  })
  const pairCodes = new Set(level.berths[0].flatMap((ferry) => (typeof ferry[2] === 'string' ? [ferry[2]] : [])))
  for (const code of pairCodes) {
    const berths = level.berths.map((schedule) =>
      schedule.map(([color, capacity, pair = null, low = capacity]) => [color, capacity, pair === code ? null : pair, low]),
    ) as Level['berths']
    list.push({ name: `pair ${code}`, without: { ...level, berths } })
  }
  level.berths.forEach((schedule, berth) =>
    schedule.forEach(([, capacity, , low = capacity], index) => {
      if (low === capacity) return
      const berths = level.berths.map((other, otherBerth) =>
        other.map(([color, high, pair = null, lowCapacity = high], otherIndex) =>
          otherBerth === berth && otherIndex === index ? [color, high, pair, high] : [color, high, pair, lowCapacity],
        ),
      ) as Level['berths']
      list.push({ name: `tide ferry ${berth}:${index}`, without: { ...level, berths } })
    }),
  )
  return list
}

const sameBoard = (a: Board, b: Board) =>
  a.queue.join() === b.queue.join() &&
  a.ferry.join() === b.ferry.join() &&
  a.deck.join() === b.deck.join() &&
  a.capacity.join() === b.capacity.join()

/** Calls `check` on every state of a winning path (each once) with its board; stops at the first `true`. */
function someWinningState(exploration: Exploration, check: (node: StateNode, board: Board) => boolean): boolean {
  const seen = new Set<StateNode>()
  const walk = (node: StateNode, board: Board): boolean => {
    if (seen.has(node)) return false
    seen.add(node)
    if (check(node, board)) return true
    return node.moves.some(
      (carId, index) => node.children[index].solutions > 0n && walk(node.children[index], applyExit(exploration.rules, board, carId)),
    )
  }
  return exploration.root.solutions > 0n && walk(exploration.root, exploration.start)
}

/**
 * Without the element, some state of a winning path has other legal exits, or a winning move from it settles with
 * another queue, other departures or another arriving capacity.
 */
function changesWinningPath(exploration: Exploration, without: Level): boolean {
  const { rules } = exploration
  const plain = compileRules(without)
  return someWinningState(exploration, (node, board) => {
    if (legalExits(plain, board).join() !== node.moves.join()) return true
    return node.moves.some(
      (carId, index) =>
        node.children[index].solutions > 0n && !sameBoard(applyExit(rules, board, carId), applyExit(plain, board, carId)),
    )
  })
}

/**
 * A van differs from two one-place cars when, on a winning path, it waits in the queue (two places), is held back
 * by queue space, or boards straight away and so completes its ferry with one exit (an earlier departure).
 */
function vanActs(exploration: Exploration, carId: number): boolean {
  const { rules } = exploration
  return someWinningState(exploration, (node, board) => {
    if (board.queue.includes(carId)) return true
    if (board.carCell[carId] < 0) return false
    if (exitObstacle(rules, board, carId)?.kind === 'queue') return true
    const index = node.moves.indexOf(carId)
    if (index < 0 || node.children[index].solutions === 0n) return false
    let boardedOn: number | null = null
    let completes = false
    applyExit(rules, board, carId, (event) => {
      if (event.type === 'board' && event.carId === carId) boardedOn = event.berth
      if (event.type === 'depart' && event.departures.some(({ berth }) => berth === boardedOn)) completes = true
    })
    return completes
  })
}

/** Winnable without boosters? Memoized per rules; `null` when the shared budget runs out. */
function winnable(rules: Rules, board: Board, memo: Map<string, boolean>, budget: { left: number }): boolean | null {
  const key = stateKey(rules, board)
  const known = memo.get(key)
  if (known !== undefined) return known
  if (budget.left-- <= 0) return null
  const moves = legalExits(rules, board)
  let result: boolean | null = moves.length === 0 ? outcome(rules, board).phase === 'won' : false
  for (const carId of moves) {
    const child = winnable(rules, applyExit(rules, board, carId), memo, budget)
    if (child === null) return null
    if (child) {
      result = true
      break
    }
  }
  memo.set(key, result)
  return result
}

/**
 * The tarp criterion. In a lesson a covered car must stay covered for at least one move of the sample path and be
 * revealed on it. Elsewhere a risky state of the sample path must have a still covered car X and a car Y of another
 * colour (and the same size, so the colour sums stay) on the grid whose colour swap changes the set of safe moves.
 */
function tarpActs(level: Level, exploration: Exploration, tier: Tier): boolean {
  const { rules, root } = exploration
  const tarps = level.tarps ?? []
  const order = sampleOrder(root) ?? []
  const path: { node: StateNode; board: Board }[] = [{ node: root, board: exploration.start }]
  for (const carId of order) {
    const { node, board } = path[path.length - 1]
    path.push({ node: node.children[node.moves.indexOf(carId)], board: applyExit(rules, board, carId) })
  }
  // Covered until the first settled state with a clear way out; the reveal never goes back.
  const coveredUntil = new Map(tarps.map((carId) => [carId, path.findIndex(({ board }) => hasClearPath(rules, board, carId))]))
  if (tier === 'teach') return tarps.some((carId) => (coveredUntil.get(carId) as number) >= 1)

  for (const x of tarps) {
    for (let y = 0; y < level.cars.length; y++) {
      const [, , , colorX, sizeX] = level.cars[x]
      const [, , , colorY, sizeY] = level.cars[y]
      if (colorY === colorX || sizeY !== sizeX) continue
      const swapped = compileRules({
        ...level,
        cars: level.cars.map((car, id) => (id === x ? [...car.slice(0, 3), colorY, sizeX] : id === y ? [...car.slice(0, 3), colorX, sizeY] : car)) as Level['cars'],
      })
      const memo = new Map<string, boolean>()
      const budget = { left: STATE_LIMIT }
      for (let step = 0; step < (coveredUntil.get(x) as number); step++) {
        const { node, board } = path[step]
        if (!node.risky || board.carCell[y] < 0) continue
        const differs = node.moves.some((carId, index) => {
          const safe = winnable(swapped, applyExit(swapped, board, carId), memo, budget)
          return safe !== null && safe !== node.children[index].solutions > 0n
        })
        if (differs) return true
      }
    }
  }
  return false
}

/** Names of the mechanic elements that do not act in the level; empty when every one does. */
export function idleMechanics(level: Level, exploration: Exploration, tier: Tier): string[] {
  const idle = elements(level)
    .filter((element) =>
      element.without === null ? !vanActs(exploration, element.carId as number) : !changesWinningPath(exploration, element.without),
    )
    .map((element) => element.name)
  if (level.tarps && !tarpActs(level, exploration, tier)) idle.push('tarp')
  return idle
}
