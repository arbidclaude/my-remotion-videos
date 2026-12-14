// usage: node scripts/stills.mjs <compId> <outDir> t1 t2 ...   (seconds)
// STILL_SCALE=1 for full-size frames (default 0.4).
// Compositions using @remotion/effects need the Vulkan GL backend: REMOTION_GL=vulkan node scripts/stills.mjs ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";
const [, , id, outDir, ...times] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
// Same "@/" alias as remotion.config.ts (Remocn components import through it); the Node API doesn't read that file.
const webpackOverride = (c) => ({ ...c, resolve: { ...c.resolve, alias: { ...(c.resolve?.alias ?? {}), "@": path.resolve("src") } } });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), webpackOverride });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const chromiumOptions = process.env.REMOTION_GL ? { gl: process.env.REMOTION_GL } : {};
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
for (const s of times) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * composition.fps));
  await renderStill({ serveUrl, composition, frame, output: path.join(outDir, `${id}-${Number(s).toFixed(2).padStart(6, "0")}.jpg`), imageFormat: "jpeg", scale: Number(process.env.STILL_SCALE ?? 0.4), browserExecutable, chromiumOptions });
}
console.log("done");
