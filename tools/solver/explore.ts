// Exact level metrics (BRIEF §5 "Měření a výběr") over the shared move rules of `src/game/logic/rules.ts`: the
// whole state graph without boosters, memoized by `stateKey`. Every edge moves exactly one car off the grid, so the
// graph is acyclic and a depth-first walk with memoization visits each state once.

import { applyExit, compileRules, legalExits, outcome, queueUnits, startBoard, stateKey } from '../../src/game/logic/rules.ts'
import type { Board, Rules } from '../../src/game/logic/types.ts'
import type { Level } from '../../src/content/types.ts'

/** A candidate whose graph grows beyond this many memoized states is rejected (BRIEF §5). */
export const STATE_LIMIT = 250_000

export interface StateNode {
  /** Winning orders from this state on. */
  solutions: bigint
  /** Win probability under a uniformly random choice among the legal exits. */
  p: number
  /** Fewest risky states on a winning path from here, `Infinity` without a solution. */
  k: number
  /** Lowest reachable peak of queue units (after each move settles) on a winning path, `Infinity` without one. */
  peak: number
  /** Some legal move from here leaves no solution. */
  risky: boolean
  /** Legal exits, ascending car IDs; `children[i]` is the settled state after `moves[i]`. */
  moves: number[]
  children: StateNode[]
}

export interface Exploration {
  rules: Rules
  start: Board
  root: StateNode
  /** Memoized states, terminal ones included. */
  states: number
}

class StateLimit extends Error {}

/** The whole graph from `board`, or `null` once more than `maxStates` states would be memoized. */
export function exploreBoard(rules: Rules, board: Board, maxStates = STATE_LIMIT): Exploration | null {
  const memo = new Map<string, StateNode>()
  let started = 0
  const visit = (current: Board): StateNode => {
    const key = stateKey(rules, current)
    const known = memo.get(key)
    if (known) return known
    // States still being expanded are not in the memo yet, so the limit counts started states.
    if (++started > maxStates) throw new StateLimit()
    const occupied = queueUnits(rules, current)
    const moves = legalExits(rules, current)
    let node: StateNode
    if (moves.length === 0) {
      const won = outcome(rules, current).phase === 'won'
      node = won
        ? { solutions: 1n, p: 1, k: 0, peak: occupied, risky: false, moves, children: [] }
        : { solutions: 0n, p: 0, k: Infinity, peak: Infinity, risky: false, moves, children: [] }
    } else {
      const children = moves.map((carId) => visit(applyExit(rules, current, carId)))
      let solutions = 0n
      let p = 0
      let k = Infinity
      let peak = Infinity
      let losing = 0
      for (const child of children) {
        solutions += child.solutions
        p += child.p
        if (child.solutions === 0n) losing++
        else {
          if (child.k < k) k = child.k
          if (child.peak < peak) peak = child.peak
        }
      }
      const risky = losing > 0
      node = {
        solutions,
        p: p / children.length,
        k: solutions > 0n ? k + (risky ? 1 : 0) : Infinity,
        peak: solutions > 0n ? Math.max(occupied, peak) : Infinity,
        risky,
        moves,
        children,
      }
    }
    memo.set(key, node)
    return node
  }
  try {
    const root = visit(board)
    return { rules, start: board, root, states: memo.size }
  } catch (error) {
    if (error instanceof StateLimit) return null
    throw error
  }
}

export function exploreLevel(level: Level, maxStates = STATE_LIMIT): Exploration | null {
  const rules = compileRules(level)
  return exploreBoard(rules, startBoard(rules, level), maxStates)
}

// ---------------------------------------------------------------------------------------------------------------
// Exact P

export interface Fraction {
  num: bigint
  den: bigint
}

const gcd = (a: bigint, b: bigint): bigint => {
  while (b !== 0n) [a, b] = [b, a % b]
  return a < 0n ? -a : a
}

function reduced(num: bigint, den: bigint): Fraction {
  const divisor = gcd(num, den)
  return divisor > 1n ? { num: num / divisor, den: den / divisor } : { num, den }
}

/** P as an exact fraction: the mean of the children's P in every playing state, 1 for a win, 0 for a loss. */
export function exactP(root: StateNode): Fraction {
  const memo = new Map<StateNode, Fraction>()
  const visit = (node: StateNode): Fraction => {
    const known = memo.get(node)
    if (known) return known
    let value: Fraction
    if (node.children.length === 0) value = { num: node.solutions > 0n ? 1n : 0n, den: 1n }
    else {
      let num = 0n
      let den = 1n
      for (const child of node.children) {
        const term = visit(child)
        if (term.num === 0n) continue
        ;({ num, den } = reduced(num * term.den + term.num * den, den * term.den))
      }
      value = reduced(num, den * BigInt(node.children.length))
    }
    memo.set(node, value)
    return value
  }
  return visit(root)
}

/** The nearest double of the fraction, also when numerator and denominator are beyond the double range. */
export function fractionValue({ num, den }: Fraction): number {
  if (num === 0n) return 0
  const shift = BigInt(Math.max(0, den.toString(2).length - num.toString(2).length + 64))
  return Number((num << shift) / den) / 2 ** Number(shift)
}

export const formatFraction = ({ num, den }: Fraction): string => (den === 1n ? `${num}` : `${num}/${den}`)

// ---------------------------------------------------------------------------------------------------------------
// Paths

/** The first winning order in lexicographic order of car IDs (the sample path of BRIEF §5), `null` without one. */
export function sampleOrder(root: StateNode): number[] | null {
  if (root.solutions === 0n) return null
  const order: number[] = []
  for (let node = root; node.children.length > 0; ) {
    const index = node.children.findIndex((child) => child.solutions > 0n)
    order.push(node.moves[index])
    node = node.children[index]
  }
  return order
}

/** Distinct risky states reachable from the start. */
export function countRiskyStates(root: StateNode): number {
  const seen = new Set<StateNode>()
  const stack = [root]
  let risky = 0
  while (stack.length > 0) {
    const node = stack.pop() as StateNode
    if (seen.has(node)) continue
    seen.add(node)
    if (node.risky) risky++
    stack.push(...node.children)
  }
  return risky
}
