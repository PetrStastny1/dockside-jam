import type { KeyValueStore } from './types.ts'

/** Key-value store on `localStorage`. Errors (blocked storage, full quota) reach the caller unchanged. */
export function createLocalStore(storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage): KeyValueStore {
  return {
    read: (key) => storage.getItem(key),
    write: (key, value) => storage.setItem(key, value),
  }
}
