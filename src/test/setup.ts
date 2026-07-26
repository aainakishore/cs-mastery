/**
 * Global test setup — runs before every test file.
 *
 * Node 22+ (and 26) expose an experimental `localStorage` global that is
 * undefined unless `--localstorage-file` is supplied. That shadows jsdom's
 * own implementation, so any test that calls `localStorage.clear()` blows up.
 *
 * Fix: install a plain in-memory Storage polyfill on `globalThis` so all
 * test files see a real localStorage regardless of Node version.
 */

class InMemoryStorage implements Storage {
  private _store: Map<string, string> = new Map()

  get length() {
    return this._store.size
  }

  key(index: number): string | null {
    return [...this._store.keys()][index] ?? null
  }

  getItem(key: string): string | null {
    return this._store.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this._store.set(key, String(value))
  }

  removeItem(key: string): void {
    this._store.delete(key)
  }

  clear(): void {
    this._store.clear()
  }
}

// Only install when the native implementation is missing / broken.
if (typeof localStorage === 'undefined' || localStorage === null) {
  Object.defineProperty(globalThis, 'localStorage', {
    value: new InMemoryStorage(),
    writable: true,
    configurable: true,
  })
}

// sessionStorage follows the same pattern.
if (typeof sessionStorage === 'undefined' || sessionStorage === null) {
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: new InMemoryStorage(),
    writable: true,
    configurable: true,
  })
}

