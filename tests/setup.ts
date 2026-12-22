// Fake for chrome in tests. Only chrome.storage.sync (in memory),
// chrome.runtime.onInstalled and chrome.sidePanel.setPanelBehavior exist; add the
// next Chrome API here. Stored values are cloned on the way in and out, like
// Chrome serializes them, and onChanged fires only when a value really changes.
// The store and the listeners are reset before each test, so a module that
// registers a listener must be imported inside the test, after the reset. Use the
// exported trigger helpers to simulate events.
import { beforeEach } from "vitest"

type AnyListener = (...args: never[]) => void

function fakeEvent<T extends AnyListener>() {
  const listeners = new Set<T>()
  return {
    event: {
      addListener: (listener: T) => {
        listeners.add(listener)
      },
      removeListener: (listener: T) => {
        listeners.delete(listener)
      },
      hasListener: (listener: T) => listeners.has(listener),
    },
    trigger: (...args: Parameters<T>) => {
      for (const listener of listeners) listener(...args)
    },
    reset: () => listeners.clear(),
  }
}

type Change = chrome.storage.StorageChange
const onChanged = fakeEvent<(changes: Record<string, Change>, areaName: chrome.storage.AreaName) => void>()
const onInstalled = fakeEvent<(details: chrome.runtime.InstalledDetails) => void>()

export function triggerOnChanged(changes: Record<string, Change>, areaName: chrome.storage.AreaName) {
  onChanged.trigger(structuredClone(changes), areaName)
}

export function triggerOnInstalled(details: chrome.runtime.InstalledDetails) {
  onInstalled.trigger(details)
}

let panelBehavior: chrome.sidePanel.PanelBehavior | null = null

// The behavior the extension asked for, or null when it never asked.
export function getPanelBehavior() {
  return panelBehavior
}

// chrome.sidePanel.setPanelBehavior only stores the value here; Chrome does the
// real work on its side, so a test checks what was asked for, not the panel.
async function setPanelBehavior(behavior: chrome.sidePanel.PanelBehavior): Promise<void> {
  panelBehavior = structuredClone(behavior)
}

let store: Record<string, unknown> = {}

beforeEach(() => {
  store = {}
  onChanged.reset()
  onInstalled.reset()
  panelBehavior = null
})

const sync = {
  async get(keys?: string | string[] | Record<string, unknown> | null): Promise<Record<string, unknown>> {
    if (keys === null || keys === undefined) return structuredClone(store)
    if (typeof keys === "string") keys = [keys]
    const result: Record<string, unknown> = {}
    if (Array.isArray(keys)) {
      for (const key of keys) if (Object.hasOwn(store, key)) result[key] = store[key]
    } else {
      for (const [key, defaultValue] of Object.entries(keys)) {
        result[key] = Object.hasOwn(store, key) ? store[key] : defaultValue
      }
    }
    return structuredClone(result)
  },
  async set(items: Record<string, unknown>): Promise<void> {
    const changes: Record<string, Change> = {}
    for (const [key, value] of Object.entries(items)) {
      // JSON.stringify comparison: objects with the same keys in a different
      // order count as changed here, while real Chrome stays quiet.
      if (Object.hasOwn(store, key) && JSON.stringify(store[key]) === JSON.stringify(value)) continue
      const change: Change = { newValue: value }
      if (Object.hasOwn(store, key)) change.oldValue = store[key]
      changes[key] = change
      store[key] = structuredClone(value)
    }
    if (Object.keys(changes).length > 0) triggerOnChanged(changes, "sync")
  },
}

globalThis.chrome = {
  storage: { sync, onChanged: onChanged.event },
  runtime: { onInstalled: onInstalled.event },
  sidePanel: { setPanelBehavior },
} as unknown as typeof chrome
