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
  // ---- ACTING: actions, turns, the camera that follows and goes to the front of a speaker (engine/actions.ts, followcam.ts)
  { const A = await imp('actions.js'), F = await imp('followcam.js');
    const act = (kind, extra = {}) => ({ ...base, alive: false, acts: [{ kind, from: 0, to: 120, ...extra }] }), at = (spec, f) => K.castAt(spec, f, cam);
    t('actions: every kind is a pure function of the frame (same frame, same body)', A.ACT_KINDS.length === 10 && A.ACT_KINDS.every((k) => at(act(k, { rise: 1, shots: [30] }), 40).key === at(act(k, { rise: 1, shots: [30] }), 40).key));
    t('actions: a sweep moves the hands from frame to frame (a loop), and fades in and out at the ends of its window', at(act('sweep'), 20).key !== at(act('sweep'), 26).key && A.actAt([{ kind: 'sweep', from: 0, to: 100 }], 0).w < 0.3 && A.actAt([{ kind: 'sweep', from: 0, to: 100 }], 50).w === 1 && A.actAt([{ kind: 'sweep', from: 0, to: 100 }], 100) === null);
    t('actions: a climb gains its `rise` and KEEPS it after the window (the climber stays on the platform)', Math.abs(at(act('climb', { rise: 3 }), 119).y - 3) < 0.05 && Math.abs(at(act('climb', { rise: 3 }), 300).y - 3) < 1e-9 && at(act('climb', { rise: 3 }), 60).y > 1 && at(act('climb', { rise: 3 }), 60).y < 2, `y(60) ${at(act('climb', { rise: 3 }), 60).y.toFixed(2)}`);
    t('actions: drive sits the body and keeps the legs still while the figure follows its walk', at({ ...act('drive'), walk: { from: [0, 0], to: [10, 0], start: 0, end: 100 } }, 50).sit && !at({ ...act('drive'), walk: { from: [0, 0], to: [10, 0], start: 0, end: 100 } }, 50).walking && Math.abs(at({ ...act('drive'), walk: { from: [0, 0], to: [10, 0], start: 0, end: 100 } }, 50).x - 5) < 1e-6);
    t('actions: a shot kicks (recoil 1 on its frame, gone 16 frames later) and a throw winds up before its release', at(act('shoot', { shots: [40] }), 40).recoil > 0.9 && at(act('shoot', { shots: [40] }), 60).recoil === 0 && at(act('throw', { shots: [60] }), 50).key !== at(act('throw', { shots: [60] }), 62).key);
    t('actions: run steps from its own clock when the figure has no walk', at(act('run'), 40).walking && at(act('run'), 40).key !== at(act('run'), 44).key);
    t('turns: a figure turns to its new facing ON the key and the card knows (face, yaw)', Math.abs(K.facingAt({ facing: 0, turns: [{ at: 50, facing: 1, dur: 10 }] }, 30)) < 1e-9 && Math.abs(K.facingAt({ facing: 0, turns: [{ at: 50, facing: 1, dur: 10 }] }, 50) - 1) < 1e-9 && K.facingAt({ facing: 0, turns: [{ at: 50, facing: 1, dur: 10 }] }, 45) > 0.2 && Math.abs(K.castAt({ ...base, facing: Math.PI / 2, alive: false }, 0, { x: 0, z: 10 }).yaw - Math.PI / 2) < 1e-6);
    // a speaker faces 0.8 rad off the lens, talks from 40 to 100: talkBeats puts the lens on the FRONT (the body within 0.7 rad of it) and the follow camera keeps a climber in the picture
    const spk = { ...base, id: 'sp', position: [0, 0, -2], facing: 0.8, talk: [[40, 100]] }, tb = F.talkBeats(0, [spk]), tcam = tb[0].s(70), fig0 = F.figureAt(spk, 70);
    t('talkBeats: one beat per talk window, landing on the first word, the lens in front of the face (within 0.7 rad)', tb.length === 1 && tb[0].word === 40 && F.frontAngle(fig0, tcam.pos) < 0.7 && K.castAt(spk, 70, { x: tcam.pos[0], z: tcam.pos[2] }).yaw !== undefined && Math.abs(K.castAt(spk, 70, { x: tcam.pos[0], z: tcam.pos[2] }).yaw) < 0.7, `angle ${F.frontAngle(fig0, tcam.pos).toFixed(2)}`);
    const clm = { ...base, id: 'cl', position: [0, 0, 1.25], facing: Math.PI, acts: [{ kind: 'climb', from: 0, to: 120, rise: 3 }] }, ab = F.actBeats(0, [clm]), c0 = ab[0].s(10), c1 = ab[0].s(110);
    t('actBeats + follow: the lens rises with the climber and stays on the side it was picked for', ab.length === 1 && c1.pos[1] > c0.pos[1] + 1.5 && c1.look[1] > c0.look[1] + 1.5 && Math.sign(c0.pos[2] - 1.25) === Math.sign(c1.pos[2] - 1.25), `lens y ${c0.pos[1].toFixed(1)} -> ${c1.pos[1].toFixed(1)}`);
    t('pickSide: a profile takes the side nearer to the +z audience, whichever way the figure faces', F.pickSide(F.figure({ ...base, facing: Math.PI / 2 }, 0), { rel: 80, dist: 3 }, 0) === -1 && F.pickSide(F.figure({ ...base, facing: -Math.PI / 2 }, 0), { rel: 80, dist: 3 }, 0) === 1);
  }
  // ---- NARRATOR (v26): jobs, say(), compare(), escalate(), describe(), the lint (engine/narrator.ts, docs/narrator.md)
  { const N = await imp('narrator.js'), LH = await imp('landhold.js'), P = [0, 1.5, 0], ok3 = (v) => v.length === 3 && v.every(Number.isFinite);
    const b = (job, word, extra = {}) => N.say(job, { word, why: 'a good reason', subject: P, ...extra });
    const lint = (rows, sents = []) => N.lintNarration(rows, sents), has = (r, code, fail) => r.some((x) => x.code === code && (fail === undefined || x.fail === fail)), fails = (r) => r.filter((x) => x.fail);
    const clean = [b('ESTABLISH', 0), b('POINT', 40), b('REVEAL', 140), b('REACT', 200), b('PAYOFF', 260)];
    t('narrator: nine jobs, every one builds a camera with finite pos, look and fov at its landing frame', N.JOB_NAMES.length === 9 && N.JOB_NAMES.every((j) => { const bt = b(j, 100), c = bt.s(100); return ok3(c.pos) && ok3(c.look) && Number.isFinite(c.fov) && bt.job === j; }));
    t('narrator: an unknown job and a beat without a target throw at build time (not at render time)', (() => { let n = 0; try { N.say('DANCE', { word: 1, why: 'x' }); } catch { n++; } try { N.say('POINT', { word: 1, why: 'x' }); } catch { n++; } return n === 2; })());
    t('narrator: POINT racks the focus onto its object by default; your own focus wins', JSON.stringify(b('POINT', 50, { object: [2, 1, 3], subject: undefined }).focus) === '[2,1,3]' && JSON.stringify(b('POINT', 50, { focus: [9, 9, 9] }).focus) === '[9,9,9]');
    t('narrator: a REVEAL glides long (45 frames by default), a plain beat uses the landhold default', b('REVEAL', 100).dur === 45 && b('POINT', 100).dur === undefined);
    t('narrator: tone awe puts the lens at the worm\'s-eye height, tone small above the subject', b('POINT', 90, { tone: 'awe' }).s(90).pos[1] < 0.6 && b('POINT', 90, { tone: 'small' }).s(90).pos[1] > 3.5);
    { const cp = N.compare([0, 1.4, 8], [-2, 1, 0], [2, 1, 0], 60, 120, 'two against each other');
      t('compare: two COMPARE beats from one lens position, the look point swings from A to B', cp.length === 2 && cp.every((x) => x.job === 'COMPARE') && cp[0].s(60).pos.join() === cp[1].s(120).pos.join() && cp[0].s(60).look[0] === -2 && cp[1].s(120).look[0] === 2); }
    { const es = N.escalate(P, [40, 80, 120], 'pressure rising'), d = (bt, f) => Math.hypot(...bt.s(f).pos.map((v, i) => v - P[i]));
      t('escalate: each beat is tighter than the one before and more tilted', es.length === 3 && d(es[1], 80) < d(es[0], 40) && d(es[2], 120) < d(es[1], 80) && es[2].s(120).roll > es[0].s(40).roll); }
    { const rows = N.describe(2, [b('ESTABLISH', 150), b('POINT', 200, { dur: 20 })], 150);
      t('describe: the first beat is in place at the first frame of the shot; later beats land LEAD frames before their word, glide `dur` frames earlier', rows[0].land === 150 && rows[0].first && rows[1].land === 200 - LH.LEAD && rows[1].glide === rows[1].land - 20 && rows[1].shot === 2); }
    t('jobOf: a shot made only of REACT / PAYOFF is still (no hand-held); any other mix takes the first job; REACT counts as a still job', N.jobOf([b('REACT', 5), b('PAYOFF', 60)]) === 'PAYOFF' && N.jobOf([b('ESTABLISH', 0), b('PAYOFF', 60)]) === 'ESTABLISH' && H.handAmount({ job: N.jobOf([b('REACT', 5)]) }) === 0 && H.handAmount({ job: 'POINT' }) === 1);
    const R = (beats, shot = 1) => N.describe(shot, beats, 0), S = (id, start, end, key, text = 'a sentence') => ({ id, text, start, end, key });
    t('lint: a film with the right order (ESTABLISH ... REVEAL ... PAYOFF) and a beat for every sentence has no failure', fails(lint(R(clean), [S(1, 0, 30, 0), S(2, 31, 100, 40), S(3, 101, 180, 140), S(4, 181, 240, 200), S(5, 241, 300, 260)])).length === 0);
    t('lint WHY: a beat without a reason is a failure', has(lint(R([b('ESTABLISH', 0), N.say('POINT', { word: 40, why: '', subject: P }), b('PAYOFF', 100)])), 'WHY', true));
    t('lint JOBRUN: the same job three times in a row fails; ESCALATE and COMPARE may repeat', has(lint(R([b('ESTABLISH', 0), b('POINT', 40), b('POINT', 80), b('POINT', 120), b('PAYOFF', 160)])), 'JOBRUN', true) && !has(lint(R([b('ESTABLISH', 0), ...N.escalate(P, [40, 80, 120], 'rising'), b('PAYOFF', 160)])), 'JOBRUN'));
    t('lint PAYOFF: the film must end on a PAYOFF; FIRST (not ESTABLISH) is only a warning', has(lint(R([b('ESTABLISH', 0), b('POINT', 40)])), 'PAYOFF', true) && has(lint(R([b('POINT', 0), b('PAYOFF', 60)])), 'FIRST', false));
    t('lint REVEALHOLD: a REVEAL needs 20+ frames of hold after the beat before it lands in the same shot; the first beat of a shot is exempt', has(lint(R([b('ESTABLISH', 0), b('POINT', 40), b('REVEAL', 80), b('PAYOFF', 160)])), 'REVEALHOLD', true) && !has(lint(R(clean)), 'REVEALHOLD') && !has(lint(R([b('REVEAL', 0), b('PAYOFF', 60)])), 'REVEALHOLD'));
    t('lint NARRATE: a sentence with no beat fails; a beat that arrives 15+ frames after the key word is a warning; a beat inside the sentence passes', has(lint(R(clean), [S(1, 1000, 1100, 1050, 'nobody films me')]), 'NARRATE', true) && has(lint(R([b('ESTABLISH', 0), b('POINT', 90), b('PAYOFF', 200)]), [S(1, 60, 150, 62)]), 'NARRATE', false) && !has(lint(R(clean), [S(1, 30, 80, 40)]), 'NARRATE'));
    t('lint STALE: a long silence of the camera inside one shot is a warning (4.5 s)', has(lint(R([b('ESTABLISH', 0), b('POINT', 200), b('PAYOFF', 260)])), 'STALE', false));
    t('summary: counts the jobs', N.summary(R(clean)) === '5 camera beats: ESTABLISH 1, POINT 1, REVEAL 1, REACT 1, PAYOFF 1');
  }
} catch (e) { console.log('selftest: cannot run (' + e.message + '). Run node build.mjs . first.'); bad++; }
fs.rmSync(tmp, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
