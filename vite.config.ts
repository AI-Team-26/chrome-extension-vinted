// Builds the HTML pages (options) into dist/ and empties it first.
// The service worker and content script are built by vite.content.config.ts.
import { fileURLToPath } from "url"
import { dirname, resolve } from "path"
import { defineConfig } from "vite"

const rootDir = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        options: resolve(rootDir, "options.html"),
      },
    },
  },
})
