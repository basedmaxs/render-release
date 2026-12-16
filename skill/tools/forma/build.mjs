// Builds the Forma props:  node tools/forma/build.mjs [outdir]   (default: <kit>/props)
//   props/*.forma  (Forma-Pipe, Z-up, metres, base on z = 0)  ->  props/<name>.glb (glTF Y-up; engine/props.ts loads them)
// Colours are written as {#rrggbb} (sRGB, what you see in a paint program); they are turned into the LINEAR (r,g,b) that glTF stores.
// After the build every GLB is run through check.mjs (the diorama style rules: matte, flat colour, on the ground, chunky); FAIL lines must be fixed, WARN lines judged on the PNG.
// Needs: npm i forma-3d (WASM, no Rust needed) or a native `forma` binary on PATH (set FORMA=/path/to/forma). Edit a .forma file, re-run, re-render.
import fs from "fs"; import path from "path"; import { execFileSync } from "child_process"; import { fileURLToPath } from "url";
const here = path.dirname(fileURLToPath(import.meta.url)), kit = path.resolve(here, "../.."), out = path.resolve(process.argv[2] || path.join(kit, "props"));
fs.mkdirSync(out, { recursive: true });
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const sub = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n").replace(/\{#([0-9a-fA-F]{6})\}/g, (_, h) => { const n = parseInt(h, 16); return `(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => lin(v).toFixed(4)).join(",")})`; });
const cands = [process.env.FORMA, path.join(here, "node_modules/.bin/forma-3d"), path.join(process.cwd(), "node_modules/.bin/forma-3d")].filter(Boolean).filter((p) => fs.existsSync(p));
const [cmd, pre] = cands.length ? [cands[0], []] : ["npx", ["-y", "forma-3d"]];
for (const f of fs.readdirSync(path.join(here, "props")).filter((x) => x.endsWith(".forma"))) {
  const name = f.replace(/\.forma$/, ""), src = sub(fs.readFileSync(path.join(here, "props", f), "utf8"));
  const log = execFileSync(cmd, [...pre, "eval", "--scene", "--strict", "--out", path.join(out, name + ".glb"), "--render", path.join(out, name + ".png")], { input: src, encoding: "utf8" });
  console.log(`${name}: ${log.split("\n")[0]}  ${fs.statSync(path.join(out, name + ".glb")).size} bytes`);
}
// style check of what was just built (tools/forma/check.mjs); it only reports, the build itself never fails on it
try { const { checkGlb } = await import("./check.mjs"); let bad = 0;
  for (const f of fs.readdirSync(out).filter((x) => x.endsWith(".glb")).sort()) { const r = checkGlb(path.join(out, f)); console.log(`style ${r.fails.length ? "FAIL" : r.warns.length ? "WARN" : "OK  "} ${f}`); for (const x of r.fails) console.log(`   FAIL ${x}`); for (const x of r.warns) console.log(`   WARN ${x}`); if (r.fails.length) bad++; }
  if (bad) console.log(`${bad} prop(s) do not match the diorama style: fix the .forma and rebuild (docs/diorama.md "Forma props")`); } catch (e) { console.log(`style check skipped: ${e.message}`); }
