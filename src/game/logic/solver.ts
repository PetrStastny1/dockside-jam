// In-game solver (Shuffle): is the board winnable without boosters? Depth-first over legal exits in ascending ID
// order, so the order it returns is the lexicographically first winning order. Moves go through `applyExit`; the
// level tools (WP04) count solutions, P and K over the same `legalExits`, `applyExit`, `outcome` and `stateKey`.

import { applyExit, legalExits, outcome, stateKey } from './rules.ts'
import type { Board, Rules, SolveResult } from './types.ts'

/** `maxStates` caps the distinct states expanded; when it runs out the answer is `limit`. */
export function solve(rules: Rules, board: Board, maxStates: number): SolveResult {
  const dead = new Set<string>()
  let visited = 0
  let exhausted = false

  const search = (current: Board): number[] | null => {
    const key = stateKey(rules, current)
    if (dead.has(key)) return null
    if (visited >= maxStates) {
      exhausted = true
      return null
    }
    visited++
    const status = outcome(rules, current)
    if (status.phase === 'won') return []
    if (status.phase === 'playing') {
      for (const carId of legalExits(rules, current)) {
        const rest = search(applyExit(rules, current, carId))
        if (rest) return [carId, ...rest]
        if (exhausted) return null
      }
    }
    dead.add(key)
    return null
  }

  const order = search(board)
  if (order) return { result: 'win', order, visited }
  return exhausted ? { result: 'limit', visited } : { result: 'none', visited }
}
