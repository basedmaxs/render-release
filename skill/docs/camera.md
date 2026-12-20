# Camera: move, land, hold (`engine/camera.ts`, `engine/landhold.ts`)

> **v25: the default style is SEMI ONE TAKE (`docs/semitake.md`)**: one continuous take of legs, characters that act, a camera that follows them and goes to the front of whoever talks, an animated sky between places. Move, land, hold below still governs every beat. The classic multi-shot sections here (dissolves, match cuts, push-through, 2-second framings, the cut-grammar lint) apply when the person asks for cuts, or the scaffold is `starter`.

- A framing lasts about 2.1 s (1.4-4 s; never over 6 s). `shots.py` proposes them from the narration.
- Move to the subject, **land 8-15 frames before its word**, ease out over at least 15 frames, hold with a slow creep (about 0.15 % per frame).
- Same place: one shot with several keys, built with `landKeys(beats, from)` (`from` = the first frame of the shot, 0 for the first shot; the opening framing is in place there). A `cut: true` beat is a cut on action: keep movement on both sides.
- Sizes (share in the reference): WS 35 %, MS 30 %, INSERT 16 %, MCU 8 %, EWS 6 %, CU 3 %. Push-ins stop at a readable size.
- Speed: holds 0.02-0.08 frame widths/s, normal moves up to 0.3, swoops up to 0.6 with motion blur. At most one deliberate whip per scene, never as a transition.
- Out-and-back reveal on the big noun. A new place opens on an establishing shot with something moving toward the lens.
- Transitions: move, cut on action, push-through (texture fills the frame for 1-2 frames only). A place change is a PRESET (`ShotDef.via`): dissolve, match cut, push-through or follow (section "Place changes" below); a film with several place changes mixes them. Time passes inside a locked frame. No other crossfades.
- The lens is still or creeping during a payoff and a reaction (no hand-held float there: `job: "PAYOFF"` / `"REACTION"`).
- A beat that names an object can rack the focus to it (section "Rack focus"); every shot carries a very small hand-held float except payoff and reaction (section "Hand-held").

```ts
const keys = landKeys([{ word: 0, s: wide }, { word: 66, s: medium }, { word: 129, s: close, cut: true }]);
export const camAt = (id, f) => runKeys(keys, f);
```

## Keys: how moves are strung together
```ts
const KEYS: Record<number, Key[]> = { 1: [
  { f: 0,  s: establish({ subject: [1.9, 0.95, 1.5], az: 55, dist: 3.6, h: 1.5, fov: 60, f0: 0 }) },
  { f: 32, dur: 26, s: insert({ object: [1.55, 0.78, 0.62], dist: 1.5, f0: 32 }) },       // glide 26 frames
  { f: 60, cut: true, s: reaction({ face: [3.2, 1.42, 2.7], f0: 60 }) },                  // hard cut
] };
export const camAt = (id, f) => keepInside(withKicks(runKeys(KEYS[id], f), f, KICKS), BOX, `shot ${id}`);
```
A key glides from the previous framing to `s(f)` over `dur` frames (default 24) through `ease` (`"smooth"` default = smootherstep, `"linear"`, `"in"`, `"out"`, `"inout"` or a Blender / CSS bezier `[x1, y1, x2, y2]`), or cuts with `cut: true`. Keys use ABSOLUTE frames. `keyEnd(keys, f)` = the frame where the current move is finished: pass the camera of that frame to `turnToward()` to hold a figure's view per key.

