// tools/report/levels.md: every level with its metrics, concessions and the course of P by level number, so the
// wave of difficulty is visible (BRIEF §5). The report has no dates, so an unchanged campaign gives the same file.

import type { Content, Level, Port, Tier } from '../../src/content/types.ts'
import { candidateIndexOf } from '../generator/candidate.ts'
import { candidatesTried } from '../generator/generate.ts'
import type { Certificate } from './certify.ts'

export interface ReportedLevel {
  port: Port
  levelNumber: number
  campaignNumber: number
  tier: Tier
  level: Level | null
  measured: Certificate['measured']
  problems: string[]
}

const TIER_NAMES: Record<Tier, string> = { teach: 'výuka', relax: 'oddech', normal: 'běžná', hard: 'těžká', final: 'finále' }
const BARS = '▁▂▃▄▅▆▇█'
/** The P bars run on a log scale from this P to 1. */
const P_SCALE_MIN = 0.001

function mechanicsOf(level: Level): string {
  const parts: string[] = []
  const vans = level.cars.filter(([, , , , size]) => size === 2).length
  const pairs = level.berths[0].filter((ferry) => typeof ferry[2] === 'string').length
  const tideFerries = level.berths.flat().filter(([, capacity, , low]) => low !== undefined && low !== capacity).length
  if (vans) parts.push(`dodávky ${vans}`)
  if (level.gates) parts.push(`závory ${level.gates.length}`)
  if (level.switches) parts.push(`směrovky ${Object.keys(level.switches).length}`)
  if (pairs) parts.push(`dvojice ${pairs}`)
  if (level.tarps) parts.push(`plachty ${level.tarps.length}`)
  if (level.ice) parts.push(`led ${Object.keys(level.ice).length}`)
  if (level.tide) parts.push(`příliv ${tideFerries} (perioda ${level.tide.period})`)
  if (level.oneway) parts.push(`jednosměrky ${level.oneway.length}`)
  return parts.join(', ') || '–'
}

const percent = (p: number) => `${(p * 100).toFixed(3)} %`

function bar(p: number): string {
  const scaled = Math.log(Math.max(p, P_SCALE_MIN) / P_SCALE_MIN) / Math.log(1 / P_SCALE_MIN)
  return BARS[Math.min(BARS.length - 1, Math.floor(scaled * BARS.length))]
}

function origin(content: Content, entry: ReportedLevel): { candidate: string; tried: string } {
  const seed = entry.level?.seed
  if (seed === undefined) return { candidate: 'pevná', tried: '–' }
  const index = candidateIndexOf(entry.campaignNumber, seed)
  const target = { port: entry.port, bands: content.bands, tier: entry.tier, campaignNumber: entry.campaignNumber }
  return { candidate: String(index), tried: String(candidatesTried(target, entry.level?.concessions ?? [], index)) }
}

/** Seed and concessions of a level with a van as it was before vans took two cells (`vans-v1.json`). */
export interface VersionOneLevel {
  seed?: number
  concessions?: number[]
}

/**
 * The levels regenerated when vans started to cover two cells (decision Q1 (A) of 7 Dec 2026): the candidate (seed)
 * and the concessions before and now, so every level that left its old seed is listed.
 */
function vanRegeneration(levels: ReportedLevel[], before: Record<string, VersionOneLevel>): string[] {
  const candidateOf = (entry: ReportedLevel, seed: number | undefined) =>
    seed === undefined ? 'pevná' : String(candidateIndexOf(entry.campaignNumber, seed))
  const rows = levels.flatMap((entry) => {
    const old = before[String(entry.campaignNumber)]
    if (!old) return []
    return [{ entry, from: candidateOf(entry, old.seed), to: candidateOf(entry, entry.level?.seed), was: old.concessions?.join(', ') ?? '–', now: entry.level?.concessions?.join(', ') ?? '–' }]
  })
  const moved = rows.filter((row) => row.from !== row.to)
  const conceded = rows.filter((row) => row.was !== row.now)
  const lines = [
    '## Přegenerování pro dvoupolíčková vozidla (7. 12. 2026)',
    '',
    'Od rozhodnutí arbitra Q1 (A) zabírá vozidlo velikosti 2 dvě políčka. Každá úroveň, která měla dodávku, se znovu vygenerovala ze svého čísla v kampani (seed `(20261126 + číslo × 65537 + kandidát) >>> 0`, kandidáti od 0 jako vždy) a certifikovala; pevná výuka 21 se upravila ručně (`tools/generator/fixed.ts`). Kandidát a ústupky před změnou jsou v `tools/report/vans-v1.json`.',
    '',
    `- Přegenerováno: ${rows.length}, jiný kandidát (odchylka od původního seedu): ${moved.length}, stejný kandidát: ${rows.length - moved.length}`,
    `- Změněné ústupky: ${conceded.length}`,
    '',
    '| # | Přístav | Úr. | Kandidát dřív | Kandidát nyní | Ústupky dřív | Ústupky nyní |',
    '|---:|---|---:|---:|---:|---|---|',
  ]
  for (const { entry, from, to, was, now } of rows) {
    lines.push(`| ${entry.campaignNumber} | ${entry.port.id} | ${entry.levelNumber} | ${from} | ${to} | ${was} | ${now} |`)
  }
  lines.push('')
  return lines
}

