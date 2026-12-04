// Level files on disk: `src/content/ports/<portId>/levels/NN.json`, one top-level key per line so that a
// regenerated level shows as a readable diff.

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import type { Level } from '../../src/content/types.ts'

const portsDir = new URL('../../src/content/ports/', import.meta.url)
const LEVEL_FILE = /^(\d{2})\.json$/

export const levelFileName = (levelNumber: number) => `${String(levelNumber).padStart(2, '0')}.json`

const levelUrl = (portId: string, levelNumber: number) => new URL(`${portId}/levels/${levelFileName(levelNumber)}`, portsDir)

export interface StoredLevel {
  portId: string
  levelNumber: number
  /** Unvalidated: `levels:verify` checks it against the schema first. */
  level: unknown
}

/** Every level file of every port folder. */
export function readStoredLevels(): StoredLevel[] {
  const stored: StoredLevel[] = []
  for (const portId of readdirSync(portsDir)) {
    const dir = new URL(`${portId}/levels/`, portsDir)
    if (!existsSync(dir)) continue
    for (const file of readdirSync(dir).sort()) {
      const number = LEVEL_FILE.exec(file)?.[1]
      if (number === undefined) continue
      stored.push({ portId, levelNumber: Number(number), level: JSON.parse(readFileSync(new URL(file, dir), 'utf8')) })
    }
  }
  return stored
}

export function serializeLevel(level: Level): string {
  const lines = Object.entries(level).map(([key, value]) => `  ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
  return `{\n${lines.join(',\n')}\n}\n`
}

export function writeLevel(portId: string, levelNumber: number, level: Level): void {
  mkdirSync(new URL(`${portId}/levels/`, portsDir), { recursive: true })
  writeFileSync(levelUrl(portId, levelNumber), serializeLevel(level))
}