## Free moves
| function | what | main parameters |
|---|---|---|
| `orbit` | circle or spiral around a point | `center, radius, h, a0, a1, f0, f1, lookH, r1, h1, roll, roll1, fov, fov1, ease` |
| `path` | fly along a Catmull-Rom spline (fly-through, doorway, arc); look at a point, a second spline or a moving target | `pts[], look, f0, f1, fov, fov1, roll, ease` |
| `move` | straight truck / boom / pedestal, look point eased `look -> look1` | `from, to, look, look1, f0, f1` |
| `pan` | lens fixed, look point eased to a new target (pan / tilt) | `pos, look, look1, f0, f1, fov` |
| `reveal` | pull away along the line to the subject while the fov widens | `look, from, toDist, fov, fov1, f0, f1` |
| `crane` | the lens rises or sinks while it keeps looking at a point | `pos, dy, look, f0, f1` |
| `track` | follow a moving subject (falling cabin, walker) with a fixed or animated offset; `lag` frames trail it | `target(f), offset, lookOffset, lag` |
| `dollyZoom` | Vertigo: the lens moves, the fov compensates, the subject keeps its size, the background stretches | `look, from, toDist, fov, f0, f1` |
| `dolly`, `zoom`, `pushK`, `rolled` | the reference grammar: creeping push-in (0.15-0.35 %/f, 0.6 %/f on a punch word), zoom push, roll | `dolly(pos, look, pushK(f, f0, rate, punch, n), { fov })` |
| `withKicks` | impact shake: offset flips sign every frame, decays in 7 f | `Kick = [frame, amplitude]` |
| `keepInside` | clamps the lens into the room box and warns once per shot | `Box { min, max }` |


## Reframing instead of cutting (framing vocabulary)
Change the picture with the camera before you cut. Every row is a gliding key (`dur` 18-60 f) inside the same shot; `tools/shots.py` proposes where (`work/shots.md`, "reframes").

| change the story needs | reframing move | built from |
|---|---|---|
| look at the thing just named | push in to the object | `insert()`, `dolly(...pushK)` |
| look from one person or thing to another | pan / tilt the look point | `pan()` (lens fixed) or a key with a new `look` |
| follow someone or something that moves | track | `track()`, `dolly` with a moving look |
| show what the subject stood in, the scale | pull-back reveal | `reveal()`, `payoff()` |
| show the whole mechanism or the other side | orbit | `orbit()`, `mechanism()` |
| rise above, or drop to, the thing | crane | `crane()` |
| pass through or around a barrier, enter a space | fly-through | `path()` |
| a moment of dread, vertigo, realisation | dolly zoom (once per film) | `dollyZoom()` |
| a beat of tension or a shift in power | roll in, tighten, lower the lens | `rolled()`, `orbit` with `roll1` / `h1` |
| the hit | kick, no move | `withKicks()` |

## Presets: one per camera job (`docs/staging.md` section 2)
| job | preset | parameters (all optional but the subject) |
|---|---|---|
| `ESTABLISH` | `establish({ subject, az, dist, h, fov, f0, push })` | wide, 3/4 (az 30-60), fov 44, slow push |
| `ACTION` | `action({ actor, target, side, dist, maxDist, h, fov })` | beside the line actor -> target; distance computed to fit both in the portrait frame, capped by `maxDist` in a small room |
| `INSERT` | `insert({ object, dist, az, h, fov })` | close, fov 36, put it in a gliding key that lands 8-15 f before the word (`landKeys()`: LEAD 10) |
| `REACTION` | `reaction({ face, az, dist, fov })` | face height, 8 deg off axis, fov 34; the only place for a `front` card |
| `MECHANISM` | `mechanism({ center, radius, h, f0, f1, a0, sweep, lookH, fov })` | slow arc that tightens 10 %; pair it with a visual mode |
| `REACTION` (big face) | `closeup({ face, az, dist, fov })` | a head filling the frame: dist 1.0, fov 28, 3/4 (az 20), slow push; the reference holds one for a whole beat and lets the expression carry it |
| `ACTION` / `PAYOFF` (hero, threat, boast) | `low({ subject, az, dist, h, fov })` | worm's-eye: lens at `h` 0.3 m looking UP, fov 52; the figure towers, a foot or prop can sit blurred in the lower third. Pair with `dof` on that shot |
| `PAYOFF` | `payoff({ subject, az, dist, h, f0, f1, pull, roll, fov })` | pulls back `pull` x while the horizon rolls (0.07 rad = 4 deg); add a kick on the last physical beat |


