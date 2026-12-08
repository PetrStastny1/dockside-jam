import { expect, test, type Page } from '@playwright/test'
import { readFileSync, readdirSync } from 'node:fs'
import campaign from '../src/content/campaign.json' with { type: 'json' }
import type { Level } from '../src/content/types.ts'
import { createGame, exitCar, iceLeft } from '../src/game/logic/game.ts'
import { solve } from '../src/game/logic/solver.ts'
import type { Game } from '../src/game/logic/types.ts'
import { campaignWins, gameScreen, idle, LEVELS_PER_PORT, openLevel, openWith, playerProfile } from './shell-helpers.ts'
import { readScene } from './sketch-measure.ts'

// The marks of the mechanics on the v1.4 game screen (LOG, "Arbitr: zobrazení informací bez symbolů na autech", 3 and
// 4; "číslo mola u výhybky na autě"): frost with the departures left over a frozen car, a bent arrow on the asphalt in
// front of a car on a switch and its ferry number in a white disc on its rear corner, the pair code and the tide capacities beside the ramp, and the later of two ferries
// of one colour dimmed behind a striped barrier.

const levelOf = (portId: string, level: number): Level =>
  JSON.parse(readFileSync(`src/content/ports/${portId}/levels/${String(level).padStart(2, '0')}.json`, 'utf8')) as Level

async function open(page: Page, portId: string, level: number) {
  const number = campaign.indexOf(portId) * LEVELS_PER_PORT + level
  const errors = await openWith(page, playerProfile(0, { levels: campaignWins(number), boosters: { undo: 3, shuffle: 3, space: 3 } }))
  await openLevel(page, portId, level)
  await idle(page)
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => undefined))))
  return errors
}

type Box = { left: number; top: number; right: number; bottom: number }
const boxOf = async (page: Page, selector: string): Promise<Box[]> =>
  page.locator(selector).evaluateAll((elements) =>
    elements.map((element) => {
      const { left, top, right, bottom } = element.getBoundingClientRect()
      return { left, top, right, bottom }
    }),
  )
const overlaps = (one: Box, two: Box) => one.right > two.left + 0.5 && one.left < two.right - 0.5 && one.bottom > two.top + 0.5 && one.top < two.bottom - 0.5
const area = (box: Box) => Math.max(0, box.right - box.left) * Math.max(0, box.bottom - box.top)

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1920, height: 1080 },
]) {
  test(`${viewport.width} × ${viewport.height} tallinn/1: the frozen car shows frost with the departures left, counted down by thaw and gone when it cracks`, async ({ page }) => {
    await page.setViewportSize(viewport)
    expect(await open(page, 'tallinn', 1)).toEqual([])
    const level = levelOf('tallinn', 1)
    const frozen = Number(Object.keys(level.ice ?? {})[0])
    let game: Game = createGame(level, { levelNumber: campaign.indexOf('tallinn') * LEVELS_PER_PORT + 1, spaceLimit: 1 })
    const car = page.locator(`.board .car[data-car="${frozen}"]`)
    const ice = car.locator('.car-ice')
    await expect(ice).toBeVisible()
    await expect(ice.locator('.ice-number')).toHaveText(String(iceLeft(game, frozen)))
    // The frost lies over the picture of the car, inside it.
    const [picture] = await boxOf(page, `.board .car[data-car="${frozen}"] .vehicle-sprite`)
    const [frost] = await boxOf(page, `.board .car[data-car="${frozen}"] .car-ice`)
    expect(frost.left).toBeGreaterThanOrEqual(picture.left - 0.5)
    expect(frost.right).toBeLessThanOrEqual(picture.right + 0.5)
    expect(area(frost)).toBeGreaterThan(area(picture) * 0.6)
    // The lesson of the port points at it.
    await expect(car).toHaveAttribute('data-pulse', '')
    const solution = solve(game.rules, game.board, 1_000_000)
    if (solution.result !== 'win') throw new Error('tallinn/1 has no solution')
    const seen = new Set<number>()
    for (const carId of solution.order) {
      const result = exitCar(game, carId)
      if (!result.ok) throw new Error(`car ${carId} refused`)
      game = result.game
      await page.locator(`.board .car[data-car="${carId}"]`).click()
      await idle(page)
      const left = iceLeft(game, frozen)
      seen.add(left)
      if (left > 0) await expect(ice.locator('.ice-number')).toHaveText(String(left))
      else {
        await expect(page.locator('.car-ice')).toHaveCount(0)
        break
      }
    }
    // The count went down to the thaw.
    expect(seen.has(0)).toBe(true)
    expect(seen.size).toBeGreaterThan(1)
  })
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('tallinn/1: the ice count changes and the ice goes at once', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await open(page, 'tallinn', 1)).toEqual([])
    const level = levelOf('tallinn', 1)
    const frozen = Number(Object.keys(level.ice ?? {})[0])
    let game: Game = createGame(level, { levelNumber: 1, spaceLimit: 1 })
    const solution = solve(game.rules, game.board, 1_000_000)
    if (solution.result !== 'win') throw new Error('tallinn/1 has no solution')
    for (const carId of solution.order) {
      const result = exitCar(game, carId)
      if (!result.ok) throw new Error(`car ${carId} refused`)
      game = result.game
      await page.locator(`.board .car[data-car="${carId}"]`).click()
      await idle(page)
      if (iceLeft(game, frozen) === 0) break
    }
    // No shard or pop is left running.
    await expect(page.locator('.car-ice, .ice-shard')).toHaveCount(0)
    expect(await page.locator('.board').evaluate((board) => board.getAnimations({ subtree: true }).length)).toBe(0)
  })
})

