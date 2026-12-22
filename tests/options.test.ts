import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { describe, expect, it, vi } from "vitest"
import { initOptions } from "../src/options"
import { defaultSettings } from "../src/settings"

const rootDir = dirname(fileURLToPath(import.meta.url))
const optionsHtml = readFileSync(resolve(rootDir, "../options.html"), "utf8")
// Extract only the body markup and strip <script> tags so happy-dom doesn't try to execute them.
const bodyContent = optionsHtml.match(/<body[^>]*>([\s\S]*)<\/body>/)![1].replace(/<script[^>]*><\/script>/g, "")

// Let the storage promises and their .then/.catch callbacks run.
const flush = () => new Promise((r) => setTimeout(r, 0))

async function setUpPage(): Promise<void> {
  document.body.innerHTML = bodyContent
  initOptions()
  await flush()
}

const bannerTextInput = () => document.querySelector<HTMLInputElement>("#banner-text")!
const showBannerInput = () => document.querySelector<HTMLInputElement>("#show-banner")!
const status = () => document.querySelector<HTMLSpanElement>("#status")!

describe("options page", () => {
  it("shows the defaults when storage is empty", async () => {
    await setUpPage()
    expect(bannerTextInput().value).toBe(defaultSettings.bannerText)
    expect(showBannerInput().checked).toBe(defaultSettings.showBanner)
  })

  it("shows the stored values", async () => {
    await chrome.storage.sync.set({ bannerText: "Stored text", showBanner: false })
    await setUpPage()
    expect(bannerTextInput().value).toBe("Stored text")
    expect(showBannerInput().checked).toBe(false)
  })

  it("saves the field values to chrome.storage.sync and shows Saved", async () => {
    await setUpPage()
    bannerTextInput().value = "My text"
    showBannerInput().checked = false
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await flush()
    expect(await chrome.storage.sync.get(null)).toEqual({ bannerText: "My text", showBanner: false })
    expect(status().textContent).toBe("Saved")
  })

  it("shows Save failed in red when the storage write fails, green again on retry", async () => {
    await setUpPage()
    const save = document.querySelector<HTMLButtonElement>("#save")!
    vi.spyOn(chrome.storage.sync, "set").mockRejectedValueOnce(new Error("quota exceeded"))
    save.click()
    await flush()
    expect(status().textContent).toBe("Save failed")
    expect(status().classList.contains("error")).toBe(true)
    save.click()
    await flush()
    expect(status().textContent).toBe("Saved")
    expect(status().classList.contains("error")).toBe(false)
  })

  it("clears the status when a value changes again", async () => {
    await setUpPage()
    document.querySelector<HTMLButtonElement>("#save")!.click()
    await flush()
    expect(status().textContent).toBe("Saved")
    bannerTextInput().value = "Edited"
    bannerTextInput().dispatchEvent(new Event("input"))
    expect(status().textContent).toBe("")
  })

  it("closes the window with the Close button", async () => {
    await setUpPage()
    const close = vi.spyOn(window, "close").mockImplementation(() => {})
    document.querySelector<HTMLButtonElement>("#close")!.click()
    expect(close).toHaveBeenCalled()
    close.mockRestore()
  })
})
