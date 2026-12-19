// Self test of engine/places.ts (one visible place, lazy build, per-place lights, eviction) and engine/onetake.ts (continuous take, hidden place changes).
// No browser: three.js runs in node.   node places_test.mjs [projectDir]   Exit 1 if a test fails.   Run `node build.mjs .` first.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve(process.argv[2] || '.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'places-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
{ const nm = path.join(tmp, 'node_modules', 'three'); fs.mkdirSync(nm, { recursive: true }); for (const f of ['three.module.js', 'three.core.js']) if (fs.existsSync(path.join(web, 'lib', f))) fs.copyFileSync(path.join(web, 'lib', f), path.join(nm, f)); fs.writeFileSync(path.join(nm, 'package.json'), '{"name":"three","type":"module","main":"three.module.js","exports":{".":"./three.module.js"}}'); }
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
let bad = 0; const t = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) bad++; };
const THREE = await import(pathToFileURL(path.join(tmp, 'node_modules/three/three.module.js')).href);
const { Places } = await imp('places.js');
const S = (i) => [i * 5000, 0, 0];

// a fake set: a box, two point lights (one with a halo is not built here: no document in node) and a tick counter
let ticks = {};
const setOf = (name, nLights) => (root, rig, at) => {
  const g = new THREE.Group(); g.position.set(...at); root.add(g);
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ color: '#888' })));
  for (let i = 0; i < nLights; i++) rig.add({ pos: [at[0], 3, at[2] + i], color: '#ffaa55', intensity: 10, range: 8, per: { day: { k: 1 }, night: { k: 1 } } });
  return { tick: () => { ticks[name] = (ticks[name] || 0) + 1; } };
};
const defs = ['a', 'b', 'c', 'd', 'e', 'f'].map((n, i) => ({ name: n, at: S(i), build: setOf(n, 3) }));
const root = new THREE.Group(), cam = new THREE.Vector3(0, 2, 5);

const pl = new Places(root, defs, { keep: 2 });
t('lazy: nothing is built before the first frame', pl.stats().built.length === 0 && root.children.length === 0);
pl.show([{ name: 'a', light: 'day' }], 0, cam);
let st = pl.stats();
t('one place asked = one place built, visible, and only its 3 lights are in the shader', st.built.join() === 'a' && st.visible.join() === 'a' && st.lights === 3, JSON.stringify(st));
t('a visible place is ticked, the others are not', ticks.a === 1 && !ticks.b);
pl.show([{ name: 'b', light: 'day' }], 1, cam); pl.show([{ name: 'c', light: 'night' }], 2, cam);
st = pl.stats();
t('keep: 2 -> after a, b, c only the last two stay built (a was evicted)', st.built.sort().join() === 'b,c' && st.visible.join() === 'c', JSON.stringify(st.built));
t('hidden place: its lights are out of the shader (traverseVisible sees 3 lights, not 6)', st.lights === 3, `lights ${st.lights}`);
let off = 0; root.traverse((o) => { if (o.isLight && !o.visible) off++; }); void off;
const nodeB = pl.nodeOf('b'); const lb = []; nodeB.traverse((o) => { if (o.isLight) lb.push(o); });
t('a hidden place still holds its lights, but they sit under an invisible node', lb.length === 3 && nodeB.visible === false);
pl.show([{ name: 'a', light: 'day' }], 3, cam);
t('a place that comes back is rebuilt (builds: a = 2) and looks the same', pl.stats().builds.a === 2 && pl.stats().visible.join() === 'a');
let thrown = false; try { pl.show([{ name: 'zzz', light: 'day' }], 4, cam); } catch (e) { thrown = /unknown place/.test(e.message); }
t('an unknown place name throws (a typo must not render an empty world)', thrown);

// geometry of an evicted place is disposed (three fires 'dispose' on the geometry)
{
  const r2 = new THREE.Group(); let disposed = 0;
  const p2 = new Places(r2, [{ name: 'x', at: S(0), build: (root, rig, at) => { const g = new THREE.BoxGeometry(1, 1, 1); g.addEventListener('dispose', () => disposed++); root.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial())); } }, { name: 'y', at: S(1), build: setOf('y', 0) }], { keep: 1 });
  p2.show([{ name: 'x', light: 'day' }], 0, cam); p2.show([{ name: 'y', light: 'day' }], 1, cam);
  t('eviction disposes the geometry of the place that left (GPU memory comes back)', disposed === 1 && !p2.nodeOf('x'));
}
// two places asked at once (a link window): both visible, both lit by their own light
{
  const r3 = new THREE.Group(), p3 = new Places(r3, defs, { keep: 3 });
  p3.show([{ name: 'a', light: 'day' }, { name: 'b', light: 'night' }], 0, cam);
  t('two places asked together are both visible', p3.stats().visible.sort().join() === 'a,b' && p3.stats().lights === 6);
}
// lazy: false builds everything at boot
{ const p4 = new Places(new THREE.Group(), defs, { lazy: false, keep: 6 }); t('lazy: false builds every place at boot (all hidden)', p4.stats().built.length === 6 && p4.stats().visible.length === 0); }