test('390 × 844 venice/1: a car on a switch has a bent arrow on the asphalt and its ferry number in a white disc on its rear corner', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'venice', 1)).toEqual([])
  const level = levelOf('venice', 1)
  for (const [carId, berth] of Object.entries(level.switches ?? {})) {
    const car = page.locator(`.board .car[data-car="${carId}"]`)
    await expect(car.locator('.switch-arrow')).toBeVisible()
    await expect(car.locator('.switch-mark')).toBeVisible()
    await expect(car.locator('.switch-mark')).toHaveText(String(berth + 1))
    // The lesson of the port pulses the disc.
    await expect(car.locator('.switch-mark')).toHaveAttribute('data-pulse', '')
  }
  expect(await switchDiscProblems(page)).toEqual([])
  const scene = await readScene(page)
  expect(scene.arrows.filter((arrow) => arrow.kind === 'switch')).toHaveLength(Object.keys(level.switches ?? {}).length)
  expect(scene.arrows.filter((arrow) => arrow.overCar)).toEqual([])
  // Its number is in its label too, and the disc takes no tap.
  await expect(page.locator('.board .car[data-car="1"]')).toHaveAttribute('aria-label', /1/)
  expect(await page.locator('.board .switch-mark').first().evaluate((mark) => getComputedStyle(mark).pointerEvents)).toBe('none')
})

/**
 * What is wrong with the discs of the cars on switches on the parking (LOG, v1.4 "číslo mola u výhybky na autě"), as
 * text, none when all is well: each lies inside the picture of its own car, its middle in the rear half against the
 * car's way, at least 14 px, over no other car's picture, no other disc and no ice number.
 */
