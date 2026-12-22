import { readFileSync } from "fs"
import { dirname, resolve } from "path"
import { fileURLToPath } from "url"
import { describe, expect, it } from "vitest"

const rootDir = dirname(fileURLToPath(import.meta.url))

describe("manifest", () => {
  const manifest = JSON.parse(readFileSync(resolve(rootDir, "../src/manifest.json"), "utf8"))

  it("is a valid Manifest V3", () => {
    expect(manifest.manifest_version).toBe(3)
    expect(manifest.background.service_worker).toBe("service-worker.js")
  })

  // Chrome opens one thing on an icon click. The side panel wins only when no
  // default_popup is set, so this guards the settings reachable from the icon.
  it("opens the settings side panel from the toolbar icon", () => {
    expect(manifest.side_panel.default_path).toBe("options.html")
    expect(manifest.permissions).toContain("sidePanel")
    expect(manifest.minimum_chrome_version).toBe("114")
    expect(manifest.action.default_popup).toBeUndefined()
  })

  // The store listing copies these two values and rejects longer ones.
  it("keeps the name and description inside the Web Store limits", () => {
    expect(manifest.name.length).toBeLessThanOrEqual(75)
    expect(manifest.description.length).toBeLessThanOrEqual(132)
  })
})
