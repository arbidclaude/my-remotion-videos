#!/usr/bin/env node
// Install Remocn components (https://remocn.dev, MIT) without the shadcn CLI, which needs ui.shadcn.com.
// Fetches each item from the registry, follows its @remocn registry dependencies, writes the files under src/
// (the "@/" alias points at src) and lists any npm packages it needs.
//   node scripts/remocn-add.mjs rgb-glitch-text [more-names...] [--force]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const force = args.includes("--force");
const names = args.filter((a) => !a.startsWith("--")).map((n) => n.replace(/^@remocn\//, ""));
if (!names.length) { console.log("usage: node scripts/remocn-add.mjs <name> [...] [--force]"); process.exit(64); }

const root = process.cwd();
const seen = new Set();
const npmDeps = new Set();
const written = [];

async function add(name) {
  if (seen.has(name)) return;
  seen.add(name);
  // curl, not fetch: curl honours the environment's HTTPS proxy and CA settings
  let body;
  try { body = execFileSync("curl", ["-sSfL", "--max-time", "60", `https://remocn.dev/r/${name}.json`], { encoding: "utf8", maxBuffer: 64 << 20 }); }
  catch { throw new Error(`${name}: could not fetch it from remocn.dev (unknown name, or the host is blocked)`); }
  const item = JSON.parse(body);
  for (const d of item.dependencies ?? []) npmDeps.add(d);
  for (const dep of item.registryDependencies ?? []) {
    if (!dep.startsWith("@remocn/")) { console.warn(`skip non-remocn dependency ${dep}`); continue; }
    await add(dep.slice("@remocn/".length));
  }
  for (const f of item.files ?? []) {
    const target = (f.target || f.path.replace(/^registry\/[^/]+\//, "components/remocn/")).replace(/^src\//, "");
    const out = path.join(root, "src", target);
    if (fs.existsSync(out) && !force) { written.push(`kept ${path.relative(root, out)}`); continue; }
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, f.content);
    written.push(`wrote ${path.relative(root, out)}`);
  }
}

for (const n of names) await add(n);
console.log(written.join("\n"));
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const have = { ...pkg.dependencies, ...pkg.devDependencies };
const missing = [...npmDeps].filter((d) => !have[d.replace(/(?<=.)@.*$/, "")]);
console.log(missing.length ? `npm packages to install: ${missing.join(" ")}` : "npm packages: all present");
