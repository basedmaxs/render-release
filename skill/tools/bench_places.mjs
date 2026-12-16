// Time and memory of a render, frame by frame.   node bench_places.mjs [projectDir] <frames: "50,150,250" or "a-b"> [perPlaceRepeat=2]
// Prints, for every frame: seconds, JS heap (MB), GPU geometries and textures alive, and the places each render slot has built / shows (needs the v24.3 main.js).
// The first frame of a place also pays for building it and compiling its shaders: read the second frame of each pair for the steady cost.
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
// resident memory of every browser process (JS heap + the software GL that holds the uploaded geometry and textures), in MB
const rssMB = () => { try { return execSync("ps -eo rss,args | grep -E 'chrome|headless_shell' | grep -v grep | awk '{s+=$1} END {print s/1024}'").toString().trim() * 1; } catch { return NaN; } };
const args = process.argv.slice(2), dir = path.resolve(args[0] && !/^[\d,-]+$/.test(args[0]) ? args.shift() : '.'), spec = args[0] || '50', rep = +(args[1] || 2);
let frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f++) frames.push(f); } else for (let k = 0; k < rep; k++) frames.push(+part + k); }
const root = path.join(dir, 'web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('pageerror', (e) => console.log('ERR', e.message)); pg.on('console', (m) => { if (/ERROR|WARN/i.test(m.text())) console.log('PAGE', m.text()); });
const t0 = Date.now();
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.HASH || ''}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
console.log(`boot ${((Date.now() - t0) / 1000).toFixed(1)} s`);
const rows = [];
for (const f of frames) {
  // the read-back (toDataURL) makes the GPU finish: without it only the JS side is timed
  const t = Date.now(); await pg.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.5).length; }, f); const sec = (Date.now() - t) / 1000;
  const st = await pg.evaluate(() => ({ heap: performance.memory ? performance.memory.usedJSHeapSize / 1048576 : NaN, stats: window.renderStats ? window.renderStats() : [] }));
  const s0 = st.stats[0] || {}, pl = s0.places;
  rows.push({ f, sec, rss: rssMB() });
  console.log(`frame ${String(f).padStart(4)}  ${sec.toFixed(2).padStart(6)} s  heap ${st.heap.toFixed(0).padStart(4)} MB  gpu geometries ${String(s0.geometries ?? '?').padStart(4)} textures ${String(s0.textures ?? '?').padStart(3)}  slots ${st.stats.length}  RSS ${rssMB().toFixed(0).padStart(4)} MB` + (pl ? `  built [${pl.built}] visible [${pl.visible}] lights ${pl.lights}` : ''));
}
const tot = rows.reduce((a, r) => a + r.sec, 0); console.log(`total ${tot.toFixed(1)} s for ${rows.length} frames (${(tot / rows.length).toFixed(2)} s/frame), peak RSS ${Math.max(...rows.map((r) => r.rss)).toFixed(0)} MB`);
await b.close(); srv.close();
