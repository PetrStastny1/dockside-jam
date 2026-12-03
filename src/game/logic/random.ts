// The only source of randomness in the logic and the level tools: seeded xorshift32 (13, 17, 5).

/** Returns the next uint32 of the stream on each call. A zero seed would stay zero, so it becomes 1. */
export function xorshift32(seed: number): () => number {
  let state = seed >>> 0 || 1
  return () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    state >>>= 0
    return state
  }
}

/** Fisher–Yates from the last item down: item i swaps with item `next() % (i + 1)`. Returns a new array. */
export function fisherYates<T>(items: readonly T[], next: () => number): T[] {
  const shuffled = [...items]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = next() % (i + 1)
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}
