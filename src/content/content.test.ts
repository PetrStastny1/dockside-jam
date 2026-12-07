import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { campaignLevelNumber, ContentError, loadContent, tierAt, type ContentModules } from './load.ts'
import type { Bands, Economy, FerryData, Fleet, Level, Port } from './types.ts'
import { validateBands, validateEconomy, validateFleet, validateIntroBackdrop, validateLevel, validatePort } from './validate.ts'

const contentDir = new URL('./', import.meta.url)
const readJson = (path: string): unknown => JSON.parse(readFileSync(new URL(path, contentDir), 'utf8'))
const clone = <T>(value: T): T => structuredClone(value)

/** The same modules `import.meta.glob` hands to `loadContent` in the browser, read from disk. */
function diskModules(): ContentModules {
  const ports: Record<string, unknown> = {}
  const levels: Record<string, () => Promise<unknown>> = {}
  for (const folder of readdirSync(new URL('ports/', contentDir))) {
    ports[`./ports/${folder}/port.json`] = readJson(`ports/${folder}/port.json`)
    if (!existsSync(new URL(`ports/${folder}/levels/`, contentDir))) continue
    for (const file of readdirSync(new URL(`ports/${folder}/levels/`, contentDir))) {
      levels[`./ports/${folder}/levels/${file}`] = async () => readJson(`ports/${folder}/levels/${file}`)
    }
  }
  return {
    campaign: readJson('campaign.json'),
    ports,
    levels,
    economy: readJson('economy.json'),
    bands: readJson('bands.json'),
    fleet: readJson('fleet.json'),
  }
}

const problemsOf = (run: () => unknown): readonly string[] => {
  try {
    run()
  } catch (error) {
    if (error instanceof ContentError) return error.problems
    throw error
  }
  return []
}

const campaign = readJson('campaign.json') as string[]
const rovinj = (): Port => clone(readJson('ports/rovinj/port.json') as Port)

describe('campaign content on disk', () => {
  test('loads without problems, with every campaign port in route order', () => {
    const content = loadContent(diskModules(), { requireAllLevels: false })
    assert.deepEqual(
      content.ports.map(({ port, index }) => [port.id, index]),
      campaign.map((id, index) => [id, index + 1]),
    )
    assert.equal(content.levelsPerPort, content.bands.rhythm.length)
  })

  test('the route keeps the 24 ports in the order of docs/art/PROMPTY.md and only grows at the end', () => {
    assert.deepEqual(campaign.slice(0, 24), [
      'rovinj',
      'split',
      'kotor',
      'venice',
      'athinios',
      'istanbul',
      'geiranger',
      'hamburg',
      'copenhagen',
      'stockholm',
      'helsinki',
      'tallinn',
      'gdansk',
      'amsterdam',
      'dover',
      'dublin',
      'honfleur',
      'porto',
      'lisbon',
      'gibraltar',
      'barcelona',
      'marseille',
      'naples',
      'valletta',
    ])
  })

  test('mechanics enter at the same port positions as the fixed lessons 21, 41, 61, 81 and stay where BRIEF puts them', () => {
    const { ports } = loadContent(diskModules(), { requireAllLevels: false })
    const teaching = ports.filter(({ port }) => port.newMechanic !== null).map(({ port, index }) => [index, port.id, port.newMechanic])
    assert.deepEqual(teaching, [
      [2, 'split', 'vans'],
      [3, 'kotor', 'gates'],
      [4, 'venice', 'switches'],
      [5, 'athinios', 'pairs'],
      [9, 'copenhagen', 'tarp'],
      [12, 'tallinn', 'ice'],
      [14, 'amsterdam', 'tide'],
      [21, 'barcelona', 'oneway'],
    ])
    assert.deepEqual(ports.find(({ port }) => port.id === 'barcelona')!.port.mechanics, ['gates', 'switches', 'tarp', 'oneway'])
  })

  // BRIEF §10 map: the whole route is visible at once, so the map picture is contained in the screen.
  for (const [orientation, screen] of [
    ['portrait', { width: 320, height: 480 }],
    ['landscape', { width: 568, height: 300 }],
  ] as const) {
    test(`map points are at least 44 px apart and fully on the map on a ${screen.width} × ${screen.height} screen`, () => {
      const { ports } = loadContent(diskModules(), { requireAllLevels: false })
      const mapAspect = orientation === 'portrait' ? 2 / 3 : 3 / 2
      const width = Math.min(screen.width, screen.height * mapAspect)
      const height = width / mapAspect
      const points = ports.map(({ port }) => ({ id: port.id, x: (port.mapPos[orientation].x / 100) * width, y: (port.mapPos[orientation].y / 100) * height }))
      const tooClose = points.flatMap((a, i) =>
        points.slice(i + 1).flatMap((b) => (Math.hypot(a.x - b.x, a.y - b.y) < 44 ? [`${a.id}–${b.id}`] : [])),
      )
      assert.deepEqual(tooClose, [])
      const cutOff = points.filter(({ x, y }) => x < 22 || x > width - 22 || y < 22 || y > height - 22).map(({ id }) => id)
      assert.deepEqual(cutOff, [])
    })
  }

  for (const portId of campaign) {
    test(`ports/${portId}/port.json is valid`, () => {
      assert.deepEqual(validatePort(readJson(`ports/${portId}/port.json`), portId), [])
    })
  }

  test('economy.json, bands.json and fleet.json are valid', () => {
    assert.deepEqual(validateEconomy(readJson('economy.json')), [])
    assert.deepEqual(validateBands(readJson('bands.json')), [])
    assert.deepEqual(validateFleet(readJson('fleet.json')), [])
  })

  test('paid offers are hidden in the default data', () => {
    const economy = loadContent(diskModules(), { requireAllLevels: false }).economy
    assert.ok(economy.offers.length > 0)
    assert.ok(economy.offers.every((offer) => !offer.visible))
  })
})

