/** Read JSON from local storage. Unavailable or invalid entries use the fallback. */
export function readStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback
    const stored = window.localStorage.getItem(key)
    return stored === null ? fallback : (JSON.parse(stored) as T)
  } catch {
    return fallback
  }
}

/** Persist JSON when local storage is available. Returns whether it succeeded. */
export function writeStorage<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined') return false
    const serialized = JSON.stringify(value)
    if (serialized === undefined) return false
    window.localStorage.setItem(key, serialized)
    return true
  } catch {
    return false
  }
}
