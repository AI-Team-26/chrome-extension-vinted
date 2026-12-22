# Chrome Extension Template

A minimal template for building Chrome extensions (Manifest V3).
Start from this repository, replace the placeholder content, and ship your own extension.

[![Release](https://github.com/AI-Team-26/template.chrome-extension/actions/workflows/main.yml/badge.svg)](https://github.com/AI-Team-26/template.chrome-extension/actions/workflows/main.yml)

## Features (to be replaced with clone changes)

- Manifest V3 service worker architecture
- Settings side panel (also the options page) that opens from the toolbar icon
- Settings saved in `chrome.storage.sync`, defaults in `src/settings.ts`
- Content script banner that follows the settings live, no page reload needed
- Test suite

---

## Use this template

See [use-the-template.md](docs/template/use-the-template.md) for the steps and the checklist of every spot to edit when starting your own extension from this template.

The extension provides:

- A **settings side panel**: clicking the extension icon opens `options.html` in the side panel. Chrome 114 or newer is required (`minimum_chrome_version` in the manifest). The same page also opens in a tab from `chrome://extensions` → **Extension options**.
- A **background service worker** (Manifest V3) that makes the icon open the side panel.
- A **content script** that injects a dismissible yellow banner at the top of matching pages. The banner text and visibility come from the settings saved on the options page (`chrome.storage.sync`), with defaults in `src/settings.ts`.

Chrome runs only one thing on an icon click, so there is no popup: `action` has no `default_popup` and `src/service-worker.ts` calls `chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` on install and update. The setting persists, so the service worker does not need to run on every browser start. If you add a popup back, the popup wins the click and you should drop the side panel code.

No user data is collected or sent externally.

### Content script match pattern

The content script is registered in `src/manifest.json` under `content_scripts.matches` with `<all_urls>`, so the banner appears on every http/https page. Note: pages opened via `file://` are only matched if you enable **Allow access to file URLs** for the extension. To restrict where it runs, replace the pattern with specific ones, e.g.:

```json
"matches": ["https://example.com/*", "*://*.github.com/*"]
```

See the [match patterns reference](https://developer.chrome.com/docs/extensions/develop/concepts/match-patterns) for all supported forms.

A content script runs once per page load. It reads the saved settings before injecting the banner, then follows `chrome.storage.onChanged`: saving on the options page updates the banner text or hides/shows it without a page reload. Sites that swap content without a reload remove the banner, so the script watches the page with a `MutationObserver` and puts it back. A dismissed banner stays hidden until the next page load.

Two gotchas when you extend the content script:

- SPA navigation into a matching URL does not inject the script again — it only injects on a real page load. Match the whole site and check `location.pathname` inside the script if you need per-page behaviour.
- If the script clicks or changes things, flag processed elements (e.g. a `data-` attribute) so observer re-runs never act twice.

## Development

```bash
pnpm install          # Install dependencies
pnpm build:local      # Build to dist/ (loadable unpacked in Chrome)
pnpm build            # Build for release (version stamped by CI)
pnpm build:scripts    # Rebuild only the two extension scripts; needs the dist/ from a pages build
pnpm graphics         # Regenerate the PNGs from the SVG sources in graphics/ (on demand, optional)
pnpm test             # Run the test suite
pnpm lint             # Lint with ESLint
pnpm format           # Format with Prettier
```

**Project layout:**

| Path                           | Description                                                    |
| ------------------------------ | -------------------------------------------------------------- |
| `src/manifest.json`            | Manifest V3 config                                             |
| `options.html`                 | Settings page, also the side panel page                        |
| `src/options.ts`               | Settings logic (reads and writes `chrome.storage.sync`)        |
| `src/settings.ts`              | Default settings                                               |
| `src/service-worker.ts`        | Background service worker (opens the side panel on icon click) |
| `src/content-script.ts`        | Content script (page banner)                                   |
| `tests/smoke.test.ts`          | Smoke tests (manifest)                                         |
| `tests/options.test.ts`        | Settings page tests                                            |
| `tests/service-worker.test.ts` | Service worker tests                                           |
| `tests/content-script.test.ts` | Content script tests                                           |
| `tests/setup.ts`               | Fake `chrome` APIs for tests                                   |
| `vite.config.ts`               | Vite config for HTML pages (empties `dist/`)                   |
| `vite.content.config.ts`       | Vite config: service worker + content script as single files   |

**What builds what:** `vite.config.ts` builds the HTML pages and empties `dist/`. `scripts/build-scripts.mjs` then runs `vite.content.config.ts` once per extension script, each as a single self-contained file with a fixed name. `scripts/prepare-dist.mjs` stamps the version into `dist/manifest.json` and copies `images/`. Pages use a tiny entry file (`src/options-main.ts`) that calls exported logic (`src/options.ts`), so tests can import the logic without running the page. The content script auto-runs on import, so its tests call `vi.resetModules()` to get a fresh run.

Build artifacts land in `dist/`, which you can load as an unpacked extension via `chrome://extensions`.

`build:local` writes a version into `dist/manifest.json` and copies `images/`. Every part of the version is a plain integer, as Chrome requires.

- Local builds pass `--local` and get `YY.M.D.HHMM` (for example `26.11.28.930`), so the version changes on every build and `chrome://extensions` shows you that a reload picked up your changes.
- The release runs the same script without the flag and gets `YY.M.D` only, so a second release on the same day refreshes that tag instead of creating a new one.

`pnpm build` alone leaves the `__VERSION__` placeholder in place, which Chrome rejects, so use `build:local` when you test by hand.


## Publish on the Chrome Web Store

See [docs/publish-chrome-web-store.md](docs/publish-chrome-web-store.md) for the listing sheet (name, summary, images, written answers) and how to upload the release zip.
Keep [docs/Chrome web store/README.md](docs/Chrome%20web%20store/README.md) in the cloned repo as reference for update the extension in future.  

---

## How to install the extension

### Chrome web store

Published version.  
https://chromewebstore.google.com/detail/{extension name}/{extension-id}

### Zip file

Latest developed version.  

1. Download the [chrome-extension.zip](https://github.com/{owner}/{repo}/releases)
2. Extract it in `chrome-extension` folder (or any other name)
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `chrome-extension` folder.

### From source

1. Download or clone this repository.
2. Run `pnpm build:local`, if it works you will have a `dist` folder.
3. Open `chrome://extensions` in Chrome.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the `dist` folder.

## Privacy

This extension stores settings with `chrome.storage.sync`. Chrome may sync these settings through the user's Google account. The extension does not send page content to its developer. Update [`docs/privacy.html`](docs/privacy.html) to match your extension's data practices before publishing.

## Licese

[MIT](LICENSE)