describe('loadContent', () => {
  test('a port in campaign.json without a port.json is reported', () => {
    const modules = diskModules()
    modules.campaign = [...campaign, 'nowhere']
    assert.deepEqual(problemsOf(() => loadContent(modules, { requireAllLevels: false })), [
      'campaign.json: port "nowhere" has no ports/nowhere/port.json',
    ])
  })

  test('a port folder missing in campaign.json is reported', () => {
    const modules = diskModules()
    modules.ports['./ports/oslo/port.json'] = { ...rovinj(), id: 'oslo' }
    assert.deepEqual(problemsOf(() => loadContent(modules, { requireAllLevels: false })), ['ports/oslo: missing in campaign.json'])
  })

  test('a new port added as a folder and a campaign entry appears without code changes', () => {
    const modules = diskModules()
    modules.campaign = [...campaign, 'oslo']
    modules.ports['./ports/oslo/port.json'] = { ...rovinj(), id: 'oslo', ferrySkin: { ...rovinj().ferrySkin, id: 'oslo-ferry' } }
    const content = loadContent(modules, { requireAllLevels: false })
    assert.equal(content.ports.at(-1)?.port.id, 'oslo')
    assert.equal(campaignLevelNumber(content, 'oslo', 1), campaign.length * content.levelsPerPort + 1)
  })

  test('the exact level count is checked only when required', () => {
    const modules = diskModules()
    modules.levels = {}
    modules.levels['./ports/rovinj/levels/01.json'] = async () => LEVEL_1
    assert.doesNotThrow(() => loadContent(modules, { requireAllLevels: false }))
    const problems = problemsOf(() => loadContent(modules, { requireAllLevels: true }))
    assert.ok(problems.includes('ports/rovinj/levels: must have exactly 20 levels, has 1'), problems.join('\n'))
    assert.ok(problems.includes('ports/venice/levels: must have exactly 20 levels, has 0'), problems.join('\n'))
  })

  test('level files outside 01.json–NN.json are reported', () => {
    const modules = diskModules()
    modules.levels['./ports/rovinj/levels/21.json'] = async () => LEVEL_1
    modules.levels['./ports/rovinj/levels/1.json'] = async () => LEVEL_1
    assert.deepEqual(problemsOf(() => loadContent(modules, { requireAllLevels: false })), [
      './ports/rovinj/levels/21.json: level files are named 01.json–20.json',
      './ports/rovinj/levels/1.json: level files are named 01.json–20.json',
    ])
  })

  test('duplicate ferry skin ids and unknown granted skins are reported', () => {
    const modules = diskModules()
    ;(modules.ports['./ports/venice/port.json'] as Port).ferrySkin.id = 'rovinj-ferry'
    ;(modules.economy as { login: { days: { firstCycleSkin?: string }[] } }).login.days[6]!.firstCycleSkin = 'ghost'
    assert.deepEqual(problemsOf(() => loadContent(modules, { requireAllLevels: false })), [
      'ferry skins: duplicate ids rovinj-ferry',
      'economy.json: skin "ghost" does not exist',
    ])
  })

  test('loadLevel validates the level against its port and rejects a missing one', async () => {
    const modules = diskModules()
    modules.levels = {}
    modules.levels['./ports/rovinj/levels/01.json'] = async () => ({ ...LEVEL_1, tier: 'teach' })
    modules.levels['./ports/rovinj/levels/02.json'] = async () => ({ ...LEVEL_21, tier: 'teach' })
    const content = loadContent(modules, { requireAllLevels: false })
    assert.deepEqual(content.ports[0]?.levelNumbers, [1, 2])
    assert.deepEqual((await content.loadLevel('rovinj', 1)).grid, [4, 2])
    await assert.rejects(content.loadLevel('rovinj', 2), (error: ContentError) => {
      assert.deepEqual(error.problems, [
        'level rovinj:2 colors: cars must use exactly RBYGO',
        'level rovinj:2 colors: ferries must use exactly RBYGO',
        'level rovinj:2: uses vans, which rovinj does not have',
      ])
      return true
    })
    await assert.rejects(content.loadLevel('rovinj', 3), /level rovinj:3 does not exist/)
  })
})

