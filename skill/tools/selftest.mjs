// Self test: the cast (poses, faces, walks, staging, wardrobe), land-and-hold camera and physics maths. Exit 1 if any test fails.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url';
const P = path.resolve(process.argv[2] || '.'), web = path.join(P, 'web'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'self-'));
for (const f of fs.readdirSync(web)) if (f.endsWith('.js')) fs.copyFileSync(path.join(web, f), path.join(tmp, f));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
{ const nm = path.join(tmp, 'node_modules', 'three'); fs.mkdirSync(nm, { recursive: true }); for (const f of ['three.module.js', 'three.core.js']) if (fs.existsSync(path.join(web, 'lib', f))) fs.copyFileSync(path.join(web, 'lib', f), path.join(nm, f)); fs.writeFileSync(path.join(nm, 'package.json'), '{"name":"three","type":"module","main":"three.module.js","exports":{".":"./three.module.js"}}'); }   // the story files import three (held props): node needs to find it
const imp = (f) => import(pathToFileURL(path.join(tmp, f)).href);
let bad = 0; const t = (name, ok, info = '') => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); if (!ok) bad++; };
try {
  const [K, T, W, { runKeys }, L, CL, H, TR] = [await imp('character.js'), await imp('timeline.js'), await imp('wardrobe.js'), await imp('camera.js'), await imp('landhold.js'), await imp('camlint.js'), await imp('handheld.js'), await imp('transitions.js')];
  const cam = { x: 0, z: 10 }, base = { id: 'a', who: 'adult', position: [0, 0, 0] };
  // ---- v24: the cast (engine/character.ts, timeline.ts, wardrobe.ts), pure functions of (spec, frame, camera)
  const k1 = K.castAt({ ...base, poses: [{ at: 20, value: 'point' }] }, 25, cam), k2 = K.castAt({ ...base, poses: [{ at: 20, value: 'point' }] }, 25, cam);
  t('castAt is deterministic: the same spec, frame and camera give the same card key', k1.key === k2.key);
  t('castAt: a card key changes when the frame changes (the card is drawn from the pose of that frame)', K.castAt(base, 30, cam).key !== K.castAt(base, 31, cam).key);
  const still = { ...base, alive: false, poses: [{ at: 20, value: 'point' }] }, done = K.castAt(still, 20, cam).act.hands[1], mid = K.castAt(still, 18, cam).act.hands[1];
  t('a pose finishes ON its `at` frame (gesture progress 1) and is on its way two frames before', done.t === 1 && mid.t > 0 && mid.t < 1, `t(20) ${done.t} t(18) ${mid.t.toFixed(2)}`);
  t('beat(word) finishes the gesture 4 frames before its word', T.beat(90) === 86 && T.GESTURE_LEAD === 4);
  const wk = { ...base, walk: { from: [0, 0], to: [6, 0], start: 10, end: 70 } }, w0 = K.castAt(wk, 10, cam), w1 = K.castAt(wk, 40, cam), w2 = K.castAt(wk, 80, cam);
  t('walk: the figure moves in a straight line, legs swing only while it travels', Math.abs(w1.x - 3) < 1e-9 && w1.walking && !w0.walking && !w2.walking && Math.abs(w2.x - 6) < 1e-9, `x(40) ${w1.x.toFixed(2)}`);
  const lk = { ...base, position: [0, 0, 0], look: [20, 0], turn: 0.9, alive: false }, yawOf = (c) => { const sk = c.key.match(/"yaw":(-?[\d.]+)/); return sk ? +sk[1] : NaN; };
  t('look: a figure told to look 90 deg away from the camera turns at most `turn` (0.9 rad) off it', Math.abs(Math.abs(yawOf(K.castAt(lk, 0, cam))) - 0.9) < 0.01, `yaw ${yawOf(K.castAt(lk, 0, cam))}`);
  t('look: a figure told to look 0.3 rad off the camera keeps it', Math.abs(Math.abs(yawOf(K.castAt({ ...lk, look: [3, 9.55] }, 0, cam))) - 0.3) < 0.05);
  const fk = [{ word: 60, face: 'shocked' }], f0 = T.faceAt(57, fk), f1 = T.faceAt(58, fk);
  t('faces: swap through a blink and land FACE_LEAD (2) frames before the word', T.faceAt(56, fk).blink === 0.5 && T.faceAt(57, fk).blink === 1 && f1.name === 'shocked' && f0.name === 'neutral' && T.FACE_LEAD === 2, `${f0.name}->${f1.name}`);
  t('keyed: a move starts `dur` frames before `at`, lands on it and then holds', T.keyed(15, [{ at: 20, value: 1 }], 0) === 0 && T.keyed(20, [{ at: 20, value: 1 }], 0) === 1 && T.keyed(40, [{ at: 20, value: 1 }], 0) === 1 && T.keyed(18, [{ at: 20, value: 1 }], 0) > 0 && T.keyed(18, [{ at: 20, value: 1 }], 0) < 1);
  const names = Object.keys(W.WARDROBE);
  t('wardrobe: every name has a body colour, and the cast covers eras (modern, period, fantasy, roman)', names.length >= 50 && names.every((n) => typeof W.WARDROBE[n].body === 'string') && ['adult', 'woman', 'kid', 'legion', 'pirate', 'wizard', 'samurai'].every((n) => names.includes(n)), `${names.length} names`);
  const hold = K.castAt({ ...base, hold: [{ id: 'cup', make: () => ({}), from: 5, to: 50 }] }, 20, cam).held, off = K.castAt({ ...base, hold: [{ id: 'cup', make: () => ({}), from: 5, to: 50 }] }, 60, cam).held;
  t('held props: in the hand between `from` and `to`, hidden outside', hold.length === 1 && off.length === 0 && hold[0].id === 'a/cup');
  // ---- v24.1: camera grammar (engine/camlint.ts, checked by motion.mjs)
  { const fig = { center: [0, 0.85, 0], height: 1.7 }, cam = (d, fov = 40) => ({ pos: [0, 1.2, d], look: [0, 1.0, 0], fov });
    t('size: a figure 1.7 m tall seen from 40 m is an EWS, from 12 m a WS, from 3.4 m an MS, 1.5 m an MCU, 0.8 m a CU', CL.sizeOf(cam(40), fig) === 'EWS' && CL.sizeOf(cam(12), fig) === 'WS' && CL.sizeOf(cam(3.4), fig) === 'MS' && CL.sizeOf(cam(1.5), fig) === 'MCU' && CL.sizeOf(cam(0.8), fig) === 'CU', [40, 12, 3.4, 1.5, 0.8].map((d) => CL.sizeOf(cam(d), fig)).join(' '));
    t('size: no subject = INSERT when the frame is under 3.2 m tall, EWS over 30 m, else WS', CL.sizeOf(cam(2), null) === 'INSERT' && CL.sizeOf(cam(60), null) === 'EWS' && CL.sizeOf(cam(12), null) === 'WS');
    t('cutChange: the same size at the same angle is a jump cut; one step, 30 degrees or an INSERT is not', !CL.cutChange({ size: 'MS', az: 10 }, { size: 'MS', az: 25 }).ok && CL.cutChange({ size: 'MS', az: 10 }, { size: 'WS', az: 12 }).ok && CL.cutChange({ size: 'MS', az: 0 }, { size: 'MS', az: 35 }).ok && CL.cutChange({ size: 'WS', az: 0 }, { size: 'INSERT', az: 0 }).ok && CL.cutChange({ size: 'MS', az: 170 }, { size: 'MS', az: -170 }).angle === 20);
    t('axis: the side of the line between two people flips when the camera crosses it, 0 when it is on the line', CL.axisSide({ pos: [0, 1, 10], look: [0, 1, 0], fov: 40 }, [-1, 0, 0], [1, 0, 0]) === -CL.axisSide({ pos: [0, 1, -10], look: [0, 1, 0], fov: 40 }, [-1, 0, 0], [1, 0, 0]) && CL.axisSide({ pos: [9, 1, 0], look: [0, 1, 0], fov: 40 }, [-1, 0, 0], [1, 0, 0]) === 0);
    const lin = (f) => ({ pos: [0, 1.2, 12 - (f / 30) * 6], look: [0, 1, 0], fov: 40 });   // 6 m in a second: 50 % per second
    const mv = CL.moveOf(lin, () => fig, 0, 60), still = CL.moveOf((f) => ({ pos: [0, 1.2, 12 - f * 0.012], look: [0, 1, 0], fov: 40 }), () => fig, 0, 60);
    const orb = CL.moveOf((f) => { const a = (f / 60) * 1.2; return { pos: [12 * Math.sin(a), 1.2, 12 * Math.cos(a)], look: [0, 1, 0], fov: 40 }; }, () => fig, 0, 60), pan = CL.moveOf((f) => ({ pos: [0, 1.2, 12], look: [f * 0.15, 1, 0], fov: 40 }), () => null, 0, 60);
    t('moveOf: a 50 %/s dolly is a PUSH, the 0.15 % creep is a HOLD, 69 degrees in 2 s an ORBIT, a lateral look move a PAN', mv.move === 'PUSH' && still.move === 'HOLD' && orb.move === 'ORBIT' && pan.move === 'PAN', [mv.move, still.move, orb.move, pan.move].join(' '));
    t('moveOf: a cut inside the shot is not counted as a move', CL.moveOf((f) => (f < 30 ? { pos: [0, 1.2, 12], look: [0, 1, 0], fov: 40 } : { pos: [8, 1.2, 4], look: [0, 1, 0], fov: 40 }), () => fig, 0, 60).move === 'HOLD');
    t('rhythm: the same move twice in a row and a 4th push in a row are found', JSON.stringify(CL.rhythm(['PUSH', 'PULL', 'PUSH', 'PUSH', 'ORBIT'])) === '{"repeats":[3],"pushes":[]}' && CL.rhythm(['PUSH', 'PUSH', 'PUSH', 'PUSH']).pushes.join() === '3' && CL.rhythm(['PUSH', 'PULL', 'PUSH', 'PAN', 'PUSH', 'HOLD']).repeats.length === 0);
    t('mix: shares add up to 100 and follow the frames', Math.abs(Object.values(CL.mixOf([{ size: 'WS', frames: 30 }, { size: 'MS', frames: 70 }])).reduce((a, b) => a + b, 0) - 100) < 1e-9 && CL.mixOf([{ size: 'WS', frames: 30 }, { size: 'MS', frames: 70 }]).MS === 70);
    t('inFrame: a point ahead is in the picture, one far to the side or behind the lens is not', CL.inFrame(cam(12), [0, 1, 0]) && !CL.inFrame(cam(12), [20, 1, 0]) && !CL.inFrame(cam(12), [0, 1, 20]));
  }
  // ---- v24.2: rack focus, transitions, hand-held (engine/landhold.ts, transitions.ts, handheld.ts)
  { const V = (x, y, z) => [x, y, z], view = (pos, look, fov = 40) => () => ({ pos, look, fov, roll: 0 }), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const beats = [{ word: 0, s: view(V(0, 1, 10), V(0, 1, 0)) }, { word: 100, s: view(V(0, 1, 6), V(0, 1, 0)), focus: V(0, 1, -20), rack: 12 }, { word: 200, s: view(V(0, 1, 6), V(0, 1, 0)) }];
    const fo = L.rackFocus(beats, 0), land = 100 - L.LEAD;
    t('rack focus: nothing before the rack, the named point on the landing frame, back to the look point (undefined) at the next beat', fo(10) === undefined && fo(land - 12 - 1) === undefined && dist(fo(land), V(0, 1, -20)) < 1e-9 && fo(land + 40) !== undefined);
    const mid = fo(land - 6);
    t('rack focus: glides between the look point and the named point (halfway at half the rack), and a beat without `focus` keeps the plain camera', mid && mid[2] < 0 && mid[2] > -20 && L.rackFocus([{ word: 0, s: view(V(0, 1, 10), V(0, 1, 0)) }], 0)(5) === undefined, mid && mid[2].toFixed(1));
    const keysEnd = (f) => ({ pos: V(30, 2, 17), look: V(55, 7.4, -17), fov: 34, roll: 0 }), tank = V(55, 7.4, -17), boiler = V(21.3, 2.8, 0);
    const mc = TR.matchCut(keysEnd, tank, boiler)(0), q0 = CL.ndc(keysEnd(), tank), q1 = CL.ndc(mc, boiler);
    t('match cut: the second object lands where the first one was (same screen position, size within 5 %)', Math.abs(q0.x - q1.x) < 0.02 && Math.abs(q0.y - q1.y) < 0.02 && Math.abs(dist(mc.pos, boiler) / Math.tan(mc.fov * Math.PI / 360) / (dist(keysEnd().pos, tank) / Math.tan(keysEnd().fov * Math.PI / 360)) - 1) < 0.05, `${q0.x.toFixed(3)},${q0.y.toFixed(3)} -> ${q1.x.toFixed(3)},${q1.y.toFixed(3)}`);
    const low = TR.matchCut(() => ({ pos: V(50, 1.8, 2), look: tank, fov: 34, roll: 0 }), tank, boiler)(0);
    t('match cut: stays above the ground (minY) and keeps the size by changing the fov', low.pos[1] >= 1.0 - 1e-9 && Math.abs(CL.ndc(low, boiler).x) < 0.02);
    const wall = V(10, 2, 0), push = TR.pushInto({ from: view(V(10, 2, 10), V(10, 2, 0)), target: wall, f0: 20, f1: 50, end: 0.2 }), pull = TR.pullFrom({ surface: wall, to: view(V(10, 2, 8), V(10, 2, 0)), f0: 0, f1: 30, start: 0.2 });
    t('push-through: the lens ends 0.2 m from the surface and the next shot starts 0.2 m from it, pulling away', Math.abs(dist(push(50).pos, wall) - 0.2) < 1e-9 && dist(push(20).pos, wall) > 9 && Math.abs(dist(pull(0).pos, wall) - 0.2) < 1e-9 && dist(pull(30).pos, wall) > 7.9 && dist(pull(15).pos, wall) < dist(pull(25).pos, wall));
    const shots = [{ id: 1, a: 0, b: 100 }, { id: 2, a: 100, b: 200, via: { kind: 'dissolve', frames: 6 } }, { id: 3, a: 200, b: 300, via: { kind: 'match', a: tank, b: boiler } }, { id: 4, a: 300, b: 400, via: { kind: 'push', a: wall, b: wall } }], xf = TR.xfadeOf(shots), lay = TR.layersFrom(shots, xf);
    t('transitions: dissolve = 6 frames, push-through = 2, match cut = none; layers cross-fade only inside those', xf[2] === 6 && xf[4] === 2 && xf[3] === undefined && lay(150).length === 1 && lay(100).length === 2 && lay(200).length === 1 && lay(300).length === 2 && lay(100)[1].id === 2, JSON.stringify(xf));
    t('hand-held: never over 0.3 % of the frame width, roll under 0.1 degree, over 600 frames of 5 seeds', (() => { let my = 0, mr = 0; const amp = 0.003 * H.hfov(40) * Math.PI / 180; for (let sd = 1; sd <= 5; sd++) for (let f = 0; f < 600; f++) { const h = H.handheld(f, sd * 7919, 40); my = Math.max(my, Math.abs(h.yaw) / amp, Math.abs(h.pitch) / amp); mr = Math.max(mr, Math.abs(h.roll) * 180 / Math.PI); } return my <= 1.0001 && mr <= 0.0801 && my > 0.5; })());
    t('hand-held: slow (the fastest component has a period of at least 1.5 s), different per seed, the same for the same frame', (() => { const per = Math.min(...H.HAND.periods) * 0.85; const a = H.handheld(40, 1, 40), b = H.handheld(40, 1, 40), c = H.handheld(40, 2, 40); return per >= H.HAND.minPeriod && a.yaw === b.yaw && a.yaw !== c.yaw; })(), 'min period ' + (Math.min(...H.HAND.periods) * 0.85).toFixed(2) + ' s');
    t('hand-held: still on PAYOFF and REACTION shots and when `hand: false`', H.handAmount({ job: 'PAYOFF' }) === 0 && H.handAmount({ job: 'reaction' }) === 0 && H.handAmount({ hand: false }) === 0 && H.handAmount({ job: 'ACTION' }) === 1 && H.handAmount({}) === 1 && H.handheld(10, 1, 40, 30, 0).yaw === 0);
  }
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
