// Prepare the generated Prisma client so the OpenNext (workerd) esbuild bundles
// Prisma's WASM engine instead of the native library engine.
//
// Two problems are solved here:
//
// 1) RUNTIME SELECTION. The client resolves its runtime via the `#main-entry-point`
//    subpath-imports map. Prisma lists: node, edge-light, workerd, worker, browser,
//    default. esbuild picks the FIRST key that is an active condition IN PACKAGE
//    ORDER. OpenNext builds with `platform: node` (node active) AND adds `workerd`,
//    but `node` comes first → `index.js` → runtime/library → crashes on workerd
//    (OpenSSL detection via fs.readdir). We reorder so edge-light/workerd/worker
//    come BEFORE node:
//      - OpenNext esbuild (node + workerd active) → `workerd` → wasm.js (WASM, safe)
//      - Local `next dev` (node active, workerd NOT active) → `node` → index.js (library, works on Node)
//
// 2) MISSING FILES. Next's node-based file tracing only copies index.js + the
//    native engine into `.next/standalone`, not the WASM engine files. So after
//    reordering, esbuild can't find `./wasm.js`. We copy the WASM engine files
//    from the project node_modules into the standalone so OpenNext bundles them.
//
// Run AFTER `prisma generate`, and again AFTER `next build` (to reach the
// standalone copy) and BEFORE `opennextjs-cloudflare build`. Idempotent.
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const FIRST = ["edge-light", "workerd", "worker"]; // hoist above "node"

// Files the WASM engine entry (wasm.js) needs at bundle time.
const CLIENT_WASM_FILES = [
  "wasm.js", "wasm.d.ts",
  "query_engine_bg.js", "query_engine_bg.wasm",
  "wasm-worker-loader.mjs", "wasm-edge-light-loader.mjs",
];
const RUNTIME_WASM_FILES = [
  "wasm-engine-edge.js", "wasm-engine-edge.mjs", "wasm-engine-edge.d.ts",
];

function reorder(map) {
  const out = {};
  for (const k of FIRST) if (k in map) out[k] = map[k];
  for (const k of Object.keys(map)) if (!(k in out)) out[k] = map[k];
  return out;
}

function reorderConditions(prismaClientDir) {
  const pkgPath = path.join(prismaClientDir, "package.json");
  if (!fs.existsSync(pkgPath)) return;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  const entry = pkg?.imports?.["#main-entry-point"];
  if (!entry) return;
  let changed = false;
  for (const cond of ["require", "import"]) {
    if (entry[cond] && typeof entry[cond] === "object") {
      const before = Object.keys(entry[cond]).join(",");
      entry[cond] = reorder(entry[cond]);
      if (before !== Object.keys(entry[cond]).join(",")) changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));
    console.log(`[patch-prisma] reordered #main-entry-point: ${path.relative(root, pkgPath)}`);
  }
}

function copyFiles(srcDir, destDir, files) {
  if (!fs.existsSync(destDir)) return 0;
  let n = 0;
  for (const f of files) {
    const src = path.join(srcDir, f);
    if (!fs.existsSync(src)) continue;
    fs.copyFileSync(src, path.join(destDir, f));
    n++;
  }
  return n;
}

// Source of truth = project node_modules (freshly `prisma generate`d).
const projClient = path.join(root, "node_modules/.prisma/client");
const projRuntime = path.join(root, "node_modules/@prisma/client/runtime");

// Locations to prepare: project itself + the standalone copy Next produced.
const targets = [
  {
    client: projClient,
    runtime: projRuntime,
  },
  {
    client: path.join(root, ".next/standalone/node_modules/.prisma/client"),
    runtime: path.join(root, ".next/standalone/node_modules/@prisma/client/runtime"),
  },
];

let touched = false;
for (const t of targets) {
  if (!fs.existsSync(t.client)) continue;
  touched = true;
  reorderConditions(t.client);
  // Only copy into the standalone (project already has them).
  if (t.client !== projClient) {
    const a = copyFiles(projClient, t.client, CLIENT_WASM_FILES);
    const b = copyFiles(projRuntime, t.runtime, RUNTIME_WASM_FILES);
    if (a || b) console.log(`[patch-prisma] copied WASM engine files → ${path.relative(root, t.client)} (${a} client, ${b} runtime)`);
  }
}
if (!touched) {
  console.error("[patch-prisma] no .prisma/client found — run `prisma generate` first.");
  process.exit(1);
}