describe('tierAt and campaign numbers', () => {
  const content = loadContent(diskModules(), { requireAllLevels: false })
  const port = (id: string) => content.ports.find((entry) => entry.port.id === id)!.port

  test('Rovinj teaches at positions 1 and 2, the last position is the final', () => {
    assert.deepEqual([1, 2, 3, 5, 6, 20].map((n) => tierAt(content.bands, port('rovinj'), n)), ['teach', 'teach', 'normal', 'hard', 'relax', 'final'])
  })

  test('a port with a new mechanic teaches at position 1, a combined port starts with a breather', () => {
    assert.equal(tierAt(content.bands, port('copenhagen'), 1), 'teach')
    assert.equal(tierAt(content.bands, port('stockholm'), 1), 'relax')
  })

  test('a position beyond the rhythm is an error', () => {
    assert.throws(() => tierAt(content.bands, port('venice'), content.levelsPerPort + 1), RangeError)
  })

  test('campaign level numbers continue from port to port', () => {
    assert.equal(campaignLevelNumber(content, 'rovinj', 1), 1)
    assert.equal(campaignLevelNumber(content, 'split', 17), content.levelsPerPort + 17)
    assert.equal(campaignLevelNumber(content, 'venice', 1), 3 * content.levelsPerPort + 1)
    assert.equal(campaignLevelNumber(content, 'valletta', content.levelsPerPort), campaign.length * content.levelsPerPort)
  })
})

