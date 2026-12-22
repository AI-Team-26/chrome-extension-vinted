# TODO

## Backlog

- Feature 24 - [feat/24_settings-helper] src/settings.ts exports the Settings type (from typeof defaultSettings), getSettings() and onSettingsChanged(cb):
  initial read of chrome.storage.sync with the defaults, then on ANY sync change re-read the full object and call back. Settings are flat here,
  so no merge step is needed. Rework src/content-script.ts: delete the per-key merge in the onChanged listener (the forgotten-if bug when a new
  setting is added) and the get/then/casts; it just subscribes and re-renders. src/options.ts loads via getSettings(), casts gone (save unchanged).
  Add a short "How to add a setting" recipe to the README: 1 entry in settings.ts, 1 input in options.html, load/save lines in options.ts —
  consumers get the new key automatically. Tests: existing fake's set() fires onChanged, so the live tests keep working; add one test that a new
  settings key reaches the content script without touching its listener. Best after 21 (both touch the options UI). No form generation.

- Feature 26 - Chrome Web Store upload automation (optional). Add the upload and publish steps to the release workflow only after the project owner
  sets the Chrome Web Store extension ID, API client ID, client secret, and refresh token as repository secrets, and grants the API account access
  to the extension. Decide the version policy first: one publish per day, or a strictly increasing fourth version part for same-day uploads. Keep
  GitHub Release packaging usable when CWS credentials are not configured.

- Feature 28 - Complete the Chrome Web Store publishing guide in docs/publish-chrome-web-store.md. Cover creating the listing, data-use disclosures,
  permissions, preparing store images, uploading and testing the package, submitting for review, and handling review feedback. Keep manual listing
  edits separate from Feature 26 upload automation; validate each guide step against the current Chrome Web Store dashboard before publishing.

## Done

- Feature 27 - Privacy policy template in docs/privacy.html with clear placeholders, accurate chrome.storage.sync disclosure, copy-customization steps, and GitHub Pages URL guidance for public copies.
- Feature 23 - [feat/23_make-it-yours] "Use the template" and "Publish on the Chrome Web Store" moved to docs/ with short README links; full customization checklist; Features list and build docs refreshed.
- Feature 29 - [feat/29b_release-body] Static release body (.github/release-body.md) plus GitHub generated notes; no changelog lookup; no leading space in the title.
- Feature 25 - [feat/25_graphics-export, feat/25b_icon-sizes] Optional `pnpm graphics` exports the graphics/ SVGs to committed PNGs: icons 16/48/128 (all
  declared in the manifest) and no-alpha store images (icon + promo tiles) in docs/Chrome web store/. CorelDRAW direct export stays possible; graphics.cdr kept as source.
- Feature 22 - [feat/22_release-generic] Release workflow reuses the local build path: ZIP_NAME env var, name and version read from the build, no CI sed of src/manifest.json.

- Feature 21 - [feat/21_side-panel] Toolbar icon opens the settings side panel (side_panel + sidePanel permission, Chrome 114+). Greeting popup removed.
- Feature 19 - [feat/19_settings-live] Content script reads settings before injecting and follows chrome.storage.onChanged: banner text and visibility update live.
- Feature 18 - [feat/18_options-page] Options page: banner text + show-banner settings saved to chrome.storage.sync, defaults in src/settings.ts. PR 15 closed as superseded.
- Feature 15 - [feat/15_store-listing] Chrome Web Store listing sheet in the README (name, summary, description, category, images) plus a smoke test for the name and summary limits. No workflow: the store API cannot write listing text.

- Feature 20 - [feat/17_split-build] Deleted stale docs/template_ext.md; its two content-script gotchas moved to the README.
- Feature 17 - [feat/17_split-build] Split build: HTML pages vs single-file service worker + content script.
- Feature 16 - [feat/16_chrome-test-fake] Fake chrome.storage.sync + runtime.onInstalled for tests (tests/setup.ts).

- Feature 9 - [feat/09_content-script] Content script example: banner on a sample page, match pattern in README, stable output name for manifest scripts, observer for swapped content, guard against double action.
- Feature 13 - [feat/13_build-local] `build:local` script: date/time version in the manifest and images copied, so `dist` loads unpacked in Chrome.
- Feature 8 - [feat/08_icons] Add extension icons (16/48/128px PNGs), wire `icons` + `action.default_icon` in manifest.json.
- Feature 7.1 - [feat/07_1_husky] Add husky to activate a GIT hook that runs pnpm format
- Feature 7 - [feat/07b_eslint, feat/07c_prettier] Add ESLint (typescript-eslint) + Prettier with `lint`/`format` scripts; enforce lint on CI
- Feature 6 - [feat/06_release-workflow] Add CI + Release workflows: ci.yml (tests+build on PR) and release.yml (on push to main → CalVer tag, build, package zip, GitHub Release, keep last 3)
- Feature 5 - [feat/05_tests] Extend the test suite beyond the smoke test (popup logic, service worker)