## Rules
- Pick the preset for the shot's JOB first, then adjust the numbers; write the job and the move in the shot plan.
- Indoors the lens must stay inside the room: `keepInside()` clamps it and warns (`camera: "shot 4" left the room`): fix the path instead of living with the clamp, or hide the wall (`CUTAWAY` `hide`).
- Outdoors (bridge) the sight-line culler in `build.ts` builds its rays from `camAt` every 2 frames, so a free path is covered automatically; walls and props in the way are left out.
- Flat cards always turn to face the lens. In an orbit around a person the card follows the camera, so use orbits on objects and rooms (mechanism shots); for a figure, let `turnToward()` switch the view (front / 3/4) from the camera of each frame or of the key's end (`docs/staging.md`).
- Fast camera moves (a whip: 8-18 frames, strong ease) need `MOTION_BLUR` (`docs/visual-modes.md` section 8), or they look like a jump of sharp frames. Without the blur use a glide of 18+ frames or a cut.
- Raise `fov` rather than backing the lens into a wall; above about 75 deg the edges stretch.

## Rack focus (v24.2)
The depth of field (`docs/look.md`) sits on the look point. A beat can move it to the object the narration names, so the eye goes where the words go:
```ts
const B: Beat[] = [
  { word: WORD.ana, s: friends },
  { word: WORD.why, s: lensUpToTheTank, dur: 45, focus: TANK, rack: 14 },   // focus: a world point (or a function of the frame); rack: frames, default 12
];
const K = landKeys(B, SHOTS[1].a), FOCUS = { 2: rackFocus(B, SHOTS[1].a, K) };
export const camAt = (id, f) => { const c = runKeys(KEYS[id], f), fp = FOCUS[id]?.(f); return fp ? { ...c, focus: fp } : c; };   // main.js reads `focus` from camAt
```
- The focus ARRIVES on the frame the lens lands (`word - LEAD`, 8-15 frames before the word) and leaves the look point `rack` frames earlier; 8-16 frames reads as the eye changing its mind, under 6 as a pop. A `cut: true` beat switches the focus on the cut. A beat without `focus` after one with it glides back to the look point.
- While a focus point is set the depth of field is on whatever the framing, and only 1.4 m around the point stays sharp (`DOF_RACK_RANGE`, engine/main.js): that narrow zone is what the viewer sees. Use it when the two things are at different depths (people in front of a tower, a mug in front of a face); on one plane there is nothing to see.
- Set the point on the surface of the thing (the middle of the tank), not on the ground below it.

## Place changes: the presets (v24.2)
`ShotDef.via` says how the film gets INTO a shot from the one before when the place changes (`engine/transitions.ts`). Five place changes in one film must not be five dissolves: `node motion.mjs .` warns (`TRANS`) when more than 60 % of them are the same preset.
| via | what the viewer sees | how |
|---|---|---|
| `{ kind: "dissolve", frames: 6 }` | the plain cross-fade (6-8 frames; under 4 reads as a cut, over 12 as a fade). Time or mood changes, a place that is not related to the last. | `xfadeOf(SHOTS)` |
| `{ kind: "match", a, b }` | **MATCH CUT**: a hard cut where the same shape sits in the same spot at the same size: the tank of the water tower in the last frame of A, the boiler of the locomotive in the first frame of B. Use it when the two places answer each other (the question and the thing that answers it). | `matchCut(() => camAt(prev, last), a, b)` as B's first beat; `a` / `b` = the centres of the two objects, in metres |
| `{ kind: "push", a, b, frames? }` | **PUSH-THROUGH**: A pushes into the surface `a` until it fills the frame (a lit window, a door, a coat, a wall), B starts on the surface `b` (the same kind of colour and texture) and pulls away into the new place. 2-frame swap. | `pushInto({ from, target: a, f0, f1, end: 0.2 })` as the last key of A (a `cut: true` key); `pullFrom({ surface: b, to, f0, f1, start: 0.2 })` as the first key of B; `b` may be a function of the frame when the object moves (a train) |
| `{ kind: "follow" }` | **FOLLOW**: the camera goes with something out of one place and into the next; both shots run the SAME camera function (a `track()` of the moving thing), the cut is invisible. Same light preset in both shots, or it pops. | one `track()` used in the last key of A and the first key of B |
What the lint checks (`motion.mjs`): `MATCH` the two objects land within 4 % of the half-frame of each other and within 15 % of each other's size, and the cut is hard; `PUSHTHRU` A ends and B starts less than 0.6 m from the surface, A is pushing in and B pulling away, the overlap is 1-4 frames; `FOLLOW` the camera is continuous across the cut (0.5 m, 1.5 degrees of fov) and the light does not change; `VIA` a place change with neither a preset nor a cross-fade; `OPEN` is judged once the opening has settled (match cut: 45 frames in; push-through: 30, after the pull-away; follow: exempt). Keep a mover in the picture while it settles: a walker still walking at that moment.
Anchor points: build the objects' coordinates from the world (`build.ts`, prop sizes in `props/*.glb`): the point must be the middle of the thing, or the match drifts. `tools/selftest.mjs` tests all three presets (match, push-through, dissolve).