describe('validatePort', () => {
  const problems = (change: (port: Port) => void, folder = 'rovinj') => {
    const port = rovinj()
    change(port)
    return validatePort(port, folder)
  }

  test('the id must equal the folder name', () => {
    assert.deepEqual(problems(() => {}, 'venice'), ['ports/venice/port.json id: must equal the folder name "venice"'])
  })

  test('exactly six upgrades', () => {
    assert.deepEqual(problems((port) => port.upgrades.pop()), ['ports/rovinj/port.json upgrades: must have exactly 6 items, has 5'])
  })

  test('shapes, ornaments, stamp shapes and skylines come from the fixed sets', () => {
    const result = problems((port) => {
      port.upgrades[0]!.placeholder.shape = 'statue' as never
      port.ferrySkin.ornament = 'skull' as never
      port.stamp.shape = 'square' as never
      port.stamp.motif = 'moon' as never
      port.placeholderBg.skyline = 'desert' as never
    })
    assert.equal(result.length, 5, result.join('\n'))
    assert.match(result[0]!, /upgrades\[0\]\.placeholder\.shape: must be one of planter/)
  })

  test('mechanics come from the set and the new mechanic is one of them', () => {
    assert.deepEqual(
      problems((port) => {
        port.mechanics = ['vans', 'portals' as never]
        port.newMechanic = 'gates'
      }),
      [
        'ports/rovinj/port.json mechanics[1]: must be one of vans, gates, switches, pairs, tarp, ice, tide, oneway',
        'ports/rovinj/port.json newMechanic: must be null or one of the port mechanics',
      ],
    )
  })

  test('colour counts are 5–10 and do not decrease', () => {
    assert.deepEqual(problems((port) => (port.colors = { relax: 4, normal: 6, hard: 11 })), [
      'ports/rovinj/port.json colors.relax: must be 5–10',
      'ports/rovinj/port.json colors.hard: must be 5–10',
    ])
    assert.deepEqual(problems((port) => (port.colors = { relax: 8, normal: 7, hard: 9 })), [
      'ports/rovinj/port.json colors: must not decrease from relax to normal to hard',
    ])
  })

  test('the hull sprite of a ferry skin is 1–5, in ports and in the fleet', () => {
    assert.deepEqual(problems((port) => Object.assign(port.ferrySkin, { hullSprite: 6 })), ['ports/rovinj/port.json ferrySkin.hullSprite: must be 1–5'])
    assert.deepEqual(problems((port) => Object.assign(port.ferrySkin, { hullSprite: 'blue' })), ['ports/rovinj/port.json ferrySkin.hullSprite: must be an integer'])
    const fleet = clone(readJson('fleet.json') as Fleet)
    Object.assign(fleet.skins[1]!, { hullSprite: 0 })
    assert.deepEqual(validateFleet(fleet), ['fleet.json skins[1].hullSprite: must be 1–5'])
  })

  test('every delivered skin names its hull sprite', () => {
    const skins = [
      ...(readJson('fleet.json') as Fleet).skins,
      ...readdirSync(new URL('ports/', contentDir)).map((portId) => (readJson(`ports/${portId}/port.json`) as Port).ferrySkin),
    ]
    assert.deepEqual(
      skins.filter((skin) => skin.hullSprite === undefined).map((skin) => skin.id),
      [],
    )
  })

  test('upgrade placeholders stay in the visible zones and do not overlap', () => {
    assert.deepEqual(problems((port) => Object.assign(port.upgrades[0]!.placeholder, { x: 50, y: 40 })), [
      'ports/rovinj/port.json upgrades[0].placeholder: must lie inside x 15–85 %, y 0–10 % or x 15–50 %, y 88–100 %',
    ])
    const second = rovinj().upgrades[1]!.placeholder
    assert.deepEqual(problems((port) => Object.assign(port.upgrades[0]!.placeholder, { x: second.x + 1, y: second.y, w: second.w - 1 })), [
      'ports/rovinj/port.json upgrades[1].placeholder: overlaps upgrades[0]',
    ])
  })

  test('colours are hex, names exist in both languages and unknown keys are rejected', () => {
    assert.deepEqual(
      problems((port) => {
        port.ferrySkin.hull = 'red'
        port.name = { en: 'Rovinj' } as never
        Object.assign(port, { harbourMaster: 'Ivo' })
      }),
      [
        'ports/rovinj/port.json: unknown key "harbourMaster"',
        'ports/rovinj/port.json name: missing "cs"',
        'ports/rovinj/port.json ferrySkin.hull: must match /^#[0-9A-Fa-f]{6}$/',
      ],
    )
  })
})

