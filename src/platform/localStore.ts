import type { KeyValueStore } from './types.ts'

type WebStorage = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Key-value store on `localStorage`. Even reading `localStorage` throws where storage is blocked (`SecurityError` in a
 * portal iframe), so it is reached only inside `read` and `write`: the game starts and those errors reach the caller.
 */
export function createLocalStore(storage: () => WebStorage = () => localStorage): KeyValueStore {
  return {
    read: (key) => storage().getItem(key),
    write: (key, value) => storage().setItem(key, value),
  }
}