async function switchDiscProblems(page: Page) {
  return page.locator('.board').evaluate((board) => {
    const boxOf = (element: Element) => element.getBoundingClientRect()
    const over = (one: DOMRect, two: DOMRect) => one.right > two.left + 0.5 && one.left < two.right - 0.5 && one.bottom > two.top + 0.5 && one.top < two.bottom - 0.5
    const cars = [...board.querySelectorAll<HTMLElement>('.car')].map((car) => ({ id: car.dataset.car!, dir: car.dataset.dir!, picture: boxOf(car.querySelector('.vehicle-sprite')!), car }))
    const discs = cars.flatMap(({ id, dir, picture, car }) => {
      const mark = car.querySelector('.switch-mark')
      return mark ? [{ id, dir, picture, disc: boxOf(mark) }] : []
    })
    const numbers = [...board.querySelectorAll('.ice-number')].map((number) => ({ id: number.closest<HTMLElement>('.car')!.dataset.car!, box: boxOf(number) }))
    return discs.flatMap(({ id, dir, picture, disc }) => {
      const problems: string[] = []
      const [x, y] = [(disc.left + disc.right) / 2, (disc.top + disc.bottom) / 2]
      if (disc.left < picture.left - 0.5 || disc.right > picture.right + 0.5 || disc.top < picture.top - 0.5 || disc.bottom > picture.bottom + 0.5) problems.push('outside its car')
      const middle = { N: y > (picture.top + picture.bottom) / 2, S: y < (picture.top + picture.bottom) / 2, E: x < (picture.left + picture.right) / 2, W: x > (picture.left + picture.right) / 2 }[dir as 'N' | 'S' | 'E' | 'W']
      if (!middle) problems.push('not in the rear half')
      if (Math.min(disc.width, disc.height) < 14) problems.push(`${disc.width.toFixed(1)} px`)
      for (const other of cars) if (other.id !== id && over(disc, other.picture)) problems.push(`over car ${other.id}`)
      for (const other of discs) if (other.id !== id && over(disc, other.disc)) problems.push(`over the disc of car ${other.id}`)
      for (const number of numbers) if (over(disc, number.box)) problems.push(`over the ice number of car ${number.id}`)
      return problems.map((problem) => `car ${id}: ${problem}`)
    })
  })
}

/** Plays the solution of a level move by move, checking the discs at the start and after every move. */
async function playChecking(page: Page, portId: string, level: number) {
  const data = levelOf(portId, level)
  let game: Game = createGame(data, { levelNumber: campaign.indexOf(portId) * LEVELS_PER_PORT + level, spaceLimit: 1 })
  const solution = solve(game.rules, game.board, 1_000_000)
  if (solution.result !== 'win') throw new Error(`${portId}/${level} has no solution`)
  expect(await switchDiscProblems(page), 'at the start').toEqual([])
  for (const [move, carId] of solution.order.entries()) {
    const result = exitCar(game, carId)
    if (!result.ok) throw new Error(`car ${carId} refused`)
    game = result.game
    await page.locator(`.board .car[data-car="${carId}"]`).click()
    await idle(page)
    expect(await switchDiscProblems(page), `after move ${move + 1} (car ${carId})`).toEqual([])
  }
}

// The discs never overlap through a whole game where the reviewers found them overlapping at the edge of the grid.
for (const route of ['geiranger/20', 'venice/10', 'copenhagen/10']) {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1920, height: 1080 },
  ]) {
    test(`${viewport.width} × ${viewport.height} ${route}: every switch's disc lies on its own car's rear corner, readable and over nothing else, through the whole game`, async ({ page }) => {
      await page.setViewportSize(viewport)
      const [portId, level] = route.split('/')
      expect(await open(page, portId, Number(level))).toEqual([])
      await playChecking(page, portId, Number(level))
    })
  }
}

