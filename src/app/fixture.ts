// Development only (loaded behind `import.meta.env.DEV`): `#/fixture/<name>` shows the game screen on a fixture of
// src/ui/game/fixtures.ts, without the meta layer, for visual checks of every colour and mechanic.

import type { BoosterId, Content } from '../content/types.ts'
import { chooseLanguage } from '../i18n/index.ts'
import { fixtures } from '../ui/game/fixtures.ts'
import { mountGameScreen, type BoosterCounts, type GameScreen } from '../ui/game/screen.ts'

export function showFixture(root: HTMLElement, content: Content, name: string): void {
  const fixture = fixtures[name]
  const entry = content.ports.find((candidate) => candidate.port.id === fixture?.portId)
  if (!fixture || !entry) throw new Error(`Unknown fixture ${name}`)
  addEventListener('hashchange', () => location.reload())
  const { economy, fleet } = content
  const boosters = Object.fromEntries(
    (Object.keys(economy.newProfile.boosters) as BoosterId[]).map((id) => [id, { gift: 0, stock: economy.newProfile.boosters[id] }]),
  ) as BoosterCounts
  const look = fixture.gold ? entry.port.ferrySkin : (fleet.skins.find((skin) => skin.source === 'default') ?? entry.port.ferrySkin)
  let screen: GameScreen | null = null
  screen = mountGameScreen(
    root,
    {
      port: entry.port,
      level: fixture.level,
      levelNumber: fixture.levelNumber,
      spaceLimit: economy.attempt.spacePerAttempt,
      language: chooseLanguage(null, navigator.language),
      skin: { look, gold: fixture.gold ? entry.port.ferrySkin.gold : null },
      vehicleTypes: fixture.vehicleTypes,
      upgrades: fixture.allUpgrades ? entry.port.upgrades.map((upgrade) => upgrade.id) : [],
      boosters,
      coins: economy.newProfile.coins,
      reducedMotion: false,
      lesson: null,
      remindPriority: false,
    },
    {
      boosterRequested(booster) {
        if (booster === 'undo') screen?.undo()
        else if (booster === 'space') screen?.addSpace()
        else void screen?.shuffle()
      },
    },
  )
}
