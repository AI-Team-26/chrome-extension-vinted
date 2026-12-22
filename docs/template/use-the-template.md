# Use the template

1. Open https://github.com/AI-Team-26/template.chrome-extension → click the green "Use this template" → "Create a new repository".
2. Fill in owner, new repo name, description, visibility. Confirm.
3. GitHub creates a brand new repo with one fresh initial commit. Important:
   - No git history, no branches, no tags, no releases, no open PRs/issues are copied.
   - It is not a fork. No "forked from" badge, and it will not receive future updates from the template.
   - Because the template is private, only people who already have access to this repo see the button.
4. Then on your machine, clone the repo, open it in VS Code and run these commands to test it is all working:

   ```bash
   pnpm install     # also runs husky -> installs pre-commit hook (pnpm format)
   pnpm build:local # typecheck + build -> dist/
   pnpm test
   ```

   `pnpm build:local` creates the extension, not zipped, in the _dist_ folder.

5. Make it yours. Every spot to edit, as a checklist:

   - [ ] `src/manifest.json` → name, description. Keep `"version": "__VERSION__"` — the build writes the real version into `dist/manifest.json`.
   - [ ] `package.json` → name.
   - [ ] Icons → replace the SVG sources in `graphics/` with your artwork, then run `pnpm graphics` to regenerate the PNGs (extension icons in `images/`, store images in `docs/Chrome web store/`). Exporting the PNGs from your editor directly works too.
   - [ ] `options.html` + `src/options.ts` → your settings UI and its logic.
   - [ ] `src/content-script.ts` → replace the demo banner logic with your own, or delete the file and its `content_scripts` entry in `src/manifest.json`.
   - [ ] `content_scripts.matches` in `src/manifest.json` → narrow `<all_urls>` to the sites you actually need before publishing. Wide host access needs a written justification per match pattern and slows Chrome Web Store review.
   - [ ] `README.md` → rewrite it for your extension, keeping the install info.
   - [ ] [Store listing sheet](publish-chrome-web-store.md) → replace the listing values with yours.
   - [ ] `TODO.md`, `LICENSE`.

6. Delete `.github/workflows/*` only if you do not want the release automation.