// Fixed levels 1, 21, 81 and 99 from docs/game/PROTOTYPE.md; in 21 and 99 cars moved so each van has its two cells.
const LEVEL_1: Level = {
  grid: [4, 2],
  cars: [[1, 0, 'W', 'B', 1], [0, 0, 'N', 'B', 1], [0, 1, 'W', 'Y', 1], [3, 0, 'E', 'R', 1], [3, 1, 'S', 'G', 1], [2, 1, 'S', 'O', 1]],
  berths: [[['B', 2], ['R', 1], ['G', 1]], [['Y', 1], ['O', 1]]],
}
const LEVEL_21: Level = {
  grid: [4, 2],
  cars: [[0, 0, 'W', 'R', 2], [2, 0, 'W', 'Y', 1], [3, 0, 'W', 'O', 1], [3, 1, 'E', 'B', 1], [2, 1, 'E', 'G', 1], [1, 1, 'E', 'V', 1]],
  berths: [[['R', 2], ['Y', 1], ['O', 1]], [['B', 1], ['G', 1], ['V', 1]]],
}
const LEVEL_81: Level = {
  grid: [5, 2],
  cars: [[0, 0, 'W', 'R', 1], [1, 0, 'W', 'Y', 1], [2, 0, 'W', 'O', 1], [3, 0, 'W', 'P', 1], [4, 0, 'W', 'W', 1], [4, 1, 'E', 'B', 1], [3, 1, 'E', 'G', 1], [2, 1, 'E', 'V', 1], [1, 1, 'E', 'T', 1]],
  berths: [[['R', 1, 'Q'], ['Y', 1], ['O', 1], ['P', 1], ['W', 1]], [['B', 1, 'Q'], ['G', 1], ['V', 1], ['T', 1]]],
}
const LEVEL_99: Level = {
  grid: [5, 4],
  cars: [[0, 3, 'E', 'P', 1], [1, 3, 'E', 'R', 1], [4, 2, 'E', 'V', 1], [2, 0, 'E', 'R', 1], [1, 2, 'W', 'Y', 1], [4, 0, 'W', 'R', 1], [2, 3, 'E', 'T', 1], [3, 1, 'S', 'O', 2], [1, 1, 'E', 'G', 1], [0, 1, 'N', 'R', 2], [4, 3, 'S', 'W', 1], [4, 1, 'W', 'P', 1], [0, 0, 'E', 'R', 1], [3, 2, 'W', 'R', 1], [1, 0, 'S', 'B', 1], [2, 1, 'E', 'Y', 1]],
  berths: [[['Y', 1], ['P', 2], ['V', 1], ['G', 1], ['O', 2, 'P'], ['R', 4]], [['T', 1], ['W', 1], ['R', 3], ['B', 1, 'P'], ['Y', 1]]],
  gates: [[2, 2, 0, 1]],
  switches: { '11': 1, '5': 1 },
}
/** A late-port level with every optional element: tide ferries, ice, tarps and one-way cells. */
const LEVEL_LATE: Level = {
  grid: [4, 3],
  cars: [[0, 0, 'S', 'R', 1], [1, 0, 'S', 'R', 1], [2, 0, 'E', 'B', 1], [3, 0, 'N', 'B', 1], [0, 2, 'W', 'Y', 1], [3, 2, 'S', 'G', 2], [2, 2, 'S', 'O', 1]],
  berths: [[['R', 3, null, 2], ['Y', 1, 'A']], [['B', 2], ['G', 2, 'A'], ['O', 1]]],
  tide: { period: 2 },
  gates: [[1, 1, 1, 0]],
  oneway: [[0, 1, 'S'], [2, 1, 'N']],
  switches: { '3': 0 },
  tarps: [0],
  ice: { '4': 2 },
  tier: 'hard',
  seed: 3141592653,
  metrics: { p: 0.0625, k: 4, solutions: '12345678901234567890', targetOccupancy: 3 },
  concessions: [1, 3, 3],
}

