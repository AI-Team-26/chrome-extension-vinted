// Converts the SVG sources in graphics/ into the PNGs the extension and the Chrome Web Store listing need.
// Run `pnpm graphics` after editing an SVG.
// Using this script is optional: you can also export the PNGs from CorelDRAW (or any editor) directly to the same target paths.
// Store images go in docs/Chrome web store/ and are flattened onto white because the store rejects alpha channels. 

import fs from "node:fs"
import path from "node:path"
import sharp from "sharp"

const jobs = [
  ...[16, 48, 128].map((size) => ({
    source: "graphics/icon_128x128.svg",
    target: `images/icon-${size}.png`,
    width: size,
    height: size,
  })),
  {
    source: "graphics/icon_128x128.svg",
    target: "docs/Chrome web store/icon-128x128.png",
    width: 128,
    height: 128,
    background: "#ffffff",
  },
  {
    source: "graphics/tile_440x280.svg",
    target: "docs/Chrome web store/promo-small-440x280.png",
    width: 440,
    height: 280,
    background: "#ffffff",
  },
  {
    source: "graphics/tile_1400x560.svg",
    target: "docs/Chrome web store/promo-marquee-1400x560.png",
    width: 1400,
    height: 560,
    background: "#ffffff",
  },
]

for (const job of jobs) {
  if (!fs.existsSync(job.source)) {
    console.log(`Skipped ${job.target}: source ${job.source} not found`)
    continue
  }
  let image = sharp(job.source).resize(job.width, job.height)
  if (job.background) image = image.flatten({ background: job.background })
  fs.mkdirSync(path.dirname(job.target), { recursive: true })
  await image.png().toFile(job.target)
  console.log(`Wrote ${job.target} (${job.width}x${job.height})`)
}