// ---- onetake.js: a take built here (no project story needed): links are hidden, continuous and linted
const ON = await imp('onetake.js');
const pose = (pos, look, fov) => () => ({ pos, look, fov });
const two = (p1, p2) => (a) => [{ word: a, s: pose(...p1) }, { word: a + 75, s: pose(...p2), dur: 36 }];
const mk = (links, dirs = []) => ON.buildTake(links.map((k, i) => ({ place: 'p' + i, at: [i * 5000, 0, 0], light: 'day', sun: [200, 45], frames: 150, beats: two([[0, 3, 10 + i], [0, 3, -20], 55 + i], [[3, 3, 6], [0, 3, -20], 50]), link: k ? { kind: k, ...(dirs[i] ? { dir: dirs[i] } : {}) } : undefined })));
const take = mk(['sky', 'trigger', 'whip', 'sky', 'trigger', null], [0, 1, 1, 0, -1]);
const fnd = ON.lintTake(take, { MODES: take.MODES });
console.log('   lint of a 6-place take: ' + (fnd.length ? fnd.map((x) => x.code + ' ' + x.msg).join('\n   ') : 'clean'));
t('a six-place take has 5 hidden swaps, 6 shots, and always ONE layer (no second render slot)', take.swaps.length === 5 && take.SHOTS.length === 6 && [0, 149, 150, 400, 899].every((f) => take.layersAt(f).length === 1));
t('lintTake finds nothing wrong in a well-formed take', fnd.filter((x) => x.fail).length === 0);
const cm = (f) => take.camAt(take.idOfFrame(f) + 1, f), ang = (a, b) => { const d = (c) => { const v = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]]; const l = Math.hypot(...v); return v.map((x) => x / l); }; const x = d(a), y = d(b); return Math.acos(Math.max(-1, Math.min(1, x[0] * y[0] + x[1] * y[1] + x[2] * y[2]))) * 180 / Math.PI; };
const sw = take.swaps; const sky = sw[0];
t('sky: the lens looks the same way on both sides of the swap (< 1 deg) and is 25+ deg above the horizon at the frame bottom', ang(cm(sky.f - 1), cm(sky.f)) < 1 && (() => { const c = cm(sky.f); const pitch = Math.asin((c.look[1] - c.pos[1]) / Math.hypot(c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2])) * 180 / Math.PI; return pitch - c.fov / 2 >= 25; })());
const wh = sw[2], wa = ang(cm(wh.f - 2), cm(wh.f - 1)), wb = ang(cm(wh.f), cm(wh.f + 1));
t('whip: 12+ deg per frame at the swap, same speed on both sides', wa >= 12 && wb >= 12 && Math.abs(wa - wb) / Math.max(wa, wb) < 0.3, `${wa.toFixed(1)} / ${wb.toFixed(1)} deg per frame`);
t('whip: MOTION_BLUR covers the frames on both sides of the swap', take.MODES.some((m) => wh.f - 1 >= m.a && wh.f - 1 <= m.b) && take.MODES.some((m) => wh.f >= m.a && wh.f <= m.b));
const tr = sw[1], oa = take.occluderAt(tr.f - 1), ob = take.occluderAt(tr.f);
t('trigger: a pillar hides 100 % of the frame on the last frame before and the first frame after the swap', ON.coverOf(cm(tr.f - 1), oa) > 0.999 && ON.coverOf(cm(tr.f), ob) > 0.999, `${(ON.coverOf(cm(tr.f - 1), oa) * 100).toFixed(0)} % / ${(ON.coverOf(cm(tr.f), ob) * 100).toFixed(0)} %`);
t('trigger: the pillar is NOT covering the frame 20 frames before the swap, nor 20 after (it wipes in and out)', ON.coverOf(cm(tr.f - 20), take.occluderAt(tr.f - 20)) < 0.5 && ON.coverOf(cm(tr.f + 20), take.occluderAt(tr.f + 20)) < 0.5);
t('trigger: no pillar outside the link windows', take.occluderAt(60) === null && take.occluderAt(tr.f + 40) === null);
// the lint must catch the mistakes it exists for
const bad1 = ON.lintTake(mk(['sky', 'sky', 'sky', 'sky', 'sky', null]), { MODES: [] }).map((x) => x.code);
t('lint: the same link twice in a row is a failure (LINKRUN)', bad1.includes('LINKRUN'));
const lg = mk(['whip', 'trigger', 'sky', 'whip', 'trigger', null], [1, 1, 0, 1, 1]);
t('lint: a whip without MOTION_BLUR is a failure (WHIPBLUR)', ON.lintTake(lg, { MODES: [] }).some((x) => x.code === 'WHIPBLUR'));
const mixed = ON.buildTake([0, 1].map((i) => ({ place: 'q' + i, at: [i * 5000, 0, 0], light: i ? 'night' : 'day', sun: [200, 45], frames: 150, beats: two([[0, 3, 10], [0, 3, -20], 55], [[3, 3, 6], [0, 3, -20], 50]), link: i ? undefined : { kind: 'sky' } })));
t('lint: a sky swap between two different light presets is a failure (SKYSAME)', ON.lintTake(mixed, {}).some((x) => x.code === 'SKYSAME'));
const low = ON.buildTake([0, 1].map((i) => ({ place: 'r' + i, at: [i * 5000, 0, 0], light: 'day', sun: [200, 45], frames: 150, beats: two([[0, 3, 10], [0, 3, -20], 55], [[3, 3, 6], [0, 3, -20], 50]), link: i ? undefined : { kind: 'sky', pitch: 30 } })));
t('lint: a sky swap with the lens too low is a failure (SKYCOVER)', ON.lintTake(low, {}).some((x) => x.code === 'SKYCOVER'));
const tight = ON.buildTake([0, 1].map((i) => ({ place: 's' + i, at: [i * 5000, 0, 0], light: 'day', sun: [200, 45], frames: 150, beats: two([[0, 3, 10], [0, 3, -20], 55], [[3, 3, 6], [0, 3, -20], 50]), link: i ? undefined : { kind: 'trigger', width: 0.3 } })));
t('lint: a pillar too narrow to hide the swap is a failure (TRIGGER)', ON.lintTake(tight, {}).some((x) => x.code === 'TRIGGER'));
console.log(bad ? `\n${bad} test(s) FAILED` : '\nall tests passed'); process.exit(bad ? 1 : 0);
