import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, test } from 'node:test'
import { COLOR_IDS } from '../content/types.ts'
import { chooseLanguage, createTranslator, formatMessage, localize } from './index.ts'

const catalog = (language: string): Record<string, unknown> =>
  JSON.parse(readFileSync(new URL(`./${language}.json`, import.meta.url), 'utf8'))

/** Every leaf path with the kind of value at it; a plural message counts as a leaf. */
function leaves(node: unknown, prefix = ''): string[] {
  if (typeof node === 'string') return [`${prefix} (text)`]
  const entries = Object.entries(node as Record<string, unknown>)
  if ('other' in (node as object)) return [`${prefix} (plural)`]
  return entries.flatMap(([key, value]) => leaves(value, prefix ? `${prefix}.${key}` : key))
}

describe('text catalogs', () => {
  test('en.json and cs.json have the same keys', () => {
    assert.deepEqual(leaves(catalog('cs')).sort(), leaves(catalog('en')).sort())
  })

  test('both catalogs have exactly the five namespaces', () => {
    for (const language of ['en', 'cs']) {
      assert.deepEqual(Object.keys(catalog(language)), ['common', 'content', 'game', 'shell', 'platform'])
    }
  })

  test('no text is empty', () => {
    for (const language of ['en', 'cs']) {
      const texts = JSON.stringify(catalog(language)).match(/"[^"]*":""/g)
      assert.equal(texts, null, `${language}: ${texts}`)
    }
  })

  test('every car colour has a name', () => {
    const en = createTranslator('en')
    const cs = createTranslator('cs')
    for (const color of COLOR_IDS) {
      assert.ok(en(`content.colors.${color}`))
      assert.ok(cs(`content.colors.${color}`))
    }
    assert.equal(cs('content.colors.K'), 'Antracitová')
  })
})

describe('chooseLanguage', () => {
  test('Czech for browser languages starting with cs, English otherwise', () => {
    assert.equal(chooseLanguage(null, 'cs'), 'cs')
    assert.equal(chooseLanguage(null, 'cs-CZ'), 'cs')
    assert.equal(chooseLanguage(null, 'CS'), 'cs')
    assert.equal(chooseLanguage(null, 'sk-SK'), 'en')
    assert.equal(chooseLanguage(null, 'en-GB'), 'en')
    assert.equal(chooseLanguage(null, undefined), 'en')
  })

  test('a choice made in the settings wins over the browser', () => {
    assert.equal(chooseLanguage('en', 'cs-CZ'), 'en')
    assert.equal(chooseLanguage('cs', 'de-DE'), 'cs')
  })
})

describe('translating', () => {
  test('the game title is Dockside Jam in both languages', () => {
    assert.equal(createTranslator('en')('common.gameTitle'), 'Dockside Jam')
    assert.equal(createTranslator('cs')('common.gameTitle'), 'Dockside Jam')
  })

  test('placeholders are filled, unknown ones stay visible', () => {
    assert.equal(formatMessage('Level {level} of {total}', 'en', { level: 5, total: 300 }), 'Level 5 of 300')
    assert.equal(formatMessage('Hello {name}', 'en'), 'Hello {name}')
  })

  test('plural messages pick the form of the language', () => {
    const places = { one: '{count} volné místo', few: '{count} volná místa', other: '{count} volných míst' }
    assert.deepEqual([1, 2, 4, 5, 0].map((count) => formatMessage(places, 'cs', { count })), [
      '1 volné místo',
      '2 volná místa',
      '4 volná místa',
      '5 volných míst',
      '0 volných míst',
    ])
    assert.equal(formatMessage({ one: '{count} star', other: '{count} stars' }, 'en', { count: 1 }), '1 star')
    assert.throws(() => formatMessage(places, 'cs'), TypeError)
  })

  test('localize picks the language of content text', () => {
    assert.equal(localize({ en: 'Venice', cs: 'Benátky' }, 'cs'), 'Benátky')
  })
})
