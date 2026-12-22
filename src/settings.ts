// Default settings for the extension. The options page and the content script
// both read chrome.storage.sync with these defaults, so an unset key behaves
// the same everywhere.
export const defaultSettings = {
  bannerText: "Hello from the extension!",
  showBanner: true,
}
