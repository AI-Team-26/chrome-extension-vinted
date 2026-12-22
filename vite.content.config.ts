// Builds one extension script as a single self-contained file in dist/,
// because manifest.json points at fixed names (service-worker.js, content-script.js)
// and neither script can load shared chunks.
// Run once per script with SCRIPT set to its file name in src/ (no extension).
// scripts/build-scripts.mjs holds the list of scripts to build.
// The name comes from an environment variable, not --mode, so all builds share
// the same Vite mode and read the same .env files as the pages build.
// A single input plus codeSplitting: false guarantees no extra chunk is ever emitted.
import { existsSync } from "fs"
import { fileURLToPath } from "url"
import { dirname, resolve } from "path"
import { defineConfig } from "vite"

const rootDir = dirname(fileURLToPath(import.meta.url))

const script = process.env.SCRIPT
if (!script) {
  throw new Error("Set SCRIPT to a script name in src/, e.g. SCRIPT=service-worker (see scripts/build-scripts.mjs)")
}
const entry = resolve(rootDir, `src/${script}.ts`)
if (!existsSync(entry)) {
  throw new Error(`SCRIPT="${script}" has no entry file: ${entry} not found`)
}

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: false,
    rollupOptions: {
      input: { [script]: entry },
      output: {
        entryFileNames: "[name].js",
        codeSplitting: false,
      },
    },
  },
})
