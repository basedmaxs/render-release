// "Who stands still?"  node motion.mjs [projectDir] [--max-still 1.0] [--min-active 80] [--fps 30]
// Loads the choreography (src/choreo.ts -> web/choreo.js: SCENES, sceneOfShot) and the shot list (web/story.js: SHOTS), samples every frame of every
// character (engine/action.ts, audit()) and reports, per character and shot: the share of frames in which the BODY moves (position, walk, arm,
// hop, sit / stand), the longest stretch without any body movement, and the distance walked. Face-only life (talk, nod, glance, blink, the
// breathing idle) does not count. Exit code 1 if anybody stands still longer than --max-still seconds or moves in fewer than --min-active % of frames.
// Run it after `node build.mjs .` and BEFORE the stills: it needs no browser and takes a second.
// Per shot (docs/staging.md section 6):
//   LEN     the shot is outside 1.4-6 s (warning only)
//   PROP    nobody in the shot touches an object. Touch = a held / carried item, a reach / point / type / swing gesture, a hammer. FAIL when there is none and no full-body move either;
//           WARNING when the only business is full-body (walk / run / hop / sit / rise: allowed when nothing in the scene can be touched, docs/staging.md section 6).
//           Free gestures (handsUp, clap, shrug, cross, toFace, wave) with no item are NOT a touch.
//   PHASES  the busiest actor has fewer than 3 phases (anticipation, peak, follow-through): at least 2 beats, or one outback / jab / ping gesture
//   CUT     a cut that falls on a still pose: some body must be moving in the 5 frames before the end of A AND in the 5 frames after the start of B (cut on action,
//           cutSides() in engine/cutcheck.ts checks each side on its own: a shot that is still from frame 0 is reported on its B side)
// --max-still defaults to 0.7 s (v16: 1.0), --min-active to 85 %: starting values, judge them on the stills.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? +args[i + 1] : d; };
const P = path.resolve(args.find((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--'))) || '.');
const web = path.join(P, 'web');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));   // ESM copy: web/ has no package.json
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
let C, S, A, X;
try { [C, S, A] = [await imp('choreo.js'), await imp('story.js'), await imp('action.js')]; X = await imp('cutcheck.js').catch(() => null); }
catch (e) { console.log(`motion: cannot load the choreography (${e.message.split(' imported')[0]}).\n  A story needs src/choreo.ts exporting SCENES (scene key -> Track[]) and sceneOfShot(shot) (docs/staging.md section 6); run node build.mjs . first. No example ships a choreo.ts: copy work/choreo.template.ts (kit: example/patterns/choreo.ts) to src/choreo.ts, write the tracks of YOUR story and make sceneOfShot(shot) return a key of SCENES for each of your SHOTS (the characters of that example are single poses).`); process.exit(2); }
const fps = flag('--fps', S.FPS ?? 30), maxStill = flag('--max-still', 0.7), minActive = flag('--min-active', 85);
let bad = 0, rows = [];
const scenes = {};
for (const s of S.SHOTS) (scenes[C.sceneOfShot ? C.sceneOfShot(s) : (s.scene ?? String(s.id))] ??= []).push(s);
for (const [key, shots] of Object.entries(scenes)) {
  const tracks = C.SCENES[key];
  if (!tracks) { console.log(`motion: shot ${shots.map((s) => s.id)} plays scene "${key}" but SCENES has no such key`); bad++; continue; }
  const ranges = shots.map((s) => ({ id: s.id, a: 0, b: s.b - s.a }));
  const r = A.audit(tracks, ranges, Math.max(...ranges.map((x) => x.b)), { fps, maxStill, minActive });
  rows.push(...r.rows.map((x) => ({ scene: key, ...x }))); for (const p of r.problems) { console.log(`[${key}] ${p}`); bad++; }
}
// ---- shot length, prop business, three phases, cut on action
const THREE = new Set(['outback', 'jab', 'ping']);
const sceneTracks = (s) => C.SCENES[C.sceneOfShot ? C.sceneOfShot(s) : (s.scene ?? String(s.id))] ?? [];
for (const s of S.SHOTS) {
  const len = s.b - s.a, sec = len / fps, tracks = sceneTracks(s);
  if (sec < 1.4 - 1e-6 || sec > 6.0 + 1e-6) console.log(`LEN    shot ${s.id}: ${sec.toFixed(2)} s (a framing is about 2.1 s, never over 6 s; a long shot needs camera beats: docs/camera.md)`);
  let best = 0, three = false; const free = new Set();
  for (const t of tracks) {
    const bs = t.beats.filter((b) => b.b > 0 && b.a < len && !String(b.tag).startsWith('idle'));
    if (bs.length > best) best = bs.length;
    if (bs.some((b) => THREE.has(b.o?.shape) || THREE.has(A.DEFAULT?.[b.gesture]?.[0]))) three = true;
    for (const b of bs) if (b.gesture && !A.OBJECT_GESTURES.has(b.gesture)) free.add(b.gesture);
  }
  const { touch, body } = A.interactions(tracks, 0, len);
  if (tracks.length && !touch.length) {
    const freeNote = free.size ? ` (${[...free].join(' / ')} with no item is not a touch)` : '';
    if (body.length) console.log(`PROP   shot ${s.id}: no object is touched, only full-body moves (${body.join(', ')})${freeNote}. Fine when nothing in the scene can be touched; otherwise give a hand an object (docs/staging.md section 6).`);
    else { console.log(`PROP   shot ${s.id}: nobody touches anything: no item, no reach / point / type / swing / hammer, and no walk / hop / sit / rise either${freeNote}. Give a hand an object or give the body a step (docs/staging.md section 6).`); bad++; }
  }
  if (tracks.length && best < 2 && !three) { console.log(`PHASES shot ${s.id}: the busiest actor has ${best} beat and no outback / jab gesture: write anticipation + peak + follow-through (e.g. lean in -> grab -> object shifts).`); bad++; }
}
if (X) {
  const L = S.SHOTS;
  for (let i = 1; i < L.length; i++) {
    const ta = sceneTracks(L[i - 1]), tb = sceneTracks(L[i]), la = L[i - 1].b - L[i - 1].a;
    const r = X.cutSides(ta, la, tb, 0, fps);                       // last 5 frames of A, first 5 frames of B (each shot has its own local frames)
    for (const n of r.notes) { console.log(`CUT    cut ${L[i - 1].id} -> ${L[i].id} (frame ${L[i].a}): ${n}`); bad++; }
  }
}
console.log('\nscene          who      shot  frames  body-active  longest still        walked   beats');
for (const r of rows) console.log(`${r.scene.padEnd(14)} ${r.name.padEnd(8)} ${String(r.shot).padStart(4)}  ${String(r.frames).padStart(6)}  ${(r.activePct + ' %').padStart(10)}  ${(r.longestStill.toFixed(2) + ' s @' + r.stillAt).padEnd(18)}  ${(r.travel.toFixed(1) + ' m').padStart(7)}  ${String(r.beats).padStart(5)}`);
console.log(bad ? `\n${bad} problem(s): fix them before the stills (docs/staging.md section 6).` : '\nOK: everybody moves their body at least every ' + maxStill + ' s.');
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