## One take: six places, no cut (v24.3; v25 adds characters, follow beats and the animated sky: `docs/semitake.md`)
A place change does not have to be a cut, a dissolve or a push-through. In a **take** the camera never stops and **hides** the swap itself; the film reads as one shot with beats. `engine/onetake.ts` builds it: a list of legs (one place each, `beats` as in `landhold.ts`) and a `link` on every leg but the last. Example: `bash tools/setup.sh ~/shorts/take onetake` (six places, five links).
| link | what the camera does | the swap hides behind | needs |
|---|---|---|---|
| `sky` | tilts up (16 frames, 68 degrees), swaps on the sky, tilts down into the next place | a sky that is identical on both sides (same direction, sun, light, time) | the SAME `light` and `sun` in both legs; the bottom of the frame 25+ degrees above the horizon |
| `whip` | turns faster and faster (90 degrees in 8 frames), swaps at 24 degrees per frame, lands in the next place | motion blur: consecutive frames share no picture | `MODES: [...TAKE.MODES]` in story.ts (the blur on both halves); hides a change of light preset |
| `trigger` | tracks sideways at 3.3 m/s; a dark pillar (`engine/occluder.ts`) wipes across the lens, fills the frame for about 9 frames, leaves in the next place at the same speed | the pillar, which sits at the same place in the picture on both sides | `world.ts`: `occ.apply(TAKE.occluderAt(f))`; hides a change of light preset |
- **One render slot.** `layersAt` always returns one layer: no cross-fade, so no second renderer (measured: a cross-fade frame costs about 2 x the time and +0.8 GB of memory against a single frame).
- **Do not repeat yourself.** `LINKRUN` fails the same link twice in a row (change the kind, or `dir: -1`), `MOVERUN` fails three of the same move (PUSH / PULL / ORBIT / PAN) in a row across beats and links. Vary: a take of five sky tilts is a screensaver.
- **Hand-held** counts from the start of the take (`ShotDef.hand0`), so the float does not restart at a swap.
- **Checks:** `node takecheck.mjs .` (no characters needed; `bash preflight.sh` runs it for every story that exports `TAKE` and FAILS on a lint failure) or `node motion.mjs .` (stories that export `TAKE`): `SKYMATCH SKYSAME SKYCOVER WHIPSPEED WHIPBLUR TRIGGER LINKRUN MOVERUN LINKLEN`. `node places_test.mjs .` tests the machinery with no browser.
- **What it is not:** the next place is NOT seen through a door before the swap (that needs a stencil portal pass); the swap is hidden, not shown. A leg needs 24 frames of its own camera besides its link frames.

## Hand-held (v24.2)
Every shot carries a float of three slow sines per axis (`engine/handheld.ts`): periods 1.6-6 s (never under 1.5 s), never over 0.3 % of the frame width in yaw and pitch, 0.08 degrees of roll. It is a pure function of (frame, seed): the same frame always gives the same picture, every shot has its own pattern (`ShotDef.seed`, default from the shot number). It takes the sterile, locked-off look off a hold and is too small to read as shake. main.js turns the camera by it after the world has placed it, so every world gets it and `camAt()` (and the lint) stay clean.
- **Still on payoff and reaction:** `job: "PAYOFF"` and `job: "REACTION"` (also lower case) switch it off, because those beats land and hold; so does `hand: false` on any shot. `hand: 0.5` halves it.
- **Off for A/B stills:** `HASH="#nohand" node render.mjs stills ...`. Measured on a test story: 0.17 % of the frame width of shift between `#nohand` and the default at frame 200.
- Note: the 20 reference shorts have NO hand-held (measured: 0.08 px of high-frequency residual). At 0.3 % (about 2 px at 720 wide, under 0.3 px/frame) it stays in the "hold" class of `camera_compare.py`, but if a measure against the reference matters more than the feel, turn it off (`#nohand` or `hand: false`).

