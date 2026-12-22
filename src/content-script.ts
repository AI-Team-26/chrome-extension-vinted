// Show a banner with the text from the settings. Reads the saved settings
// before injecting anything, then follows chrome.storage.onChanged so edits
// on the options page apply without a page reload.
import { defaultSettings } from "./settings"

let settings = { ...defaultSettings }
let dismissed = false

// Create, update, or remove the banner so it always matches the settings.
export function updateBanner(): void {
  const existing = document.getElementById("extension-banner")
  if (dismissed || !settings.showBanner) {
    existing?.remove()
    return
  }
  if (!document.body) return
  const banner = existing ?? createBanner()
  const text = banner.querySelector("span")!
  // Assign only on a real change: writing the same text still replaces the
  // text node, which would keep the MutationObserver firing forever.
  if (text.textContent !== settings.bannerText) text.textContent = settings.bannerText
}

function createBanner(): HTMLElement {
  const banner = document.createElement("div")
  banner.id = "extension-banner"
  Object.assign(banner.style, {
    position: "fixed",
    top: "0",
    left: "0",
    right: "0",
    pointerEvents: "none",
    zIndex: "2147483647",
    padding: "8px 16px",
    backgroundColor: "#fbca04",
    color: "#000",
    fontFamily: "system-ui, sans-serif",
    fontSize: "14px",
    textAlign: "center",
  })
  banner.appendChild(document.createElement("span"))

  const dismiss = document.createElement("button")
  dismiss.type = "button"
  dismiss.textContent = "✕"
  dismiss.setAttribute("aria-label", "Dismiss extension banner")
  Object.assign(dismiss.style, {
    position: "absolute",
    right: "8px",
    top: "50%",
    transform: "translateY(-50%)",
    pointerEvents: "auto",
    cursor: "pointer",
    border: "none",
    background: "transparent",
    fontSize: "14px",
  })
  dismiss.addEventListener("click", () => {
    dismissed = true
    banner.remove()
  })
  banner.appendChild(dismiss)

  document.body.appendChild(banner)
  return banner
}

chrome.storage.sync.get(defaultSettings).then((stored) => {
  settings = stored as typeof defaultSettings
  updateBanner()

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "sync") return
    if (changes.bannerText) settings.bannerText = changes.bannerText.newValue as string
    if (changes.showBanner) settings.showBanner = changes.showBanner.newValue as boolean
    updateBanner()
  })

  // Pages that swap content without a reload drop the banner, so put it back.
  new MutationObserver(() => updateBanner()).observe(document.body, { childList: true, subtree: true })
})
