// Self test: object-touch lint, cut-on-action check, land-and-hold camera and physics maths. Exit 1 if any test fails.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve(process.argv[2] || '.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'self-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
let bad = 0; const t = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) bad++; };
try {
  const [{ actor, interactions }, C, { runKeys }, L] = [await imp('action.js'), await imp('cutcheck.js'), await imp('camera.js'), await imp('landhold.js')];
  const P = (tr) => interactions([tr], 0, 200), kinds = (o) => `${o.touch.join('|') || '-'} / ${o.body.join('|') || '-'}`;
  const hu = P(actor('a', [0, 0]).act('handsUp', 40, {})), huHop = P(actor('a', [0, 0]).act('handsUp', 40, { hops: 2 })), rc = P(actor('a', [0, 0]).act('reach', 30, {}));
  t('handsUp without an object is NOT a touch and not a body move', hu.touch.length === 0 && hu.body.length === 0, kinds(hu));
  t('handsUp + hops is a full-body move, still not a touch', huHop.touch.length === 0 && huHop.body.includes('hop x2'), kinds(huHop));
  t('clap / shrug / cross / toFace without an item are not a touch', ['clap', 'shrug', 'cross', 'toFace'].every((g) => P(actor('a', [0, 0]).act(g, 30, {})).touch.length === 0));
  t('reach / point / type / swing count as a touch', ['reach', 'point', 'type', 'swing'].every((g) => P(actor('a', [0, 0]).act(g, 30, {})).touch.includes(g)), kinds(rc));
  t('a held item, a carried box and a hammer count as a touch', P(actor('a', [0, 0]).act('hold', 30, { item: 'phone' })).touch.length === 1 && P(actor('a', [0, 0]).walk([2, 0], { carry: 'box' })).touch.includes('carry box') && P(actor('a', [0, 0]).act(null, 30, { hammer: true })).touch.includes('hammer'));
  t('a plain walk is a body move, not a touch', (() => { const o = P(actor('a', [0, 0]).walk([2, 0])); return o.touch.length === 0 && o.body.includes('walk'); })());
  // ---- v17.1: cutSides checks BOTH sides (a track still from frame 0 used to be labelled "A side" and ignored)
  const mover = () => [actor('m', [0, 0]).walk([4, 0])], statue = () => [actor('s', [0, 0]).act('cross', 40, { shape: 'static' })], late = () => [actor('l', [0, 0]).act(null, 8, {}).walk([3, 0])];
  const ok = C.cutSides(mover(), 60, mover(), 0), sB = C.cutSides(mover(), 60, statue(), 0), sA = C.cutSides(statue(), 60, mover(), 0), both = C.cutSides(statue(), 60, statue(), 0), lt = C.cutSides(mover(), 60, late(), 0);
  t('cutSides: both sides moving passes', ok.notes.length === 0, `A ${ok.a.toFixed(2)} B ${ok.b.toFixed(2)}`);
  t('cutSides: a B shot that is still from frame 0 is reported on the B side', sB.stillB && !sB.stillA && sB.notes.length === 1 && sB.notes[0].startsWith('B side'));
  const idleB = C.cutSides(mover(), 60, [actor('i', [0, 0]).act(null, 40, {})], 0);
  t('cutSides: a still A side is reported on the A side', sA.stillA && !sA.stillB && sA.notes[0].startsWith('A side'));
  t('cutSides: both sides still gives two notes', both.notes.length === 2);
  t('cutSides: a B shot that starts moving only after frame 5 is reported (the cut would land on a held pose)', lt.stillB);
  { const at = (z) => () => ({ pos: [0, 1.4, z], look: [0, 1.2, 0], fov: 40 }), k = L.landKeys([{ word: 0, s: at(5) }, { word: 90, s: at(2) }]), z = (f) => runKeys(k, f).pos[2];
    t('land and hold: the move has landed LEAD frames before the word', Math.abs(z(90 - L.LEAD) - 2) < 1e-6, z(80).toFixed(3));
    t('land and hold: the held lens creeps, slowly', z(110) < z(80) && z(80) - z(110) < 0.15); }
  // ---- v18.8 REALISM maths (engine/physmath.ts): pure, so no browser
  { const PM = await imp('physmath.js');
    const b0 = PM.ballistic([0, 1, 0], [2, 0, 0], 0.2, 0), b1 = PM.ballistic([0, 1, 0], [2, 0, 0], 0.2, 0);
    t('ballistic: same input, same output (deterministic)', b0.every((v, i) => v === b1[i]));
    t('ballistic: falls like g t^2 / 2 and moves at constant speed sideways', Math.abs(b0[1] - (1 - 0.5 * PM.G * 0.04)) < 1e-9 && Math.abs(b0[0] - 0.4) < 1e-9, b0.map((v) => v.toFixed(3)).join(' '));
    let under = 0; for (let a = 0; a < 3; a += 0.01) if (PM.ballistic([0, 0.5, 0], [3, 1, 1], a, 0.3)[1] < 0.3 - 1e-9) under++;
    t('ballistic: never goes through the floor, and bounces lower each time', under === 0 && PM.ballistic([0, 1, 0], [0, 0, 0], 0.7, 0)[1] > 0 && PM.ballistic([0, 1, 0], [0, 0, 0], 0.7, 0)[1] < 0.5);
    const k = PM.kin((f) => 10 * (f / 30) - 0.5 * 2 * (f / 30) ** 2, 30, { fps: 30, h: 3 });
    t('kin: reads speed and braking off x(f) (v = 10 - 2 t, a = -2)', Math.abs(k.v - 8) < 0.05 && Math.abs(k.a + 2) < 0.05, `v ${k.v.toFixed(2)} a ${k.a.toFixed(2)}`);
    t('brakePower: none while rolling free, strong when braking hard, none when stopped', PM.brakePower(10, 0) === 0 && PM.brakePower(10, -2.4) > 0.9 && PM.brakePower(0.1, -3) < 0.01);
    const h = [...Array(200)].map((_, i) => PM.hash01(7, i, 3, 1)); t('hash01: stays in 0..1 and spreads', h.every((v) => v >= 0 && v < 1) && new Set(h).size > 150 && PM.hash01(1, 2, 3, 4) === PM.hash01(1, 2, 3, 4));
    const pc = PM.physCheck('x', (f) => 40 * (f / 30) - 0.5 * 4 * (f / 30) ** 2, 0, 90, 30);
    t('physCheck flags a 4 m/s2 stop and a 144 km/h train', pc.rows.some((r) => r.flags.some((x) => x.includes('harder than anything'))) && pc.rows.some((r) => r.flags.some((x) => x.includes('steam train'))));
  }
} catch (e) { console.log('selftest: cannot run (' + e.message + '). Run node build.mjs . first.'); bad++; }
fs.rmSync(tmp, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
