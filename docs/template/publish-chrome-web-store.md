# Publish on the Chrome Web Store

Register the extension once in the [developer dashboard](https://chrome.google.com/webstore/devconsole), then type the listing values below.  
The name and the summary must be the same text as in `src/manifest.json`.

| Listing field               | Limit             | Value                                                                               |
| --------------------------- | ----------------- | ----------------------------------------------------------------------------------- |
| Name                        | 75 characters     | `Chrome Extension Template` (`name` in `src/manifest.json`)                         |
| Summary                     | 132 characters    | `Chrome extension template.` (`description` in `src/manifest.json`)                 |
| Detailed description        | 16,000 characters | draft below                                                                         |
| Category                    | one               | Productivity (pick what fits your extension)                                        |
| Language                    | one               | English                                                                             |
| Store icon                  | 128 x 128 px      | PNG with no alpha                                                                   |
| Screenshots (1 to 5)        | 1,280 x 800       | JPEG or 24-bit PNG with no alpha, at least one is required                          |
|                             | or 640 x 400      |                                                                                     |
| Small promo tile (optional) | 440 x 280         | JPEG or 24-bit PNG with no alpha                                                    |
| Marquee tile (optional)     | 1,400 x 560       | JPEG or 24-bit PNG with no alpha                                                    |
| YouTube promo video         | optional          | a public YouTube link                                                               |
| Privacy policy URL          | one               | the public GitHub Pages URL for your customized [`docs/privacy.html`](privacy.html) |
| Homepage / support URL      | optional          | your repository URL                                                                 |

Before submitting, replace every placeholder in [`docs/privacy.html`](privacy.html) and make sure its policy matches the copied extension's actual behavior. Enable GitHub Pages from `main` / `docs` in a public copy; the URL will be `https://<owner>.github.io/<repo>/privacy.html`. The private template's page may return 404 until a copy is public and Pages is enabled.

The dashboard also asks for two written answers:

- **Single purpose** — one sentence: "Shows a dismissible banner with the user's own text on the pages the user has allowed, and a side panel to edit that text."
- **Permission justification** — one reason per permission. This template asks for `storage` and `sidePanel`, and the content script matches `<all_urls>`, which the dashboard treats as host access that needs a written reason. Ready to paste: "`storage`: keeps the banner text and the show/hide setting in `chrome.storage.sync`, so the user does not type them again on every browser. `sidePanel`: shows the settings page in the side panel when the user clicks the toolbar icon. Host access: the content script runs on the pages it matches to show a dismissible banner with the user's text. It does not read page content and does not send data anywhere." Every permission or match pattern you add to `src/manifest.json` needs its own reason before the item passes review.

Draft detailed description to start from:

```text
A small, readable starting point for building a Chrome extension (Manifest V3).

What it does:
- Settings side panel that opens from the toolbar icon.
- Background service worker that sets the side panel behavior.
- Content script that adds a dismissible banner with your own text to matching pages.
  The text and visibility come from the settings page and update live.

No account or sign-in is required. This example saves settings with `chrome.storage.sync`, which Chrome may sync through the user's Google account. The extension does not send page content to a server operated by the extension developer.

The source code is public, so you can check every line.
```

## Why no workflow updates this listing

The [Chrome Web Store API](https://developer.chrome.com/docs/webstore/using-api) can only upload a new package and publish it. It cannot write the listing text or the images, so this section stays a manual copy-paste sheet.

The release workflow builds `chrome-extension.zip`. It stops with an error while `name` in `src/manifest.json` is still `Chrome Extension Template`, so a fresh copy cannot publish itself by accident. Upload the zip in the dashboard with **Package → Upload new package**, then submit for review. `tests/smoke.test.ts` fails when the manifest name or description grows past the store limits.


## Privacy file

Update `docs/privacy.html` to match this extension before publishing.

Use GitHub Pages from a folder (no workflow needed).  
Note: only public repository (for free tier) and only root / or /docs are allowed as source folders.  
Steps:  
- Open **Settings → Pages** and choose **Deploy from a branch**, branch `main`, folder `/docs`.
- The page is available at `https://{OWNER}.github.io/{REPO}/privacy.html` after Pages deploys. Use this URL in the store listing.
- The template repository may return 404. That is expected.