describe('validateLevel', () => {
  const problems = (level: Level, change: (level: Level) => void = () => {}) => {
    const copy = clone(level)
    change(copy)
    return validateLevel(copy, 'L')
  }

  test('fixed prototype levels are valid', () => {
    for (const level of [LEVEL_1, LEVEL_21, LEVEL_81, LEVEL_99]) assert.deepEqual(problems(level), [])
  })

  test('a level with every optional element is valid', () => {
    assert.deepEqual(problems(LEVEL_LATE), [])
  })

  test('grid, cars and berths are required, unknown keys rejected', () => {
    assert.deepEqual(validateLevel({ grid: [3, 3], cars: [], hint: 1 }, 'L'), ['L: unknown key "hint"', 'L: missing "berths"'])
  })

  test('grid sizes are 2–6', () => {
    assert.deepEqual(problems(LEVEL_1, (level) => (level.grid = [7, 2])), ['L grid[0]: must be 2–6'])
  })

  test('cars stay in the grid, never share a cell and use known directions, colours and sizes', () => {
    assert.deepEqual(
      problems(LEVEL_1, (level) => {
        level.cars[1] = [1, 0, 'W', 'B', 1]
        level.cars[2] = [4, 1, 'W', 'Y', 1]
        level.cars[3] = [3, 0, 'X', 'Q', 3] as never
      }),
      [
        'L cars[1]: shares cell 1,0 with cars[0]',
        'L cars[2] x: must be 0–3',
        'L cars[3] dir: must be one of N, E, S, W',
        'L cars[3] color: must be one of R, B, Y, G, O, V, P, T, W, K',
        'L cars[3] size: must be one of 1, 2',
      ],
    )
  })

  test('a van covers its head and the cell behind it, both in the grid and free of cars, gates and one-way lanes', () => {
    // Van 5 heads south from (3,2), so its tail is (3,1).
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.cars[5] = [3, 2, 'N', 'G', 2])), ['L cars[5]: tail 3,3 is outside the grid'])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.cars[5] = [3, 1, 'S', 'G', 2])), ['L cars[5]: shares cell 3,0 with cars[3]'])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.cars[6] = [3, 1, 'S', 'O', 1])), ['L cars[6]: shares cell 3,1 with cars[5]'])
    assert.deepEqual(
      problems(LEVEL_LATE, (level) => {
        level.gates!.push([3, 1, 0, 1])
        level.oneway!.push([3, 1, 'E'])
      }),
      ['L gates[1]: cell 3,1 holds a car', 'L oneway[2]: cell 3,1 holds a car', 'L oneway[2]: cell 3,1 has a gate'],
    )
  })

  test('a van cannot have a switch', () => {
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.switches = { '5': 0 })), ['L switches.5: car 5 is a van and cannot have a switch'])
  })

  test('car places of each colour must match ferry capacity', () => {
    assert.deepEqual(problems(LEVEL_1, (level) => (level.berths[0][0] = ['B', 3])), ['L colors: B cars take 2 places, its ferries 3'])
    assert.deepEqual(problems(LEVEL_1, (level) => level.berths[1].push(['K', 1])), ['L colors: K cars take 0 places, its ferries 1'])
  })

  test('schedules hold at most 7 ferries each and 14 together, capacity 1–4', () => {
    const eight = Array.from({ length: 8 }, (): FerryData => ['B', 1])
    assert.deepEqual(problems(LEVEL_1, (level) => (level.berths[0] = eight)), ['L berths[0]: must have 0–7 items, has 8'])
    assert.deepEqual(problems(LEVEL_1, (level) => (level.berths[0][1] = ['R', 5])), ['L berths[0][1] capacity: must be 1–4'])
  })

  test('a pair code appears exactly once on each berth', () => {
    assert.deepEqual(problems(LEVEL_81, (level) => (level.berths[1][0] = ['B', 1])), ['L berths: pair code "Q" must appear exactly once on each berth'])
    assert.deepEqual(problems(LEVEL_81, (level) => (level.berths[0][1] = ['Y', 1, 'q'])), ['L berths[0][1] pair: must match /^[A-Z]{1,4}$/'])
  })

  test('low tide capacity needs tide and lies 1–2 below the capacity', () => {
    assert.deepEqual(problems(LEVEL_LATE, (level) => delete level.tide), [
      'L berths[0][0]: lowCapacity is allowed only in a level with tide',
      'L colors: R cars take 2 places, its ferries 3',
    ])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.berths[0][0] = ['R', 4, null, 1])), [
      'L berths[0][0] lowCapacity: must be 1–2 below capacity',
      'L colors: R cars take 2 places, its ferries 4',
    ])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.tide = { period: 4 } as never)), ['L tide.period: must be one of 2, 3'])
  })

  test('gates and one-way cells sit on distinct empty cells', () => {
    assert.deepEqual(
      problems(LEVEL_LATE, (level) => {
        level.gates!.push([0, 0, 0, 1])
        level.oneway!.push([1, 1, 'E'])
      }),
      ['L gates[1]: cell 0,0 holds a car', 'L oneway[2]: cell 1,1 has a gate'],
    )
  })

  test('switches and ice refer to existing cars written in decimal', () => {
    assert.deepEqual(
      problems(LEVEL_LATE, (level) => {
        level.switches = { '03': 0, '9': 1, '2': 2 } as never
        level.ice = { '4': 4 }
      }),
      [
        // Object keys that are array indices come first, in numeric order.
        'L switches.2: must be one of 0, 1',
        'L switches: car 9 does not exist',
        'L switches: key "03" must be a car ID written in decimal',
        'L ice.4: must be 1–3',
      ],
    )
  })

  test('at most 4 frozen cars whose melt fits the schedules', () => {
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.ice = { '0': 3, '2': 3 })), ['L ice: needs 6 departures, the schedules have 5 ferries'])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.ice = { '0': 1, '1': 1, '2': 1, '3': 1, '6': 1 })), ['L ice: must freeze 1–4 cars'])
  })

  test('a car that can leave at the start cannot be under a tarp', () => {
    // Car 0 drives south through the one-way cell (0,1) S and stops at car 4: it is blocked, so the tarp stays.
    assert.deepEqual(problems(LEVEL_LATE), [])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.tarps = [3])), ['L tarps[0]: car 3 can leave at the start and cannot be covered'])
    // Car 1 drives south through the gate at (1,1): open before the first departure with parity 0, closed with 1.
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.tarps = [1])), ['L tarps[0]: car 1 can leave at the start and cannot be covered'])
    assert.deepEqual(problems(LEVEL_LATE, (level) => ((level.tarps = [1]), (level.gates = [[1, 1, 1, 1]]))), [])
    // Car 2 turned south meets the one-way cell (2,1) N head-on; once the lane points south it can leave.
    const southbound = (level: Level, laneDir: 'N' | 'S') => {
      level.cars[2] = [2, 0, 'S', 'B', 1]
      level.cars[6] = [1, 2, 'S', 'O', 1]
      level.oneway![1] = [2, 1, laneDir]
      level.tarps = [2]
    }
    assert.deepEqual(problems(LEVEL_LATE, (level) => southbound(level, 'N')), [])
    assert.deepEqual(problems(LEVEL_LATE, (level) => southbound(level, 'S')), ['L tarps[0]: car 2 can leave at the start and cannot be covered'])
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.tarps = [0, 0, 9])), ['L tarps: duplicate 0', 'L tarps[2]: must be 0–6'])
  })

  test('generator metadata has the documented shape', () => {
    assert.deepEqual(
      problems(LEVEL_LATE, (level) => {
        level.tier = 'easy' as never
        level.metrics = { p: 0, k: -1, solutions: '0', targetOccupancy: 5 }
        level.concessions = [3, 1, 4, 4]
      }),
      [
        'L tier: must be one of teach, relax, normal, hard, final',
        'L metrics.p: must be above 0 and at most 1',
        'L metrics.k: must be at least 0',
        'L metrics.solutions: must match /^[1-9][0-9]*$/',
        'L metrics.targetOccupancy: must be 0–4',
        'L concessions: must be in the order they were applied (1, 2, 3, 4)',
        'L concessions: step 4 is used too often',
      ],
    )
    assert.deepEqual(problems(LEVEL_LATE, (level) => (level.concessions = [2])), [
      'L concessions: step 2 (one colour fewer) applies only to relax and normal levels',
    ])
  })

  test('with the port as context, the tier sets the exact palette and only port mechanics appear', () => {
    const port = rovinj()
    assert.deepEqual(validateLevel({ ...LEVEL_1, tier: 'teach' }, 'L', { port }), [])
    assert.deepEqual(validateLevel({ ...LEVEL_1, tier: 'normal', concessions: [2] }, 'L', { port }), [
      'L colors: cars must use exactly RBYG',
      'L colors: ferries must use exactly RBYG',
    ])
    assert.deepEqual(validateLevel({ ...LEVEL_99, tier: 'normal' }, 'L', { port: { ...port, colors: { relax: 9, normal: 9, hard: 9 } } }), [
      'L: uses vans, which rovinj does not have',
      'L: uses gates, which rovinj does not have',
      'L: uses switches, which rovinj does not have',
      'L: uses pairs, which rovinj does not have',
    ])
  })
})

