// Options page: edit the banner text and choose whether the banner shows.
// Saving writes chrome.storage.sync.
import { defaultSettings } from "./settings"

export function initOptions(): void {
  const bannerText = document.querySelector<HTMLInputElement>("#banner-text")!
  const showBanner = document.querySelector<HTMLInputElement>("#show-banner")!
  const saveButton = document.querySelector<HTMLButtonElement>("#save")!
  const closeButton = document.querySelector<HTMLButtonElement>("#close")!
  const status = document.querySelector<HTMLSpanElement>("#status")!

  chrome.storage.sync.get(defaultSettings).then((stored) => {
    bannerText.value = stored.bannerText as string
    showBanner.checked = stored.showBanner as boolean
  })

  // The values changed, so any earlier save result no longer applies.
  const clearStatus = (): void => {
    status.textContent = ""
  }
  bannerText.addEventListener("input", clearStatus)
  showBanner.addEventListener("change", clearStatus)

  saveButton.addEventListener("click", () => {
    chrome.storage.sync
      .set({ bannerText: bannerText.value, showBanner: showBanner.checked })
      .then(() => {
        status.textContent = "Saved"
        status.classList.remove("error")
      })
      .catch(() => {
        status.textContent = "Save failed"
        status.classList.add("error")
      })
  })

  closeButton.addEventListener("click", () => window.close())
}