// A switch and ice on one car (tallinn/5 car 1, tallinn/10 car 17, naples/15 car 1): the disc on the rear corner over
// the frost, the ice number moved from the middle towards the front just clear of it, both readable and apart.
for (const route of ['tallinn/5', 'tallinn/10', 'naples/15']) {
  test(`390 × 844 ${route}: a frozen car on a switch shows its ferry number and its ice count apart`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const [portId, level] = route.split('/')
    expect(await open(page, portId, Number(level))).toEqual([])
    const data = levelOf(portId, Number(level))
    const both = Object.keys(data.switches ?? {}).filter((carId) => Object.keys(data.ice ?? {}).includes(carId))
    expect(both.length).toBeGreaterThan(0)
    for (const carId of both) {
      const car = page.locator(`.board .car[data-car="${carId}"]`)
      await expect(car.locator('.switch-mark')).toBeVisible()
      await expect(car.locator('.ice-number')).toBeVisible()
      const [number] = await boxOf(page, `.board .car[data-car="${carId}"] .ice-number`)
      const [disc] = await boxOf(page, `.board .car[data-car="${carId}"] .switch-mark`)
      const [picture] = await boxOf(page, `.board .car[data-car="${carId}"] .vehicle-sprite`)
      expect(number.right - number.left, 'the ice count large enough to read').toBeGreaterThanOrEqual(14)
      const apart = Math.max(number.left - disc.right, disc.left - number.right, number.top - disc.bottom, disc.top - number.bottom)
      expect(apart, 'the disc and the ice count at least 1 px apart').toBeGreaterThanOrEqual(1)
      expect(number.left >= picture.left - 0.5 && number.right <= picture.right + 0.5 && number.top >= picture.top - 0.5 && number.bottom <= picture.bottom + 0.5, 'the ice count inside the car').toBe(true)
      // The disc is drawn over the frost, not under it: both in the picture, the disc stacked above.
      expect(await car.locator('.car-body').evaluate((body) => [body.querySelector('.car-ice')!.parentElement === body, getComputedStyle(body.querySelector('.car-ice')!).zIndex, getComputedStyle(body.querySelector('.switch-mark')!).zIndex])).toEqual([true, 'auto', '1'])
    }
    expect(await switchDiscProblems(page)).toEqual([])
  })
}

// A covered car on a switch keeps its disc, under the tarp and when it is revealed.
test('390 × 844 copenhagen/10: a covered car on a switch shows its disc before and after the tarp comes off', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'copenhagen', 10)).toEqual([])
  const data = levelOf('copenhagen', 10)
  const covered = Object.keys(data.switches ?? {}).filter((carId) => (data.tarps ?? []).map(String).includes(carId))
  expect(covered.length).toBeGreaterThan(0)
  const car = page.locator(`.board .car[data-car="${covered[0]}"]`)
  await expect(car).toHaveAttribute('data-covered', 'true')
  await expect(car.locator('.switch-mark')).toBeVisible()
  await playChecking(page, 'copenhagen', 10)
})

test('athinios/1: the pair code is drawn beside the ramp of both ferries of the pair, and the lesson pulses it', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'athinios', 1)).toEqual([])
  for (const berth of [0, 1]) {
    const pair = page.locator(`.berth[data-berth="${berth}"] .ferry-marks .pair`)
    await expect(pair).toBeVisible()
    await expect(pair).toHaveText('Q')
    await expect(pair).toHaveAttribute('data-pulse', '')
    const [box] = await boxOf(page, `.berth[data-berth="${berth}"] .ferry-marks .pair`)
    const [ramp] = await boxOf(page, `.berth[data-berth="${berth}"] .ramp-body`)
    expect(overlaps(box, ramp), 'beside the ramp, not on it').toBe(false)
  }
  // Screen readers hear it from the ferry label.
  await expect(page.locator('.berth[data-berth="0"] .ferry-info .pair')).toHaveAttribute('aria-label', /Q/)
  // A line painted on the quay joins the feet of both ramps, pulsed by the lesson too, over nothing that is tapped or
  // waits there.
  const line = page.locator('.pair-line')
  await expect(line).toBeVisible()
  await expect(line).toHaveAttribute('data-pulse', '')
  const [joint] = await boxOf(page, '.pair-line')
  const [leftRamp, rightRamp] = [...(await boxOf(page, '.berth[data-berth="0"] .ramp-body')), ...(await boxOf(page, '.berth[data-berth="1"] .ramp-body'))]
  expect(joint.left).toBeGreaterThanOrEqual(leftRamp.left + (leftRamp.right - leftRamp.left) / 2)
  expect(joint.right).toBeLessThanOrEqual(rightRamp.left + (rightRamp.right - rightRamp.left) / 2)
  expect(Math.abs(joint.top - leftRamp.bottom)).toBeLessThanOrEqual(12)
  for (const other of [...(await boxOf(page, '.queue .slot')), ...(await boxOf(page, '.board .car')), ...(await boxOf(page, '.tools button, .topbar button'))]) {
    expect(overlaps(joint, other), 'the line over a place, a car or a button').toBe(false)
  }
  // Red car 0 fills the left ferry, which waits for its partner: still a pair.
  await page.locator('.board .car[data-car="0"]').click()
  await idle(page)
  await expect(line).toBeVisible()
  // Blue car 5 fills the right one: both leave, the next ferries are no pair and the line goes.
  await page.locator('.board .car[data-car="5"]').click()
  await idle(page)
  await expect(page.locator('.ferry-marks .pair')).toHaveCount(0)
  await expect(line).toBeHidden()
})

