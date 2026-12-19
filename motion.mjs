// "Who stands still?"  node motion.mjs [projectDir] [--max-still 2.0] [--min-active 40] [--fps 30]
// Loads the choreography (src/choreo.ts -> web/choreo.js: SCENES = CharSpec lists, sceneOfShot) and the shot list (web/story.js: SHOTS), samples every frame of every
// character with engine/character.ts castAt() and reports, per character and shot: the share of frames in which the BODY is in deliberate motion (a gesture on its way,
// a walk, a nod, a hop; the breathing sway does not count), the longest stretch without it, the distance walked and the number of beats (pose keys + face keys + nods).
// Exit code 1 if anybody holds still longer than --max-still seconds. Run it after `node build.mjs .` and BEFORE the stills: no browser, takes a second.
// Per shot (docs/staging.md):
//   LEN     the shot is outside 1.4-6 s (warning only)
//   PROP    nobody in the shot holds or offers anything (hold, offer / point / water / holdUp / present poses) and nobody walks: WARNING (a character beside nothing)
//   BEATS   the busiest character has fewer than 2 beats in the shot: FAIL (a gesture needs a face or a second pose to answer it)
//   ALIVE   a character has alive: false (dead-still holds) without being told why: WARNING
//   PLACES  fewer than 1 location per 10 s of film (60 s = 6; a place counts after 3 s on screen), or a shot without `place`: FAIL (docs/locations.md)
//   CUT     a cut that falls on a still pose: some body must be in motion in the 5 frames before the end of A AND in the 5 frames after the start of B (cut on action)
// Camera grammar (v24.1, engine/camlint.ts, docs/camera.md; needs camAt() in story.ts; ShotDef may carry `approach`, `axis`, `jump`):
//   OPEN    the first shot of every place (also a return to a place) is a WS or EWS AND something moves toward the lens: a walker that gets 1 m closer, or ShotDef.approach = "what" (a train, a car, a crowd)
//   JUMP    two shots in a row at one place must differ by one size step (or to / from an INSERT) or by 30 degrees round the subject; ShotDef.jump = "why" lets a deliberate match cut through
//   AXIS    at a cut at one place the camera stays on the same side of the line between the two people; ShotDef.axis = "why" lets a deliberate cross through
//   PUSH    no more than 3 push-ins in a row;   RHYTHM  never the same move type (PUSH / PULL / ORBIT / PAN / HOLD) in two shots in a row
//   VIA     a place change is a preset (ShotDef.via): MATCH (same shape, same spot on screen, hard cut), PUSHTHRU (surface fills the frame at the end of A and at the start of B, 1-4 frame swap), FOLLOW (one camera across the cut), dissolve 4-12 f; TRANS warns when the presets are all the same
//   TAKE    (v24.3, stories that export TAKE from engine/onetake.ts) SKYMATCH / SKYSAME / SKYCOVER, WHIPSPEED / WHIPBLUR, TRIGGER (pillar hides 100 % of the frame at the swap, same sideways speed), LINKRUN (same link twice in a row), MOVERUN (3 of the same move in a row), LINKLEN
//   SPEED   a move faster than 0.6 frame widths/s or 25 %/s (warning: needs MOTION_BLUR or a longer glide);   MIX  the share of each size against the reference (warning over 20 points)
//   SEMI ONE TAKE (v25, characters that act and a camera that follows; engine/actions.ts, engine/followcam.ts):
//   FACETALK  while a character TALKS (CharSpec.talk) the lens is on the FRONT of the speaker (the body within 0.7 rad of the lens, MS or closer, in the picture): FAIL. A character that ACTS (acts) needs no face.
//   ACTFRAME  while a character ACTS the figure is in the picture (85 % of the frames): FAIL
//   NARRFRAME (v26, stories that use engine/narrator.ts narrate()): every cue's target is inside the portrait picture, nothing in avoid[] stands in front of it; ACTFRAME is then informational (docs/narrator.md)
//   ACTS      an act with an unknown kind, an empty window, a shot / throw outside its window, or a climb without `rise`: FAIL
//   CUTACT    a hard cut INSIDE a leg (TAKE.cuts) falls on a still body: both sides must move (cut on action): FAIL
//   In a take (story.ts exports TAKE) the checks written for 2-second framings are relaxed: LEN, OPEN after the first leg, PUSH, RHYTHM, TRANS and the CUT between legs (a hidden swap is not a cut); MOVERUN and LINKRUN of the take lint replace them.
// Writes work/camera_plan.json (sizes, moves, mix) for tools/camera_compare.py.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const args = process.argv.slice(2), flag = (n, d) => { const i = args.indexOf(n); return i >= 0 ? +args[i + 1] : d; };
const P = path.resolve(args.find((a, i) => !a.startsWith('--') && (i === 0 || !args[i - 1].startsWith('--'))) || '.');
const web = path.join(P, 'web');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'motion-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));   // ESM copy: web/ has no package.json
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
{ const nm = path.join(tmp, 'node_modules', 'three'); fs.mkdirSync(nm, { recursive: true }); for (const f of ['three.module.js', 'three.core.js']) if (fs.existsSync(path.join(web, 'lib', f))) fs.copyFileSync(path.join(web, 'lib', f), path.join(nm, f)); fs.writeFileSync(path.join(nm, 'package.json'), '{"name":"three","type":"module","main":"three.module.js","exports":{".":"./three.module.js"}}'); }   // the story files import three (held props): node needs to find it
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
let C, S, K, CL, NOCAST = false;
const noLoad = (e, what, hint) => { console.log(`motion: cannot load ${what} (${e.message.split(' imported')[0]}).\n  ${hint}`); process.exit(2); };
try { [S, K, CL] = [await imp('story.js'), await imp('character.js'), await imp('camlint.js')]; }
catch (e) { noLoad(e, 'the story', 'Run node build.mjs . first; src/story.ts must build (docs/story-layer.md).'); }
// look-development scaffolds (setup.sh <dir> sets | onetake) have places and a camera but no people: story.ts says so with `export const NO_CAST = true`, and only then the character checks are skipped.
if (fs.existsSync(path.join(tmp, 'choreo.js'))) { try { C = await imp('choreo.js'); } catch (e) { noLoad(e, 'the choreography', 'A story needs src/choreo.ts exporting SCENES (scene key -> CharSpec[]) and sceneOfShot(shot) (docs/staging.md); run node build.mjs . first. Start from work/choreo.template.ts (kit: example/patterns/choreo.ts).'); } }
else if (S.NO_CAST === true) { C = { SCENES: {}, sceneOfShot: (s) => String(s.id) }; NOCAST = true; console.log('NOCAST story.ts exports NO_CAST = true: no people, so the character checks (STILL, ACTIVE, BEATS, OPEN mover) are skipped; places, TAKE and (unless LOOKDEV) camera checks run.'); }
else noLoad(new Error('src/choreo.ts is missing'), 'the choreography', 'A story needs src/choreo.ts exporting SCENES (scene key -> CharSpec[]) and sceneOfShot(shot) (docs/staging.md); run node build.mjs . first. Start from work/choreo.template.ts (kit: example/patterns/choreo.ts). A scene with no people at all (a look-development set) exports NO_CAST = true from story.ts instead.');
const fps = flag('--fps', S.FPS ?? 30), maxStill = flag('--max-still', 2.0), minActive = flag('--min-active', 40), CAM = { x: 0, z: 100 }, MOVE = 0.012;
let bad = 0; const rows = [];
let NARR = []; try { NARR = (await imp('narrator.js')).MARKS ?? []; } catch { /* a story without engine/narrator.ts */ }
const NARRATED = NARR.length > 0;   // narrator camera (docs/narrator.md): the SENTENCE decides what is in the picture, so ACTFRAME (actors in the picture) is informational and NARRFRAME judges the camera
// ONE TAKE (v24.3): a story that exports TAKE (engine/onetake.ts buildTake) gets the take checks: hidden swaps match across the swap, the pillar covers the frame, the whip is fast and blurred, no link or move three times in a row
if (S.TAKE) { const ON = await imp('onetake.js'); for (const x of ON.lintTake(S.TAKE, S, fps)) { console.log(`${x.fail ? 'TAKE   ' : 'TAKE?  '}${x.code}: ${x.msg}`); if (x.fail) bad++; } console.log(`TAKE   ${S.TAKE.legs.length} places, ${S.TAKE.swaps.length} hidden swaps: ${S.TAKE.swaps.map((w) => w.kind).join(', ')}`); }
const TAKEMODE = !!S.TAKE;
const sceneKey = (s) => (C.sceneOfShot ? C.sceneOfShot(s) : (s.scene ?? String(s.id)));
const specs = (s) => C.SCENES[sceneKey(s)] ?? [];
const flat = (a) => { const o = []; const walk = (v) => { if (typeof v === 'number') o.push(v); else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => { if (typeof x === 'number' && k !== 'step') o.push(x); else if (typeof x !== 'string' && typeof x !== 'boolean') walk(x); }); }; walk(a); return o; };
/** how much the body changes between local frame g and g + 1: joint angles, hand gesture progress, hand / foot offsets; a walk counts as a full move */
const step = (sp, g) => { const a = K.castAt(sp, g, CAM), b = K.castAt(sp, g + 1, CAM); if (a.walking || b.walking) return 1; const x = flat([a.act.lean, a.act.tilt, a.act.crouch, a.act.headX, a.act.headY, a.act.headZ, a.act.hands.map((h) => h.t), a.act.handShift, a.act.footLift, a.y, a.x]), y = flat([b.act.lean, b.act.tilt, b.act.crouch, b.act.headX, b.act.headY, b.act.headZ, b.act.hands.map((h) => h.t), b.act.handShift, b.act.footLift, b.y, b.x]); return x.reduce((s, v, i) => s + Math.abs(v - (y[i] ?? v)), 0); };
const stepsOf = (sp, len) => Array.from({ length: Math.max(0, len - 1) }, (_, g) => step(sp, g));
const OBJECT_POSES = new Set(['offer', 'point', 'water', 'holdUp', 'present']);
const seenBeats = new Map();
for (const s of S.SHOTS) {
  const len = s.b - s.a, sec = len / fps, sp = specs(s);
  if (!TAKEMODE && (sec < 1.4 - 1e-6 || sec > 6.0 + 1e-6)) console.log(`LEN    shot ${s.id}: ${sec.toFixed(2)} s (a framing is about 2.1 s, never over 6 s; a long shot needs camera beats: docs/camera.md)`);
  if (!NOCAST && !C.SCENES[sceneKey(s)]) { console.log(`motion: shot ${s.id} plays scene "${sceneKey(s)}" but SCENES has no such key`); bad++; continue; }
  let best = 0, touch = false;
  for (const c of sp) {
    const st = stepsOf(c, len), moving = st.map((v) => v > MOVE);
    let still = 0, longest = 0, at = 0, run = 0;
    moving.forEach((m, i) => { if (m) run = 0; else { run++; if (run > longest) { longest = run; at = i - run + 1; } } });
    const active = moving.length ? Math.round((100 * moving.filter(Boolean).length) / moving.length) : 0;
    const beats = (c.poses ?? []).filter((p) => p.at > 0 && p.at <= len + 5).length + (c.faces ?? []).filter((f) => f.word > 0 && f.word <= len + 5).length + (c.nods ?? []).filter((n) => n > 0 && n <= len).length + (c.walk && c.walk.end > 0 && c.walk.start < len ? 1 : 0) + (c.acts ?? []).filter((k) => k.to > 0 && k.from < len).length + (c.acts ?? []).reduce((n, k) => n + (k.shots ?? []).filter((t) => t > 0 && t <= len).length, 0);
    const walked = c.walk ? Math.hypot(c.walk.to[0] - c.walk.from[0], c.walk.to[1] - c.walk.from[1]) : 0;
    best = Math.max(best, beats);
    if ((c.hold ?? []).length || (c.poses ?? []).some((p) => OBJECT_POSES.has(p.value)) || c.walk || (c.acts ?? []).length) touch = true;
    if (c.alive === false) console.log(`ALIVE  shot ${s.id} ${c.id}: alive: false (dead-still holds). Only on purpose: a statue, a frozen reaction.`);
    if (longest / fps > maxStill) { console.log(`STILL  shot ${s.id} ${c.id}: no deliberate body motion for ${(longest / fps).toFixed(2)} s from frame ${at} (max ${maxStill} s): add a pose, a nod or a face change there (docs/staging.md).`); bad++; }
    if (active < minActive) { console.log(`ACTIVE shot ${s.id} ${c.id}: the body is in motion in ${active} % of the frames (min ${minActive} %).`); bad++; }
    rows.push({ scene: sceneKey(s), name: c.id, shot: s.id, frames: len, active, longest: longest / fps, at, walked, beats });
  }
  if (sp.length && !touch) console.log(`PROP   shot ${s.id}: nobody holds, offers or points at anything and nobody walks. Fine when nothing in the scene can be touched; otherwise give a hand an object (hold, offer, point).`);
  if (sp.length && best < 2) { console.log(`BEATS  shot ${s.id}: the busiest character has ${best} beat(s): write a pose and a face that answers it (anticipation, peak, follow-through).`); bad++; }
}
// ---- locations: at least 1 per 10 s of film (60 s = 6), each on screen 3 s or more in total (docs/locations.md)
{
  const totalSec = (S.TOTAL ?? S.SHOTS[S.SHOTS.length - 1].b) / fps, PS = Number(process.env.PLACES_SECONDS) > 0 ? Number(process.env.PLACES_SECONDS) : 10, need = Math.ceil(totalSec / PS - 1e-9), secs = {};
  if (PS !== 10) console.log(`PLACES note: threshold relaxed to 1 location per ${PS} s by PLACES_SECONDS (default 10; docs/locations.md says change the story instead)`);
  for (const s of S.SHOTS) { const k = s.place; if (k) secs[k] = (secs[k] ?? 0) + (s.b - s.a) / fps; }
  const counted = Object.entries(secs).filter(([, t]) => t >= 3 - 1e-6), thin = Object.entries(secs).filter(([, t]) => t < 3 - 1e-6);
  const noPlace = S.SHOTS.filter((s) => !s.place).map((s) => s.id);
  if (noPlace.length) { console.log(`PLACES shot ${noPlace.join(', ')} has no place: write place: "<name>" on every shot in src/story.ts (docs/locations.md).`); bad++; }
  if (counted.length < need) { console.log(`PLACES ${counted.length} location(s) for ${totalSec.toFixed(1)} s, need at least ${need} (1 per 10 s: 60 s = 6). Counted: ${counted.map(([k, t]) => k + ' ' + t.toFixed(1) + ' s').join(', ') || 'none'}.${thin.length ? ' Under 3 s, not counted: ' + thin.map(([k, t]) => k + ' ' + t.toFixed(1) + ' s').join(', ') + '.' : ''} Add places or give the short ones more time (docs/locations.md).`); bad++; }
  else console.log(`PLACES ok: ${counted.length} locations for ${totalSec.toFixed(1)} s (need ${need}): ${counted.map(([k, t]) => k + ' ' + t.toFixed(1) + ' s').join(', ')}`);
}
{
  const L = S.SHOTS, win = 5, moveIn = (s, a, b) => specs(s).length === 0 ? Infinity : Math.max(...specs(s).map((c) => Math.max(0, ...Array.from({ length: Math.max(0, b - a) }, (_, i) => step(c, a + i)))));
  for (let i = 1; i < L.length; i++) {
    const A = L[i - 1], B = L[i], la = A.b - A.a, a = moveIn(A, Math.max(0, la - win - 1), la - 1), b = moveIn(B, 0, win);
    if (TAKEMODE) continue;   // legs of a take are joined by hidden swaps (sky / whip / trigger), not cuts: the take lint checks them
    if (a < MOVE * 2) { console.log(`CUT    cut ${A.id} -> ${B.id} (frame ${B.a}): A side: no body moves in the last ${win} frames of the shot before the cut: start the move before the cut`); bad++; }
    if (b < MOVE * 2) { console.log(`CUT    cut ${A.id} -> ${B.id} (frame ${B.a}): B side: no body moves in the first ${win} frames of the shot after the cut: open the shot inside the move, not on a held pose`); bad++; }
  }
}
// ---- camera grammar: sizes, openings, continuity, rhythm (v24.1)
const camRows = [];
const LOOKDEV = S.LOOKDEV === true;   // `export const LOOKDEV = true` in story.ts: a look-development sampler (example/sets), not a film: no camera grammar to judge
if (LOOKDEV) console.log('CAMERA story.ts exports LOOKDEV = true: a look-development sampler, the camera checks (OPEN, JUMP, AXIS, PUSH, RHYTHM, TRANS, MIX) were not run');
else if (typeof S.camAt === 'function') {
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), L = S.SHOTS;
  const subjectAt = (s, g) => {   // the people the lens is about: those within 4 m (ground) of the look point; none = a place or an object
    const cam = S.camAt(s.id, g), lf = g - s.a, near = specs(s).map((c) => ({ c, p: K.castAt(c, lf, CAM) })).filter(({ p }) => Math.hypot(p.x - cam.look[0], p.z - cam.look[2]) < 4);
    if (!near.length) return null;
    const h = Math.max(...near.map(({ c }) => (K.resolveWear(c.who).size === 'kid' ? 1.3 : 1.7) * (c.scale ?? 1)));
    return { center: [near.reduce((t, { p }) => t + p.x, 0) / near.length, 0.5 * h, near.reduce((t, { p }) => t + p.z, 0) / near.length], height: h };
  };
  const at = (s, g) => ({ cam: S.camAt(s.id, g), sub: subjectAt(s, g) });
  const pair = (s, g) => { const ids = specs(s).map((c) => c.id).sort(), ps = ids.map((id) => specs(s).find((c) => c.id === id)); if (ps.length >= 2) { const a = K.castAt(ps[0], g - s.a, CAM), b = K.castAt(ps[1], g - s.a, CAM); return { key: ids.slice(0, 2).join('+'), a: [a.x, 0, a.z], b: [b.x, 0, b.z] }; } const c = ps[0]; if (c && c.look) { const a = K.castAt(c, g - s.a, CAM); return { key: c.id + '>look', a: [a.x, 0, a.z], b: [c.look[0], 0, c.look[1]] }; } return null; };
  for (const s of L) {
    const lk = TAKEMODE ? S.TAKE.segments.filter((sg) => sg.kind === 'link' && sg.leg === s.id - 1) : [], a0 = lk.find((sg) => sg.a === s.a)?.b ?? s.a, b0 = lk.find((sg) => sg.a !== s.a)?.a ?? s.b;   // a take: the tilt, whip or slide of a link is not the leg's own move
    const a = s.a, z = s.b - 1, A = at(s, a), Z = at(s, z), mv = CL.moveOf((g) => S.camAt(s.id, g), (g) => subjectAt(s, g), a0, b0, fps);
    camRows.push({ id: s.id, place: s.place, a, b: s.b, size0: CL.sizeOf(A.cam, A.sub), size1: CL.sizeOf(Z.cam, Z.sub), az0: CL.azimuth(A.cam, A.sub), az1: CL.azimuth(Z.cam, Z.sub), move: mv.move, peakPan: mv.peakPan, peakZoom: mv.peakZoom, s });
  }
  // OPEN: the opening of every new place. After a match cut or a push-through the opening starts on the matched frame / the surface, so it is judged once it has settled (match 45 frames in, push-through 30, when the pull-away is over);
  // a follow arrives in the middle of a move and is judged by FOLLOW below
  camRows.forEach((r, i) => {
    if (i && r.place === camRows[i - 1].place) return;
    if (TAKEMODE && i > 0) return;   // after a hidden swap the lens follows the people: only the first leg must open wide
    const s = r.s, kind = s.via?.kind, settle = kind === 'match' ? Math.min(r.b - 1, r.a + 45) : kind === 'push' || kind === 'sky' || kind === 'whip' || kind === 'trigger' ? Math.min(r.b - 1, r.a + 30) : r.a, w0 = settle - r.a;
    if (kind === 'follow') return;
    const A = at(s, settle), size = CL.sizeOf(A.cam, A.sub);
    if (size !== 'WS' && size !== 'EWS') { console.log(`OPEN   shot ${s.id} (${r.place || 'place?'} opens): ${kind && kind !== 'dissolve' ? 'after the ' + kind + ' ' : 'starts '}as ${size}, a new place opens on a wide shot (WS / EWS) with something moving toward the lens (docs/camera.md)`); bad++; }
    let mover = '', hidden = '';
    for (const c of specs(s)) if (c.walk && c.walk.end > w0 && c.walk.start < Math.min(s.b - s.a, w0 + 60)) {
      const f0 = Math.max(0, c.walk.start, w0), f1 = Math.min(s.b - s.a, c.walk.end, w0 + 75), p0 = K.castAt(c, f0, CAM), p1 = K.castAt(c, f1, CAM), d0 = dist(A.cam.pos, [p0.x, 0.9, p0.z]), d1 = dist(A.cam.pos, [p1.x, 0.9, p1.z]);
      if (d0 - d1 < 1.0) continue;
      let seen = 0, all = 0; for (let f = f0; f <= Math.min(f1, w0 + 30); f += 3) { const p = K.castAt(c, f, CAM); all++; if (CL.inFrame(S.camAt(s.id, s.a + f), [p.x, 0.9, p.z], 1.05)) seen++; }   // the mover must be in the picture in the first second of the settled opening
      if (all && seen / all >= 0.5) { mover = `${c.id} walks ${(d0 - d1).toFixed(1)} m toward the lens`; break; }
      hidden = c.id;
    }
    if (!mover && hidden && !s.approach) { console.log(`OPEN   shot ${s.id} (${r.place || 'place?'} opens): ${hidden} walks toward the lens but is outside the picture in the first second: frame the opening so the mover is seen`); bad++; mover = 'x'; }
    if (!mover && s.approach) mover = `declared: ${s.approach}`;
    if (!mover && !NOCAST) { console.log(`OPEN   shot ${s.id} (${r.place || 'place?'} opens): nothing moves toward the lens: let a character walk toward it (walk, still moving once the opening has settled) or name what does in ShotDef.approach (a train, a car, a crowd that really moves toward the lens in world.ts)`); bad++; }
    else if (mover && process.env.CAM_VERBOSE) console.log(`OPEN   ok shot ${s.id}: ${size}, ${mover}`);
  });
  // VIA: how the film enters a shot at a place change (engine/transitions.ts): dissolve, match cut, push-through, follow
  const kinds = [];
  for (let i = 1; i < camRows.length; i++) {
    const p = camRows[i - 1], r = camRows[i], s = r.s; if (p.place === r.place) continue;
    const kind = s.via?.kind ?? (S.XFADE && S.XFADE[s.id] ? 'dissolve' : 'cut'), x = S.XFADE ? S.XFADE[s.id] ?? 0 : 0, cA = S.camAt(p.id, p.b - 1), cB = S.camAt(s.id, s.a), ev = (v, f) => (typeof v === 'function' ? v(f) : v);
    kinds.push(kind);
    if (kind === 'cut') console.log(`VIA    shot ${s.id}: a place change with a hard cut and no preset: use ShotDef.via (dissolve, match, push or follow)`);
    if (kind === 'dissolve' && (x < 4 || x > 12)) console.log(`VIA    shot ${s.id}: a dissolve of ${x} frames (6-8 reads as a dissolve, under 4 as a cut, over 12 as a fade)`);
    if (kind === 'match') {
      const qa = CL.ndc(cA, s.via.a), qb = CL.ndc(cB, s.via.b);
      if (!qa || !qb) { console.log(`MATCH  cut ${p.id} -> ${s.id}: the matched object is behind the lens in one of the two frames`); bad++; }
      else {
        const dx = Math.abs(qa.x - qb.x), dy = Math.abs(qa.y - qb.y), sa = dist(cA.pos, s.via.a) / Math.tan(cA.fov * Math.PI / 360), sb = dist(cB.pos, s.via.b) / Math.tan(cB.fov * Math.PI / 360), ratio = sb / sa;
        if (dx > 0.08 || dy > 0.08) { console.log(`MATCH  cut ${p.id} -> ${s.id}: the matched object moves ${(Math.max(dx, dy) * 50).toFixed(0)} % of the half-frame between the two frames (max 4 %): build shot ${s.id}'s first camera with matchCut(prev, a, b)`); bad++; }
        if (ratio < 0.85 || ratio > 1.18) { console.log(`MATCH  cut ${p.id} -> ${s.id}: the matched object changes size by ${((ratio - 1) * 100).toFixed(0)} % at the cut (max 15 %)`); bad++; }
      }
      if (x) { console.log(`MATCH  cut ${p.id} -> ${s.id}: a match cut is a HARD cut: remove the cross-fade (${x} frames)`); bad++; }
    }
    if (kind === 'push') {
      const dA = dist(cA.pos, ev(s.via.a, p.b - 1)), dB = dist(cB.pos, ev(s.via.b, s.a)), dA0 = dist(S.camAt(p.id, p.b - 14).pos, ev(s.via.a, p.b - 14)), dB1 = dist(S.camAt(s.id, s.a + 13).pos, ev(s.via.b, s.a + 13));
      if (dA > 0.6) { console.log(`PUSHTHRU shot ${p.id} ends ${dA.toFixed(1)} m from the surface it pushes into (max 0.6 m: the surface must fill the frame): use pushInto() with end <= 0.5`); bad++; }
      if (dB > 0.6) { console.log(`PUSHTHRU shot ${s.id} starts ${dB.toFixed(1)} m from its surface (max 0.6 m): use pullFrom() with start <= 0.5`); bad++; }
      if (dA0 < dA * 1.5) { console.log(`PUSHTHRU shot ${p.id}: the lens is not pushing in at the end of the shot (${dA0.toFixed(1)} m 13 frames before, ${dA.toFixed(1)} m at the end)`); bad++; }
      if (dB1 < dB * 1.5) { console.log(`PUSHTHRU shot ${s.id}: the lens is not pulling away at the start of the shot`); bad++; }
      if (x > 4) { console.log(`PUSHTHRU shot ${s.id}: the overlap of the swap is ${x} frames (1-4: the two surfaces fill the frame only for a moment)`); bad++; }
    }
    if (kind === 'follow') {
      const dp = dist(cA.pos, cB.pos), dl = dist(cA.look, cB.look), df = Math.abs(cA.fov - cB.fov);
      if (dp > 0.5 || dl > 0.8 || df > 1.5) { console.log(`FOLLOW cut ${p.id} -> ${s.id}: the camera jumps at the cut (${dp.toFixed(2)} m, look ${dl.toFixed(2)} m, fov ${df.toFixed(1)}): both shots must run the SAME camera function (track()) so the cut is invisible`); bad++; }
      if (x) console.log(`FOLLOW cut ${p.id} -> ${s.id}: a followed cut needs no cross-fade (${x} frames)`);
      if (S.SHOTS[p.id - 1].light !== s.light) console.log(`FOLLOW cut ${p.id} -> ${s.id}: the light changes (${S.SHOTS[p.id - 1].light} -> ${s.light}) at the cut: the lighting will pop; keep the preset or dissolve`);
    }
  }
  if (!TAKEMODE && kinds.length >= 3) { const cnt = {}; for (const k of kinds) cnt[k] = (cnt[k] || 0) + 1; const top = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; if (top[1] / kinds.length > 0.6) console.log(`TRANS  ${top[1]} of ${kinds.length} place changes are "${top[0]}": mix the presets (dissolve, match cut, push-through, follow); docs/camera.md`); }
  if (kinds.length) console.log('TRANS  place changes: ' + kinds.join(', '));
  // JUMP and AXIS at cuts inside one place
  for (let i = 1; i < camRows.length; i++) {
    const p = camRows[i - 1], r = camRows[i], s = r.s;
    if (p.place !== r.place) continue;
    const ch = CL.cutChange({ size: p.size1, az: p.az1 }, { size: r.size0, az: r.az0 });
    if (!ch.ok && !s.jump) { console.log(`JUMP   cut ${p.id} -> ${r.id} (frame ${r.a}): ${p.size1} -> ${r.size0}, ${ch.angle.toFixed(0)} deg round the subject: change the size by a step or the angle by 30 deg (or ShotDef.jump = "why" on shot ${r.id} for a deliberate match cut)`); bad++; }
    const pa = pair(p.s, p.b - 1), pb = pair(s, r.a);
    if (pa && pb && pa.key === pb.key) {
      const sa = CL.axisSide(S.camAt(p.id, p.b - 1), pa.a, pa.b), sb = CL.axisSide(S.camAt(s.id, r.a), pb.a, pb.b);
      if (sa && sb && sa !== sb && !s.axis) { console.log(`AXIS   cut ${p.id} -> ${r.id} (frame ${r.a}): the camera jumps to the other side of the line ${pa.key}: stay on one side, cross inside a shot (an orbit) or give ShotDef.axis = "why" on shot ${r.id}`); bad++; }
    }
  }
  // PUSH and RHYTHM
  const rh = CL.rhythm(camRows.map((r) => r.move));
  for (const i of (TAKEMODE ? [] : rh.pushes)) { console.log(`PUSH   shot ${camRows[i].id}: a ${'4th'} push-in in a row (shots ${camRows[i - 3].id}-${camRows[i].id}): pull out, orbit or hold one of them`); bad++; }
  for (const i of (TAKEMODE ? [] : rh.repeats)) { console.log(`RHYTHM shot ${camRows[i - 1].id} and ${camRows[i].id} both ${camRows[i].move}: change the move type (push / pull / orbit / pan / hold)`); bad++; }
  for (const r of camRows) {
    if (r.s.via?.kind === 'push' || camRows[camRows.indexOf(r) + 1]?.s.via?.kind === 'push') continue;   // the move into / out of a surface is the effect
    if (r.peakPan > 0.6) console.log(`SPEED  shot ${r.id}: the lens pans ${r.peakPan.toFixed(2)} frame widths/s (swoops over 0.6 need MOTION_BLUR, docs/visual-modes.md; normal moves stay under 0.3)`);
    if (r.peakZoom > 25) console.log(`SPEED  shot ${r.id}: the lens pushes / pulls ${r.peakZoom.toFixed(0)} %/s (normal 8, a fast pull-out 25)`);
  }
  // MIX: time share per size against the reference
  const rows = []; for (const r of camRows) for (let g = r.a; g < r.b; g += 5) { const q = at(r.s, g); rows.push({ size: CL.sizeOf(q.cam, q.sub), frames: Math.min(5, r.b - g) }); }
  const mix = CL.mixOf(rows), order = ['EWS', 'WS', 'MS', 'MCU', 'CU', 'INSERT'];
  console.log('MIX    ' + order.map((k) => `${k} ${mix[k].toFixed(0)} % (ref ${CL.REF_MIX[k]})`).join(' | '));
  for (const k of order) if (Math.abs(mix[k] - CL.REF_MIX[k]) > 20) console.log(`MIX    ${k} is ${mix[k].toFixed(0)} % of the film, the reference has ${CL.REF_MIX[k]} %: ${mix[k] > CL.REF_MIX[k] ? 'too much' : 'too little'} (warning: a short film may vary; judge it on the stills)`);
  console.log('\nshot  place        size start -> end   angle      move   pan fw/s  zoom %/s'); for (const r of camRows) console.log(`${String(r.id).padStart(4)}  ${String(r.place ?? '').padEnd(11)}  ${(r.size0 + ' -> ' + r.size1).padEnd(17)}  ${(r.az0.toFixed(0) + ' -> ' + r.az1.toFixed(0)).padEnd(9)}  ${r.move.padEnd(5)}  ${r.peakPan.toFixed(2).padStart(8)}  ${r.peakZoom.toFixed(1).padStart(8)}`);
  try { fs.mkdirSync(path.join(P, 'work'), { recursive: true }); fs.writeFileSync(path.join(P, 'work', 'camera_plan.json'), JSON.stringify({ fps, total: S.TOTAL, mix, ref: CL.REF_MIX, shots: camRows.map(({ s: _s, ...r }) => r) }, null, 1)); } catch {}
} else console.log('CAMERA story.ts has no camAt(): the camera checks (OPEN, JUMP, AXIS, PUSH, RHYTHM, MIX) were not run');
// ---- v25 SEMI ONE TAKE: the face when somebody talks, the actor in the picture, cut on action inside a leg
if (typeof S.camAt === 'function' && !LOOKDEV && !NOCAST) {
  const KINDS = new Set(['sweep', 'climb', 'drive', 'shoot', 'run', 'hammer', 'dig', 'push', 'carry', 'throw']), FACE_MAX = 0.7, TALK_MIN = 12;
  const inLink = (g) => TAKEMODE && S.TAKE.segments.some((sg) => sg.kind === 'link' && g >= sg.a && g < sg.b);
  const heightOf = (c) => (K.resolveWear(c.who).size === 'kid' ? 1.3 : 1.7) * (c.scale ?? 1);
  let talkN = 0, actN = 0;
  for (const s of S.SHOTS) {
    const len = s.b - s.a, at = s.at ?? [0, 0, 0];
    for (const c of specs(s)) {
      for (const k of c.acts ?? []) {
        const why = !KINDS.has(k.kind) ? `unknown kind "${k.kind}" (${[...KINDS].join(', ')})` : !(k.to > k.from) ? 'to must be after from' : k.to > len + 5 ? `ends at ${k.to}, the leg has ${len} frames` : k.kind === 'climb' && !k.rise ? 'a climb needs `rise` (metres gained)' : (k.kind === 'shoot' || k.kind === 'throw') && !(k.shots ?? []).length ? `${k.kind} needs \`shots\` (the frames of every ${k.kind === 'shoot' ? 'shot' : 'release'})` : (k.shots ?? []).some((t) => t < k.from || t > k.to) ? '`shots` outside the window from..to' : '';
        if (why) { console.log(`ACTS   shot ${s.id} ${c.id}: ${k.kind} ${k.from}-${k.to}: ${why}`); bad++; }
      }
      // FACETALK: while somebody talks the lens is on the front of the speaker, MS or closer, and the head is in the picture
      let n = 0, miss = 0, first = '';
      for (const [t0, t1] of c.talk ?? []) {
        if (t1 - t0 < TALK_MIN) continue;
        for (let lf = t0 + 6; lf < Math.min(t1 - 8, len); lf += 3) {   // the lens may leave a speaker in the last 8 frames of the window: it lands on the next speaker 10 frames before that one's first word
          const g = s.a + lf; if (inLink(g)) continue;
          const cam = S.camAt(s.id, g), loc = { x: cam.pos[0] - at[0], z: cam.pos[2] - at[2] }, p = K.castAt(c, lf, loc), h = heightOf(c);
          const centre = [p.x + at[0], p.y + at[1] + 0.5 * h, p.z + at[2]], head = [p.x + at[0], p.y + at[1] + 0.92 * h, p.z + at[2]];
          const size = CL.sizeOf(cam, { center: centre, height: h }), okSize = size === 'MS' || size === 'MCU' || size === 'CU', okFace = Math.abs(p.yaw) <= FACE_MAX, okPic = CL.inFrame(cam, head, 1.0);
          n++; if (!(okSize && okFace && okPic)) { miss++; if (!first) first = `frame ${g}: ${!okFace ? `the body is turned ${Math.abs(p.yaw).toFixed(2)} rad from the lens (max ${FACE_MAX})` : !okPic ? 'the head is outside the picture' : `framed ${size}`}`; }
        }
      }
      talkN += n;
      if (n && miss / n > 0.15) { console.log(`FACETALK shot ${s.id} ${c.id}: ${Math.round((100 * miss) / n)} % of the frames in which ${c.id} talks do not show the front of the face (${first}): add talkBeats(a, [..]) to the leg's beats (engine/followcam.ts) or move the lens to the speaker's front (MS or closer, within 0.7 rad)`); bad++; }
      // ACTFRAME (per act): every action is SHOWN: the figure is in the picture in at least 25 % of its window (two things may happen at once; the lens follows one at a time, see below)
      for (const k of c.acts ?? []) {
        let an = 0, am = 0, f1 = '';
        for (let lf = k.from + 4; lf < Math.min(k.to - 3, len); lf += 3) {
          const g = s.a + lf; if (inLink(g)) continue;
          const cam = S.camAt(s.id, g), loc = { x: cam.pos[0] - at[0], z: cam.pos[2] - at[2] }, p = K.castAt(c, lf, loc), h = heightOf(c);
          an++; if (!CL.inFrame(cam, [p.x + at[0], p.y + at[1] + 0.6 * h, p.z + at[2]], 1.0)) { am++; if (!f1) f1 = `frame ${g}`; }
        }
        actN += an;
        if (an && am / an > 0.75) { console.log(`${NARRATED ? 'ACTFRAME? (narrated film, informational)' : 'ACTFRAME'} shot ${s.id} ${c.id}: ${k.kind} ${k.from}-${k.to}: ${c.id} is outside the picture in ${Math.round((100 * am) / an)} % of the frames (first: ${f1}; at least 25 % of an action must be shown): follow the figure (follow() / actBeats(), engine/followcam.ts)`); if (!NARRATED) bad++; }
      }
    }
    // ACTFRAME (per frame): while anybody acts, the lens is on SOMEBODY who acts (the camera follows one action at a time)
    { let n = 0, miss = 0, first = '';
      for (let lf = 4; lf < len - 3; lf += 3) {
        const g = s.a + lf; if (inLink(g)) continue;
        const who = specs(s).filter((c) => (c.acts ?? []).some((k) => lf >= k.from + 4 && lf < k.to - 3)); if (!who.length) continue;
        const cam = S.camAt(s.id, g), loc = { x: cam.pos[0] - at[0], z: cam.pos[2] - at[2] };
        n++; if (!who.some((c) => { const p = K.castAt(c, lf, loc), h = heightOf(c); return CL.inFrame(cam, [p.x + at[0], p.y + at[1] + 0.6 * h, p.z + at[2]], 1.0); })) { miss++; if (!first) first = `frame ${g}`; }
      }
      if (n && miss / n > 0.2) { console.log(`${NARRATED ? 'ACTFRAME? (narrated film, informational)' : 'ACTFRAME'} shot ${s.id}: nobody who acts is in the picture in ${Math.round((100 * miss) / n)} % of the frames of action (first: ${first}): the lens must follow an action (follow() / actBeats(), engine/followcam.ts)`); if (!NARRATED) bad++; } }
  }
  // CUTACT: a hard cut inside a leg (TAKE.cuts) falls on a moving body, on both sides
  for (const f of (TAKEMODE ? S.TAKE.cuts : [])) {
    const s = S.SHOTS.find((x) => f >= x.a && f < x.b), lf = f - s.a, sp = specs(s), mv = (a, b) => Math.max(0, ...sp.map((c) => Math.max(0, ...Array.from({ length: Math.max(0, b - a) }, (_, i) => step(c, a + i)))));
    if (sp.length && (mv(lf - 6, lf - 1) < MOVE * 2 || mv(lf, lf + 5) < MOVE * 2)) { console.log(`CUTACT frame ${f} (shot ${s.id}): the hard cut falls on a still body (a body must move in the 5 frames before and after it): cut at the peak of an action`); bad++; }
  }
  if (talkN || actN) console.log(`SEMI   ${talkN} frames of talk checked for the front of the face, ${actN} frames of action checked for the figure in the picture`);
}
console.log('\nscene          who      shot  frames  in-motion  longest still        walked   beats');
for (const r of rows) console.log(`${r.scene.padEnd(14)} ${r.name.padEnd(8)} ${String(r.shot).padStart(4)}  ${String(r.frames).padStart(6)}  ${(r.active + ' %').padStart(8)}  ${(r.longest.toFixed(2) + ' s @' + r.at).padEnd(18)}  ${(r.walked.toFixed(1) + ' m').padStart(7)}  ${String(r.beats).padStart(5)}`);
// NARRFRAME (narrator camera, engine/narrator.ts, docs/narrator.md): every cue's target must be SHOWN while the sentence is about it:
//   - every target is inside the portrait picture (margin 0.92: a little air) in 85 % of the frames of the cue's hold (the glide into the cue, `dur`, is not counted);
//   - no avoided figure stands between the lens and the target (a person in front of the thing the sentence names): in 85 % of those frames;
//   - the lens is neither inside a target nor farther than 14 m from it (the subject must be readable).
if (NARRATED && typeof S.camAt === 'function') {
  const NB = await imp('narrator.js'); let nb = 0;
  const inLinkN = (g) => TAKEMODE && S.TAKE.segments.some((sg) => sg.kind === 'link' && g >= sg.a && g < sg.b);
  for (const m of NARR) {
    const sh = S.SHOTS.find((x) => m.a >= x.a && m.a < x.b) ?? S.SHOTS[0], g0 = m.a + 34, g1 = Math.min(m.b - (m.leave ?? 0), sh.b);
    let n = 0, out = 0, blk = 0, far = 0, first = '', fb = '';
    for (let g = g0; g < g1; g += 3) {
      if (inLinkN(g)) continue; const cam = S.camAt(sh.id, g), at = sh.at ?? [0, 0, 0]; n++;
      const sh0 = (v) => [v[0] + at[0], v[1] + at[1], v[2] + at[2]];   // cues are in the PLACE's own metres, camAt() returns world metres (+ the island)
      const ps = m.targets.map((t) => sh0(t(g))); let miss = false;
      for (const p of ps) if (!CL.inFrame(cam, p, 0.92)) miss = true;
      if (miss) { out++; if (!first) first = `frame ${g}`; }
      const mid = ps[0], d = Math.hypot(cam.pos[0] - mid[0], cam.pos[1] - mid[1], cam.pos[2] - mid[2]); if (d > 14 || d < 0.6) far++;
      if (m.avoid.some((av) => ps.some((p) => NB.blocked(cam.pos, p, sh0(av(g)), m.clear)))) { blk++; if (!fb) fb = `frame ${g}`; }
    }
    if (n && out / n > 0.15) { console.log(`NARRFRAME cue @${m.word}${m.note ? ' (' + m.note + ')' : ''}: the target is outside the picture in ${Math.round((100 * out) / n)} % of its frames (first: ${first}): use size / width / from so the whole target fits the portrait frame (a subject W metres wide needs dist = W/2/tan(hhalf))`); bad++; nb++; }
    if (n && blk / n > 0.15) { console.log(`NARRFRAME cue @${m.word}${m.note ? ' (' + m.note + ')' : ''}: a figure in avoid[] stands between the lens and the target in ${Math.round((100 * blk) / n)} % of its frames (first: ${fb}): change \`from\` or move the figure`); bad++; nb++; }
    if (n && far / n > 0.15) { console.log(`NARRFRAME cue @${m.word}: the lens is closer than 0.6 m or farther than 14 m from the target: pick another size`); bad++; nb++; }
  }
  console.log(nb ? `NARRFRAME ${nb} problem(s) in ${NARR.length} cues` : `NARRFRAME ${NARR.length} cues: every target is shown, nothing blocks it`);
}
console.log(bad ? `\n${bad} problem(s): fix them before the stills (docs/staging.md).` : (NOCAST ? '\nOK: no problems (no people in this story: the character checks named above were skipped).' : '\nOK: everybody is in motion at least every ' + maxStill + ' s.'));
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(bad ? 1 : 0);
