import { describe, expect, it, beforeEach, vi } from "vitest"
import { defaultSettings } from "../src/settings"
import { triggerOnChanged } from "./setup"

const flush = () => new Promise((r) => setTimeout(r, 0))

async function loadContentScript() {
  vi.resetModules()
  const module = await import("../src/content-script")
  await flush()
  return module
}

const banner = () => document.getElementById("extension-banner")
const bannerText = () => banner()?.querySelector("span")?.textContent

describe("content script", () => {
  beforeEach(() => {
    // A fresh body detaches the observer started by an earlier test.
    const body = document.createElement("body")
    document.documentElement.replaceChild(body, document.body)
  })

  it("shows the default banner text when storage is empty", async () => {
    await loadContentScript()
    expect(banner()).toBeInstanceOf(HTMLElement)
    expect(bannerText()).toBe(defaultSettings.bannerText)
  })

  it("reads the stored settings before injecting", async () => {
    await chrome.storage.sync.set({ bannerText: "Stored text", showBanner: true })
    await loadContentScript()
    expect(bannerText()).toBe("Stored text")
  })

  it("does not inject when showBanner is false in storage", async () => {
    await chrome.storage.sync.set({ showBanner: false })
    await loadContentScript()
    expect(banner()).toBeNull()
  })

  it("updates the banner text live without recreating the banner", async () => {
    await loadContentScript()
    const before = banner()
    await chrome.storage.sync.set({ bannerText: "New text" })
    expect(banner()).toBe(before)
    expect(bannerText()).toBe("New text")
  })

  it("hides the banner when showBanner turns off and shows it again when it turns on", async () => {
    await loadContentScript()
    await chrome.storage.sync.set({ showBanner: false })
    expect(banner()).toBeNull()
    await chrome.storage.sync.set({ showBanner: true })
    expect(bannerText()).toBe(defaultSettings.bannerText)
  })

  it("ignores changes from other storage areas", async () => {
    await loadContentScript()
    triggerOnChanged({ bannerText: { newValue: "From local" } }, "local")
    expect(bannerText()).toBe(defaultSettings.bannerText)
  })

  it("does not duplicate the banner when updated twice", async () => {
    const { updateBanner } = await loadContentScript()
    updateBanner()
    expect(document.querySelectorAll("#extension-banner")).toHaveLength(1)
  })

  it("removes the banner when the dismiss button is clicked", async () => {
    await loadContentScript()
    document.querySelector<HTMLButtonElement>("#extension-banner button")!.click()
    expect(banner()).toBeNull()
  })

  it("does nothing when document.body is missing", async () => {
    const { updateBanner } = await loadContentScript()
    document.body.innerHTML = ""
    Object.defineProperty(document, "body", { value: null, configurable: true })
    try {
      expect(() => updateBanner()).not.toThrow()
    } finally {
      delete (document as unknown as { body?: HTMLElement }).body
    }
    expect(banner()).toBeNull()
  })

  it("puts the banner back when the page swaps its content", async () => {
    await loadContentScript()
    document.body.innerHTML = "<p>new page content</p>"
    await flush()
    expect(banner()).toBeInstanceOf(HTMLElement)
  })

  it("keeps the banner away after dismiss, even when the page swaps its content", async () => {
    await loadContentScript()
    document.querySelector<HTMLButtonElement>("#extension-banner button")!.click()
    document.body.innerHTML = "<p>new page content</p>"
    await flush()
    expect(banner()).toBeNull()
  })
})
