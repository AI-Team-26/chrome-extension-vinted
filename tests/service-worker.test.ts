import { describe, expect, it, vi } from "vitest"
import { getPanelBehavior, triggerOnInstalled } from "./setup"

const flush = () => new Promise((r) => setTimeout(r, 0))

// The service worker registers its listeners on load, so import it after the
// setup reset and start each test with a fresh module.
async function loadServiceWorker(): Promise<void> {
  vi.resetModules()
  await import("../src/service-worker")
}

describe("service worker", () => {
  it("makes the toolbar icon open the side panel", async () => {
    await loadServiceWorker()
    triggerOnInstalled({ reason: "install" })
    await flush()
    expect(getPanelBehavior()).toEqual({ openPanelOnActionClick: true })
  })

  it("sets nothing until Chrome reports an install or update", async () => {
    await loadServiceWorker()
    expect(getPanelBehavior()).toBeNull()
  })
})