export function levelsReport(content: Content, levels: ReportedLevel[], vansBefore: Record<string, VersionOneLevel> = {}): string {
  const lines: string[] = [
    '# Úrovně kampaně',
    '',
    'Vytváří `npm run levels:verify` z uložených úrovní. P je přesná pravděpodobnost výhry při náhodné volbě legálních výjezdů, K nejmenší počet rizikových stavů na výherní cestě, cílová obsazenost nejmenší dosažitelné maximum fronty (práh třetí hvězdy). Ústupky podle BRIEF §5: 1 další kandidáti, 2 o barvu méně, 3 meze P širší o 0,05, 4 o druh mechaniky méně.',
    '',
  ]
  const failed = levels.filter((entry) => entry.problems.length > 0)
  const conceded = levels.filter((entry) => entry.level?.concessions)
  lines.push(
    `- Úrovní: ${levels.length}, certifikováno: ${levels.length - failed.length}`,
    `- S ústupky: ${conceded.length}`,
    `- Nejvíc stavů řešiče: ${Math.max(0, ...levels.map((entry) => entry.measured?.states ?? 0))}`,
    '',
    '## Průběh P podle čísla úrovně',
    '',
    `Sloupec na úroveň, logaritmicky od P ${P_SCALE_MIN} (▁) do 1 (█). Pod sloupci je tier: V výuka, O oddech, B běžná, T těžká, F finále.`,
    '',
    '```text',
  )
  const tierLetter: Record<Tier, string> = { teach: 'V', relax: 'O', normal: 'B', hard: 'T', final: 'F' }
  for (const { port } of content.ports) {
    const own = levels.filter((entry) => entry.port.id === port.id)
    const first = own[0]?.campaignNumber ?? 0
    const label = `${String(first).padStart(3)}–${String(first + own.length - 1).padEnd(3)} ${port.id.padEnd(11)}`
    lines.push(`${label} ${own.map((entry) => (entry.measured ? bar(entry.measured.p) : '?')).join('')}`)
    lines.push(`${' '.repeat(label.length)} ${own.map((entry) => tierLetter[entry.tier]).join('')}`)
  }
  lines.push('```', '')

  lines.push('## Úrovně s ústupky', '')
  if (conceded.length === 0) lines.push('Žádná.', '')
  else {
    lines.push('| # | Přístav | Úroveň | Tier | Ústupky |', '|---:|---|---:|---|---|')
    for (const entry of conceded) {
      lines.push(`| ${entry.campaignNumber} | ${entry.port.id} | ${entry.levelNumber} | ${TIER_NAMES[entry.tier]} | ${entry.level?.concessions?.join(', ')} |`)
    }
    lines.push('')
  }

  if (Object.keys(vansBefore).length > 0) lines.push(...vanRegeneration(levels, vansBefore))

  if (failed.length > 0) {
    lines.push('## Neprošlo certifikací', '')
    for (const entry of failed) lines.push(`- ${entry.campaignNumber} ${entry.port.id}:${entry.levelNumber}: ${entry.problems.join('; ')}`)
    lines.push('')
  }

  lines.push(
    '## Všechny úrovně',
    '',
    '| # | Přístav | Úr. | Tier | Mřížka | Aut | Barev | Lodí L/P | Mechaniky | Řešení | P | K | Rizikové stavy | Stavy | Cíl. obsazenost | Kandidát | Zkoušeno | Ústupky |',
    '|---:|---|---:|---|---|---:|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|',
  )
  for (const entry of levels) {
    const { level, measured } = entry
    const { candidate, tried } = origin(content, entry)
    const colors = level ? new Set(level.cars.map(([, , , color]) => color)).size : 0
    lines.push(
      [
        entry.campaignNumber,
        entry.port.id,
        entry.levelNumber,
        TIER_NAMES[entry.tier],
        level ? level.grid.join('×') : '–',
        level?.cars.length ?? '–',
        colors,
        level ? `${level.berths[0].length}/${level.berths[1].length}` : '–',
        level ? mechanicsOf(level) : '–',
        measured?.solutions ?? '–',
        measured ? percent(measured.p) : '–',
        measured?.k ?? '–',
        measured?.riskyStates ?? '–',
        measured?.states ?? '–',
        measured?.targetOccupancy ?? '–',
        candidate,
        tried,
        level?.concessions?.join(', ') ?? '–',
      ].join(' | ').replace(/^/, '| ') + ' |',
    )
  }
  return `${lines.join('\n')}\n`
}
