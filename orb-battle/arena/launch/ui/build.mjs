import { build } from "esbuild"
import { execFileSync } from "node:child_process"
import { writeFileSync } from "node:fs"

await build({
  entryPoints: ["render.tsx"],
  outfile: "dist/render.mjs",
  bundle: true,
  packages: "external",
  platform: "node",
  format: "esm",
})
const { content } = await import("./dist/render.mjs")
const { slots, buttons, icons, ...fragments } = content
writeFileSync("dist/markup.json", JSON.stringify(fragments))
await build({
  entryPoints: ["controls.js"],
  outfile: "dist/controls.js",
  bundle: true,
  minify: true,
  define: { STUDIO_UI: JSON.stringify({ slots, buttons, icons }) },
})
execFileSync("node_modules/.bin/tailwindcss", ["-i", "studio.css", "-o", "dist/controls.css", "--minify"], {
  stdio: "inherit",
})
