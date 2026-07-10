// Post-build fix for the OpenNext-on-Windows path-corruption bug (Turbopack builds).
//
// When Next is built with Turbopack on Windows, `opennextjs-cloudflare build` writes
// the wasm `import()` paths in .open-next/server-functions/default/handler.mjs using
// RAW (unescaped) Windows backslashes, so esbuild (run by `wrangler deploy`) decodes
// `\n`, `\t`, `\.`, ... as escape sequences and the paths become garbage →
// "Could not resolve *.wasm".
//
// We now build with `next build --webpack`, which does NOT emit those absolute
// `import("...wasm")` calls, so this script is normally a NO-OP. It is kept as a
// safety net: if a corrupted import ever reappears, it repoints it at the real
// wasm file on disk. Safe to run every build (idempotent, never fails the build
// unless handler.mjs itself is missing).
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const fnDir = path.join(root, ".open-next", "server-functions", "default");
const handler = path.join(fnDir, "handler.mjs");

if (!fs.existsSync(handler)) {
  console.error(`[patch-wasm] not found: ${handler}\n  Run \`npm run cf:build\` first.`);
  process.exit(1);
}

// Real wasm locations (forward-slash absolute paths; esbuild resolves these on Windows).
const nm = path.join(fnDir, "node_modules").replace(/\\/g, "/");
const targets = {
  "query_engine_bg.wasm": `${nm}/.prisma/client/query_engine_bg.wasm`,
  "resvg.wasm": `${nm}/next/dist/compiled/@vercel/og/resvg.wasm`,
  "yoga.wasm": `${nm}/next/dist/compiled/@vercel/og/yoga.wasm`,
};

let src = fs.readFileSync(handler, "latin1");
let total = 0;
for (const [name, target] of Object.entries(targets)) {
  const re = new RegExp(`import\\("[^"]*${name.replace(/\./g, "\\.")}"\\)`, "g");
  const matches = src.match(re);
  if (!matches || matches.length === 0) continue; // no corrupted import for this file
  if (!fs.existsSync(target)) {
    console.warn(`[patch-wasm] WARN ${matches.length} import(s) for ${name}, but target missing: ${target} (left as-is)`);
    continue;
  }
  src = src.replace(re, `import(${JSON.stringify(target)})`);
  total += matches.length;
  console.log(`[patch-wasm] ${name}: ${matches.length} import(s) -> ${target}`);
}

if (total === 0) {
  console.log("[patch-wasm] no corrupted wasm imports found (nothing to patch).");
} else {
  fs.writeFileSync(handler, src, "latin1");
  console.log(`[patch-wasm] done: ${total} import(s) patched in handler.mjs`);
}
