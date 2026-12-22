// Background service worker. Chrome runs only one thing on a toolbar icon
// click, so the icon opens the settings side panel instead of a popup.
chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
})
// The empty export makes this file a module, so tests can import it. Vite drops
// it from the built file, which Chrome loads as a classic script.
export {}
