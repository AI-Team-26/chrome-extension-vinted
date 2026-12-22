import { describe, expect, it, vi } from "vitest"
import { triggerOnChanged, triggerOnInstalled } from "./setup"

describe("fake chrome.storage.sync", () => {
  it("starts each test with an empty store", async () => {
    expect(await chrome.storage.sync.get()).toEqual({})
  })

  it("set then get round-trips values", async () => {
    await chrome.storage.sync.set({ text: "hello", showBanner: true })
    expect(await chrome.storage.sync.get(["text", "showBanner"])).toEqual({ text: "hello", showBanner: true })
    expect(await chrome.storage.sync.get("text")).toEqual({ text: "hello" })
  })

  it("store is empty again after a test that wrote keys", async () => {
    expect(await chrome.storage.sync.get()).toEqual({})
  })

  it("get with no keys returns everything stored", async () => {
    await chrome.storage.sync.set({ roundTripKey: 1 })
    expect(await chrome.storage.sync.get()).toEqual({ roundTripKey: 1 })
  })

  it("get with defaults fills in missing keys only", async () => {
    await chrome.storage.sync.set({ present: "stored" })
    expect(await chrome.storage.sync.get({ present: "default", absent: "default" })).toEqual({
      present: "stored",
      absent: "default",
    })
  })

  it("get skips missing keys, including prototype property names", async () => {
    expect(await chrome.storage.sync.get("no-such-key")).toEqual({})
    expect(await chrome.storage.sync.get(["constructor", "toString"])).toEqual({})
  })

  it("clones values like Chrome serializes them", async () => {
    const original = { greeting: "a" }
    await chrome.storage.sync.set({ settings: original })
    original.greeting = "mutated"
    const fetched = (await chrome.storage.sync.get("settings")).settings as { greeting: string }
    expect(fetched.greeting).toBe("a")
    fetched.greeting = "mutated again"
    expect(((await chrome.storage.sync.get("settings")).settings as { greeting: string }).greeting).toBe("a")
  })

  it("onChanged fires with old and new values", async () => {
    await chrome.storage.sync.set({ watched: "before" })
    const listener = vi.fn()
    chrome.storage.onChanged.addListener(listener)
    try {
      await chrome.storage.sync.set({ watched: "after" })
      expect(listener).toHaveBeenCalledWith({ watched: { oldValue: "before", newValue: "after" } }, "sync")
    } finally {
      chrome.storage.onChanged.removeListener(listener)
    }
    await chrome.storage.sync.set({ watched: "again" })
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it("onChanged stays quiet when the value does not change", async () => {
    await chrome.storage.sync.set({ stable: { a: 1 } })
    const listener = vi.fn()
    chrome.storage.onChanged.addListener(listener)
    try {
      await chrome.storage.sync.set({ stable: { a: 1 } })
      expect(listener).not.toHaveBeenCalled()
    } finally {
      chrome.storage.onChanged.removeListener(listener)
    }
  })
})

const leakedListener = vi.fn()

describe("fake chrome events", () => {
  it("registers a listener and leaves it behind on purpose", async () => {
    chrome.storage.onChanged.addListener(leakedListener)
    await chrome.storage.sync.set({ trigger: 1 })
    expect(leakedListener).toHaveBeenCalledTimes(1)
  })

  it("listeners do not survive into the next test", async () => {
    expect(chrome.storage.onChanged.hasListener(leakedListener)).toBe(false)
    leakedListener.mockClear()
    await chrome.storage.sync.set({ trigger: 2 })
    expect(leakedListener).not.toHaveBeenCalled()
  })

  it("triggerOnChanged delivers changes to listeners", () => {
    const listener = vi.fn()
    chrome.storage.onChanged.addListener(listener)
    triggerOnChanged({ key: { newValue: "x" } }, "sync")
    expect(listener).toHaveBeenCalledWith({ key: { newValue: "x" } }, "sync")
  })

  it("registers onInstalled listeners and lets tests trigger them", () => {
    const listener = vi.fn()
    chrome.runtime.onInstalled.addListener(listener)
    expect(chrome.runtime.onInstalled.hasListener(listener)).toBe(true)
    triggerOnInstalled({ reason: "update", previousVersion: "1.0" })
    expect(listener).toHaveBeenCalledWith({ reason: "update", previousVersion: "1.0" })
    chrome.runtime.onInstalled.removeListener(listener)
    expect(chrome.runtime.onInstalled.hasListener(listener)).toBe(false)
  })
})
