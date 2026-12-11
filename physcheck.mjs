// node physcheck.mjs [projectDir]   (run after `node build.mjs .`)   REALISM check (v18.8, docs/realism.md): does everything that moves obey real numbers?
// Reads `PHYS` from src/story.ts (built to web/story.js): [{ name, x: (shotId, frame) => metres along the track, wheelR }] and prints, per shot, speed, acceleration and
// how fast the wheels turn, with a flag where the motion is not what a viewer's eye knows: a steam train above ~120 km/h, a stop harder than an emergency brake,
// a locomotive that accelerates faster than it can pull. Exit 1 on a FAIL, 0 otherwise (WARN = a toy number: allowed, but say so in work/PLAN.md).
// No browser, one second. Add a PHYS entry for every vehicle / thrown object the story moves with a formula; an easing curve with no units cannot be checked.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve(process.argv[2] || '.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phys-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
const S = await imp('story.js'), M = await imp('physmath.js');
if (!S.PHYS || !S.PHYS.length) { console.log('physcheck: story.ts exports no PHYS (see docs/realism.md section 4): nothing to check. Moving things need a formula in metres and seconds, then a PHYS entry.'); process.exit(0); }
const fps = S.FPS || 30; let fail = 0, warn = 0;
for (const sh of S.SHOTS) for (const p of S.PHYS) {
  const r = M.physCheck(p.name, (f) => p.x(sh.id, f), sh.a, sh.b, fps, p.wheelR ?? 0.78);
  console.log(`shot ${sh.id}  ${p.name}`);
  for (const row of r.rows) {
    const bad = row.flags.some((x) => /above a steam train|harder than anything|above what a locomotive/.test(x));
    console.log(`  f${String(row.f).padStart(4)}  v ${row.v.toFixed(1).padStart(5)} m/s (${(row.v * 3.6).toFixed(0).padStart(3)} km/h)  a ${row.a.toFixed(2).padStart(6)} m/s2  wheel ${(row.omega / (2 * Math.PI)).toFixed(1)} rev/s  ${row.flags.length ? (bad ? 'FAIL ' : 'WARN ') + row.flags.join('; ') : 'ok'}`);
    if (bad) fail++; else if (row.flags.length) warn++;
    if (row.omega / (2 * Math.PI) > 10) { console.log('        WARN wheels above 10 rev/s: at 30 fps they alias (spokes appear to stand still or turn backwards); slow the train or motion-blur the shot'); warn++; }
  }
}
console.log(`physcheck: ${fail} FAIL, ${warn} WARN`);
process.exit(fail ? 1 : 0);