test('amsterdam/2: a tide ferry shows both capacities beside its ramp, the one fixed at its arrival marked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'amsterdam', 2)).toEqual([])
  const level = levelOf('amsterdam', 2)
  const berth = ([0, 1] as const).find((side) => level.berths[side].some((ferry) => ferry.length > 3))!
  const tidal = level.berths[berth].findIndex((ferry) => ferry.length > 3)
  let game: Game = createGame(level, { levelNumber: campaign.indexOf('amsterdam') * LEVELS_PER_PORT + 2, spaceLimit: 1 })
  const solution = solve(game.rules, game.board, 1_000_000)
  if (solution.result !== 'win') throw new Error('amsterdam/2 has no solution')
  const caps = page.locator(`.berth[data-berth="${berth}"] .ferry-marks .tide-caps`)
  for (const carId of solution.order) {
    if (game.board.ferry[berth] === tidal) break
    await expect(caps).toHaveCount(0)
    const result = exitCar(game, carId)
    if (!result.ok) throw new Error(`car ${carId} refused`)
    game = result.game
    await page.locator(`.board .car[data-car="${carId}"]`).click()
    await idle(page)
  }
  await expect(caps).toBeVisible()
  await expect(caps.locator('b[data-valid]')).toHaveText(String(game.board.capacity[berth]))
  const [box] = await boxOf(page, `.berth[data-berth="${berth}"] .ferry-marks`)
  const [ramp] = await boxOf(page, `.berth[data-berth="${berth}"] .ramp-body`)
  expect(overlaps(box, ramp), 'beside the ramp, not on it').toBe(false)
})

test('rovinj/2: the later of the two blue ferries is dimmed behind a striped barrier, with no number or label, until the first leaves', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'rovinj', 2)).toEqual([])
  const [left, right] = [0, 1].map((berth) => page.locator(`.berth[data-berth="${berth}"]`))
  await expect(right.locator('.ship')).toHaveAttribute('data-later', '')
  await expect(left.locator('.ship')).not.toHaveAttribute('data-later')
  await expect(right.locator('.ramp-barrier')).toBeVisible()
  await expect(left.locator('.ramp-barrier')).toBeHidden()
  await expect(right.locator('.ramp-barrier')).toHaveText('')
  const filter = await right.locator('.ship').evaluate((ship) => getComputedStyle(ship).filter)
  expect(filter).toContain('brightness')
  // The barrier lies across the quay end of the ramp.
  const [barrier] = await boxOf(page, '.berth[data-berth="1"] .ramp-barrier')
  const [ramp] = await boxOf(page, '.berth[data-berth="1"] .ramp-body')
  expect(Math.abs(barrier.bottom - ramp.bottom)).toBeLessThanOrEqual(ramp.bottom - ramp.top)
  expect(barrier.right - barrier.left).toBeGreaterThanOrEqual((ramp.right - ramp.left) * 0.6)
  // Blue car 5 boards the left ferry, which still has room: the order stays.
  await page.locator('.board .car[data-car="5"]').click()
  await idle(page)
  await expect(right.locator('.ship')).toHaveAttribute('data-later', '')
  // Yellow car 0 waits, blue car 1 fills the left ferry; it leaves and a yellow one comes: one blue ferry, no order.
  for (const carId of [0, 1]) {
    await page.locator(`.board .car[data-car="${carId}"]`).click()
    await idle(page)
  }
  await expect(right.locator('.ship')).not.toHaveAttribute('data-later')
  await expect(right.locator('.ramp-barrier')).toBeHidden()
})

