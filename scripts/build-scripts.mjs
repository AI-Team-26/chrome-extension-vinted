// Builds the service worker and the content script into dist/ as single
// self-contained files, one vite build per script with SCRIPT set.
// Runs vite through node so it works in any shell (Windows cmd included).
// Needs the dist/ from the pages build (vite build), which empties it.
// To add a manifest script: create src/<name>.ts and add its name here.
import { spawnSync } from "node:child_process"

for (const script of ["service-worker", "content-script"]) {
  const result = spawnSync(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "build", "--config", "vite.content.config.ts"],
    {
      stdio: "inherit",
      env: { ...process.env, SCRIPT: script },
    },
  )
  if (result.status !== 0) process.exit(result.status ?? 1)
}
