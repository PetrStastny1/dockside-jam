import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ScreenFeedback } from '../../ui/game/screen.ts'
import { createCuePlanner, MAX_BOAT_TONES_PER_MOVE } from './cues.ts'
import { MUSIC_VOLUME, SFX_VOLUME, isMuted, volumes } from './levels.ts'

const exit: ScreenFeedback = { type: 'exit', carId: 1, from: [0, 0], dir: 'N', path: [], edge: [0, -1], slot: 0 }
const depart: ScreenFeedback = { type: 'depart', departures: [{ berth: 0, ferry: 0 }], pair: null }

test('a move plays at most 2 boat tones and buzzes once', () => {
  const planner = createCuePlanner()
  planner.game(exit)
  const cues = [depart, depart, depart, depart].map((event) => planner.game(event))
  assert.equal(cues.filter((cue) => cue.sound === 'boatTone').length, MAX_BOAT_TONES_PER_MOVE)
  assert.deepEqual(cues.map((cue) => cue.vibrate), [18, null, null, null])
})

test('the next move gets its own tones and buzz', () => {
  const planner = createCuePlanner()
  for (let move = 0; move < 2; move += 1) {
    planner.game(exit)
    assert.equal(planner.game(depart).sound, 'boatTone')
    assert.equal(planner.game(depart).sound, 'boatTone')
    assert.equal(planner.game(depart).sound, null)
  }
})

test('result and meta cues follow BRIEF §8', () => {
  const planner = createCuePlanner()
  assert.deepEqual(planner.game({ type: 'win' }), { sound: 'victory', vibrate: 30 })
  assert.deepEqual(planner.game({ type: 'lose', reason: 'queueFull' }), { sound: 'defeat', vibrate: 22 })
  assert.deepEqual(planner.game({ type: 'rejected', rejection: { kind: 'notOnGrid' } }), { sound: 'knock', vibrate: null })
  assert.deepEqual(planner.meta('chestOpen'), { sound: 'coins', vibrate: 20 })
  assert.deepEqual(planner.meta('stamp'), { sound: 'stamp', vibrate: 25 })
  assert.deepEqual(planner.meta('portChange'), { sound: 'victory', vibrate: 30 })
  assert.deepEqual(planner.game({ type: 'gate', gate: 0, cell: [0, 0], open: true }), { sound: null, vibrate: null })
})

test('volumes: toggles are separate, any mute reason silences both', () => {
  const free = { portal: false, ad: false, hidden: false }
  assert.deepEqual(volumes({ sound: true, music: true, vibration: true }, free), { sfx: SFX_VOLUME, music: MUSIC_VOLUME })
  assert.deepEqual(volumes({ sound: false, music: true, vibration: true }, free), { sfx: 0, music: MUSIC_VOLUME })
  assert.deepEqual(volumes({ sound: true, music: false, vibration: true }, free), { sfx: SFX_VOLUME, music: 0 })
  for (const reason of ['portal', 'ad', 'hidden'] as const) {
    const reasons = { ...free, [reason]: true }
    assert.equal(isMuted(reasons), true)
    assert.deepEqual(volumes({ sound: true, music: true, vibration: true }, reasons), { sfx: 0, music: 0 })
  }
  assert.equal(SFX_VOLUME, 0.5)
  assert.equal(MUSIC_VOLUME, 0.28)
})