describe('economy, bands and fleet schemas', () => {
  const economy = () => clone(readJson('economy.json') as Economy)
  const bands = () => clone(readJson('bands.json') as Bands)

  test('economy.json rejects missing sections and malformed rewards and offers', () => {
    const missing: Partial<Economy> = economy()
    delete missing.ads
    assert.deepEqual(validateEconomy(missing), ['economy.json: missing "ads"'])

    const broken = economy()
    broken.login.days[0] = {}
    broken.offers[0]!.visible = 'no' as never
    broken.offers[1]!.grant.entitlements = ['vip' as never]
    broken.upgrades.pricesF.pop()
    assert.deepEqual(validateEconomy(broken), [
      'economy.json login.days[0]: must give coins or boosters',
      'economy.json upgrades.pricesF: must have exactly 6 items, has 5',
      'economy.json offers[0].visible: must be a boolean',
      'economy.json offers[1].grant.entitlements[0]: must be one of noAds',
    ])
  })

  test('bands.json needs every band and tier with sane ranges', () => {
    const missing = bands()
    delete (missing.bands as Partial<Bands['bands']>).late
    assert.deepEqual(validateBands(missing), ['bands.json bands: missing "late"'])

    const broken = bands()
    broken.bands.mid.tiers.relax.p = { min: 0.8, max: 0.3 }
    broken.rhythm.push('relax')
    assert.deepEqual(validateBands(broken), [
      'bands.json rhythm: must end with the final',
      'bands.json bands.p1.rhythm: must have as many positions as the default rhythm',
      'bands.json bands.mid.tiers.relax.p: min must not exceed max',
    ])
  })

  test('fleet.json needs exactly one default skin with unique ids', () => {
    const fleet = clone(readJson('fleet.json') as Fleet)
    fleet.skins[1]!.source = 'default'
    fleet.skins[2]!.id = 'default'
    assert.deepEqual(validateFleet(fleet), ['fleet.json skins: must have exactly one default skin', 'fleet.json skins ids: duplicate "default"'])
  })
})

describe('ui/intro.json', () => {
  test('holds the quay edge of the delivered title pictures at y 952/1536 and 563/1024', () => {
    const intro = readJson('ui/intro.json')
    assert.deepEqual(validateIntroBackdrop(intro), [])
    assert.deepEqual(intro, {
      portrait: { width: 1024, height: 1536, quayEdgeY: 952 },
      landscape: { width: 1536, height: 1024, quayEdgeY: 563 },
    })
  })

  test('a quay edge outside the picture or a missing orientation is reported', () => {
    assert.deepEqual(validateIntroBackdrop({ portrait: { width: 1024, height: 1536, quayEdgeY: 952 } }), ['ui/intro.json: missing "landscape"'])
    const landscape = { width: 1536, height: 1024, quayEdgeY: 563 }
    assert.deepEqual(validateIntroBackdrop({ portrait: { width: 1024, height: 1536, quayEdgeY: 1600 }, landscape }), [
      'ui/intro.json portrait.quayEdgeY: must be 0–1536',
    ])
  })
})
