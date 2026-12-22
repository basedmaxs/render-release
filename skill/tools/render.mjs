// usage: node render.mjs <outdir> <frames: "a-b" or "1,2,3"> [step] [quality]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const [,, outdir, spec, step = '1', qual = '0.96'] = process.argv;
if (!outdir || !/^\d+(-\d+)?(,\d+(-\d+)?)*$/.test(spec || '') || !(+step >= 1)) {
  console.error('usage: node render.mjs <outdir> <frames> [step] [quality]\n  frames: a list "30,200" or a range "0-299"\n  examples: node render.mjs stills 30,200\n            node render.mjs frames 0-1799');
  process.exit(2);
}
// v17.4 guard: the kit's example cast must never end up in a video (outfits come from the story, docs/characters.md)
{
  const c = path.resolve('src', 'outfits.ts'), ref = path.resolve('.example-cast.sha'), norm = (t) => crypto.createHash('sha1').update(t.replace(/EXAMPLE_CAST\s*=\s*(true|false)/g, 'EXAMPLE_CAST = X')).digest('hex');
  if (fs.existsSync(c)) {
    const t = fs.readFileSync(c, 'utf8'), flagged = /EXAMPLE_CAST\s*=\s*true/.test(t);
    if (flagged && !fs.existsSync(ref)) fs.writeFileSync(ref, norm(t));   // first build of a fresh project (setup.sh): remember the shipped example cast
    if (!process.env.ALLOW_EXAMPLE_CAST) {
      if (flagged) { console.error("STOP: src/outfits.ts is still the kit's EXAMPLE cast (EXAMPLE_CAST = true), so its outfits would end up in the video. Outfits must come from the story: write the cast table in work/PLAN.md, choose and dress every character (docs/characters.md), rewrite src/outfits.ts, then set EXAMPLE_CAST = false. (Kit tests only: ALLOW_EXAMPLE_CAST=1.)"); process.exit(1); }
      if (fs.existsSync(ref) && fs.readFileSync(ref, 'utf8').trim() === norm(t)) { console.error("STOP: src/outfits.ts is unchanged from the kit's EXAMPLE cast (only the EXAMPLE_CAST flag was flipped), so its outfits would end up in the video. Choose and dress the characters from the story (work/PLAN.md cast table, docs/characters.md) and write them into src/outfits.ts. (Kit tests only: ALLOW_EXAMPLE_CAST=1.)"); process.exit(1); }
    }
  }
}
fs.mkdirSync(outdir, { recursive: true });
let frames = [];
for (const part of spec.split(',')) { if (part.includes('-')) { const [a, b] = part.split('-').map(Number); for (let f = a; f <= b; f += +step) frames.push(f); } else frames.push(+part); }
const root = process.env.WEB || path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html${process.env.HASH||""}`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
if (await pg.evaluate(() => window.err)) { console.log('page error'); process.exit(1); }
const t0 = Date.now();
for (const f of frames) {
  if (process.env.RESUME && fs.existsSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`))) continue;
  const d = await pg.evaluate(([f, q]) => { if (window.location.hash==="#nd") window.DEBUG_ND=1; if (window.location.hash==="#e") window.DEBUG_E=1; window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }, [f, +qual]);
  fs.writeFileSync(path.join(outdir, `f${String(f).padStart(4, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
}
console.log(`done ${frames.length} frames, ${((Date.now() - t0) / frames.length / 1000).toFixed(2)} s/frame`);
await b.close(); srv.close();