## Check
Run `node build.mjs . && node motion.mjs .` first (one second, no browser): it checks the grammar below from `camAt()` and the choreography and writes `work/camera_plan.json`. Then render stills at the start, middle and end of every moving key (`node render.mjs stills a,b,c`) and confirm the subject stays in frame at phone size.

### The grammar the lint enforces (`engine/camlint.ts`, `tools/motion.mjs`)
**Shot size** is how much of the frame a standing figure (1.7 m, kid 1.3 m) fills, seen from the camera: under 10 % EWS, under 45 % WS, under 1.1x MS, under 2x MCU, above that CU. A shot about no one (a place, an object): INSERT when the frame is under 3.2 m tall, EWS over 30 m, else WS. The subject is the people within 4 m (ground) of the look point.
| check | rule | fails when |
|---|---|---|
| `OPEN` | every new place opens (also a return to a place) on a **WS or EWS** and something **moves toward the lens**: a walker that gets 1 m closer AND is in the picture in the first second, or `ShotDef.approach = "the train"` for something in the world (it must really move toward the lens in `world.ts`) | the first frame is MS or closer, or nothing comes toward the lens |
| `JUMP` | two shots in a row at one place differ by **one size step** (EWS-WS-MS-MCU-CU; to or from an INSERT counts) **or by 30 degrees** round the subject | same size, under 30 degrees: a jump cut. A deliberate match cut: `ShotDef.jump = "why"` |
| `AXIS` | at a cut at one place the camera stays on the **same side of the line between the two people** (the 180 degree rule) | the side flips. Cross inside a shot (an orbit) or give `ShotDef.axis = "why"` |
| `PUSH` | no more than **3 push-ins in a row** | a 4th push |
| `RHYTHM` | **never the same move type in two shots in a row** (PUSH / PULL / ORBIT / PAN / HOLD) | two the same |
| `SPEED` | warning: no move over 0.6 frame widths/s or 25 %/s | needs a longer glide (`dur` 30-45) or MOTION_BLUR |
| `MIX` | warning: the share of each size against the reference: WS 35, MS 30, INSERT 16, MCU 8, EWS 6, CU 3 (more than 20 points off) | a short film may differ: judge it on the stills |
Move type = the dominant move over 15-frame windows (6 % dolly, 8 degrees round the subject, 10 % of the frame width sideways) and over the whole shot (12 % / 15 degrees / 25 %); the 0.15 %/frame creep of a hold stays a HOLD, a `cut: true` key inside a shot is skipped (a jump of the lens of 1.2 m or more in one frame).

### Against the reference, after the render
`python3 tools/camera_compare.py out/short.mp4` runs `camera_measure.py` (the tool that measured the 20 reference shorts) on OUR video and prints our hold / drift / move shares, median and p90 speed, moves per 10 s, peak of a move, share of push-ins and the quiet-frame zoom next to the reference range, plus the size mix from `work/camera_plan.json`. `ok` inside the range, `high` / `low` outside; `--strict` exits 1 when a motion row is outside. Use it on a 4-6 s draft render before the long render, and fix what it names (docs above: landing moves, creep, glide length).

## From the reference studies
- Almost every framing shows what the voice is talking about.
- A push eases to a near-stop and holds 0.5-3.5 s while the character acts. Reference time: pushing in 44 %, pulling out 21 %.
- Characters may change the shot size (walking closer) while the camera stays locked.
- Normal moves: yaw at most 0.3 x horizontal FOV per second; push or pull at most 8 % per second (25 % in a fast pull-out).
- Hand-held float: on by default now, never under 1.5 s per cycle and never over 0.3 % of the frame width (section "Hand-held").
- Motion blur only as a by-product of a fast move; a transition is never a smear.