test('rovinj/1: ferries of different colours show no order', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await open(page, 'rovinj', 1)).toEqual([])
  await expect(page.locator('.ship[data-later]')).toHaveCount(0)
  await expect(page.locator('.ramp-barrier')).toHaveCount(2)
  for (const barrier of await page.locator('.ramp-barrier').all()) await expect(barrier).toBeHidden()
})

/** Per port with switches or ice, its level with the most of them on the largest grid. */
const markedLevels = campaign.flatMap((portId) => {
  const levels = readdirSync(`src/content/ports/${portId}/levels`).map((file) => ({ level: Number.parseInt(file, 10), data: levelOf(portId, Number.parseInt(file, 10)) }))
  const marks = (data: Level) => Object.keys(data.switches ?? {}).length + Object.keys(data.ice ?? {}).length
  const ranked = levels.filter(({ data }) => marks(data) > 0).sort((a, b) => b.data.grid[0] * b.data.grid[1] - a.data.grid[0] * a.data.grid[1] || marks(b.data) - marks(a.data))
  return ranked.length > 0 ? [{ portId, level: ranked[0].level }] : []
})

for (const { portId, level } of markedLevels) {
  test(`390 × 844 ${portId}/${level}: the marks of switches and ice are in view, apart from each other and over no other car`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await open(page, portId, level)).toEqual([])
    const data = levelOf(portId, level)
    await expect(page.locator('.board .switch-mark')).toHaveCount(Object.keys(data.switches ?? {}).length)
    await expect(page.locator('.board .car-ice')).toHaveCount(Object.keys(data.ice ?? {}).length)
    const scene = await readScene(page)
    expect(scene.arrows.filter((arrow) => arrow.overCar), 'over a car').toEqual([])
    expect(await switchDiscProblems(page)).toEqual([])
    const marks = [...(await boxOf(page, '.board .switch-mark')), ...(await boxOf(page, '.board .ice-number')), ...(await boxOf(page, '.board .gate-berth'))]
    for (const [index, mark] of marks.entries()) {
      expect(mark.right - mark.left, `mark ${index} large enough to read`).toBeGreaterThanOrEqual(14)
      expect(mark.left >= 0 && mark.right <= 390 && mark.top >= 0 && mark.bottom <= 844, `mark ${index} in the window`).toBe(true)
      for (const other of marks.slice(index + 1)) expect(overlaps(mark, other), `mark ${index} apart from the others`).toBe(false)
    }
    await expect(gameScreen(page)).toHaveAttribute('data-phase', 'playing')
  })
}

/** Every level with two switches or more, at its start (where reviewers found discs overlapping). */
const switchLevels = campaign.flatMap((portId) =>
  readdirSync(`src/content/ports/${portId}/levels`)
    .map((file) => Number.parseInt(file, 10))
    .filter((level) => Object.keys(levelOf(portId, level).switches ?? {}).length >= 2)
    .map((level) => ({ portId, level })),
)

test('390 × 844: at the start of every level with two switches or more, each disc lies on its own car and over nothing else', async ({ context }) => {
  test.setTimeout(300_000)
  const problems: string[] = []
  for (const { portId, level } of switchLevels) {
    const page = await context.newPage()
    await page.setViewportSize({ width: 390, height: 844 })
    expect(await open(page, portId, level)).toEqual([])
    problems.push(...(await switchDiscProblems(page)).map((problem) => `${portId}/${level} ${problem}`))
    await page.close()
  }
  expect(problems).toEqual([])
})
