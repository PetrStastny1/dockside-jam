// Player-facing text outside the content files. Each package adds keys only to its own namespace:
// common and content (WP01), game (logic and game screen), shell (screens), platform (ads and portal states).

import type { Language, LocalizedText } from '../content/types.ts'
import cs from './cs.json' with { type: 'json' }
import en from './en.json' with { type: 'json' }

/** Plural forms of one text, picked by the `count` parameter with the language's plural rules. */
export type PluralMessage = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }
export type Message = string | PluralMessage

type Messages = typeof en
type Paths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends Message ? `${Prefix}${K}` : Paths<T[K], `${Prefix}${K}.`>
}[keyof T & string]

/** Dotted path of a text in en.json, e.g. `common.gameTitle`. */
export type MessageKey = Paths<Messages>
export type MessageParams = Record<string, string | number>
export type Translate = (key: MessageKey, params?: MessageParams) => string

const catalogs: Record<Language, Messages> = { en, cs }

/** Czech when the browser language starts with `cs`, English otherwise. A choice made in the settings wins. */
export function chooseLanguage(chosen: Language | null, browserLanguage: string | undefined): Language {
  if (chosen) return chosen
  return browserLanguage?.toLowerCase().startsWith('cs') ? 'cs' : 'en'
}

/** Fills `{name}` placeholders; a plural message picks its form by `params.count`. */
export function formatMessage(message: Message, language: Language, params: MessageParams = {}): string {
  let text: string
  if (typeof message === 'string') text = message
  else {
    const count = params.count
    if (typeof count !== 'number') throw new TypeError('A plural message needs a numeric count')
    text = message[new Intl.PluralRules(language).select(count)] ?? message.other
  }
  return text.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in params ? String(params[name]) : placeholder))
}

export function createTranslator(language: Language): Translate {
  const messages = catalogs[language]
  return (key, params) => {
    const message = key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown>)[part], messages)
    return formatMessage(message as Message, language, params)
  }
}

export const localize = (text: LocalizedText, language: Language): string => text[language]
