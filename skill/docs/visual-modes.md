# Visual modes (explainer looks per shot)

Seven optional modes (plus one camera effect, `MOTION_BLUR`) that make a danger, a mechanism, a cost or a feeling visible. They are declared in `story.ts` as `MODES: ModeSpec[]` and implemented by `engine/modes.ts` (copied to `src/` by `setup.sh`). No `MODES` export = the file costs nothing. The old `modes` sampler example was removed; copy the snippets below into `story.ts` (tested on the `kereta` scaffold: PERCEPTION_FX, TIMELAPSE, MICRO_FLOW, SCALE, MOTION_BLUR and HIGHLIGHT with a missing target all render; a missing target only warns).

| mode | use it for | how it is drawn |
|---|---|---|
| `CUTAWAY` | inside of a machine, vehicle, narrow room, building, ground layers | clipping plane through named objects + flat cut face; `hide` removes walls / roof (dollhouse) |
| `MICRO_FLOW` | gas leak, electric current, water flow, air pressure, dust, hairline cracks | thin camera-facing particles, mist puffs, ribbons, arcs, crack polylines, all pure functions of the frame |
| `HIGHLIGHT` | the ONE object that triggers the danger; direction of pressure, pull, impact | background desaturated + dimmed, neon contour glow on one object, optional thin 3D arrows |
| `PERCEPTION_FX` | a character feels weak, panics, can't breathe, is dizzy, cold, fainting | screen effect only: tunnel-vision vignette, edge blur, colour shift, heartbeat / breathing pulse |
| `SCALE` | smallness, height, depth, hugeness | tiny human silhouette beside the giant thing + `scaleCam()` that frames it |
| `TIMELAPSE` | time passing: "hours later", "by evening", the sun going down, water rising, a crowd filling in, a door slowly opening | the WORLD changes over `a`..`b`: a sun arc moves the shadows, sky, clouds and light; `world.lapse` 0..1 drives water, crowd, doors. **Nothing is drawn on screen** (no HUD, no clock, no bars) |
| `XRAY` | what is INSIDE a closed thing: cargo in a wagon, goods in a desk, a load in a truck, pipes in a wall | the named object turns into translucent cyan hologram glass with a glowing rim and edge lines; generated glowing crates or your own named objects show inside; optional scan gate |
| `MOTION_BLUR` (camera effect) | whip pans, fast pushes, impacts, the move into the pivot ("You see,") | per-pixel blur computed from the real camera motion between frames |

**No floating labels.** No floating tag, no HUD and no label that points at things (painted world text on a banner or sign is allowed: `docs/rules-look.md`): words, prices, verdicts and numbers are said in the narration and shown by the captions. The old `LABEL` and `HUD_TIMELAPSE` modes were removed in v18.7; a spec that still uses one is skipped with a console warning.

## Rules (apply to every mode)
- **Decide yourself, never ask:** after the script is timed, run the trigger pass below and write the choice in the shot plan (`work/PLAN.md`, column "mode": MODE | target / anchor | frames | one-line why). If the user names a mode, use theirs.
- **One main mode per shot, two at most** (e.g. HIGHLIGHT + MICRO_FLOW, or CUTAWAY + TIMELAPSE, or XRAY + HIGHLIGHT). `MOTION_BLUR` does not count as the main mode (the blur belongs to the camera). Never XRAY and CUTAWAY on the same object, never XRAY with HIGHLIGHT (both own the look of the object); `MOTION_BLUR` over a HIGHLIGHT contour smears the object but not its contour, so keep them in different frames. Never PERCEPTION_FX together with HIGHLIGHT (both own the screen grade). **Budget in TIME, not shots: about one mode per 10 s of film** (30 s: 3, 45 s: 4-5, 60 s: 6), never in two neighbouring shots. (v16 wrote "1 mode per 2 shots", which was the same 10 s at 5 s per shot; with the v17 shots of 1.5-3 s it would put a mode on every other 2-second shot.) A mode needs about 1 s to read, so it may span two short shots of the same place; modes are punctuation, not wallpaper. **Exception: the mechanism beat** (the "You see," pivot or the cause of the twist) is mandatory and may run 2-3 mode shots in a row; it never shows only people standing around (`docs/staging.md` section 3).
- Start 0-3 frames before the word it belongs to, `in` / `out` ramps default 8 frames. `a`..`b` stay inside one shot; a spec belongs to the shot that contains its `a`.
- **Never cut a human body.** CUTAWAY is for objects, rooms and ground only; the engine skips character cards and warns. Show a person's inside state with PERCEPTION_FX (outside view only). No gore, no organs.
- Everything is unlit overlay-style FX or a screen pass: it never changes the cast, wardrobe or timing. Keep modes out of the caption band (62-74 % of the height) while captions run.
- Targets are found **by name**: in `world.ts` / `build.ts` give the object `obj.name = "valve"`. Name only whole objects (a Group), not a merged `Batch` (with the blockout kit: `bo.group("valve", () => { ... })` makes that Group, see `docs/blockout.md`): a merged mesh cannot be split.
- Readability check as usual: a still of every moded shot at phone size; the effect must read in about a second. Check `#nomodes` (URL hash) renders the shot without the modes for A/B.

## Automatic trigger pass
| trigger in the narration / story | mode |
|---|---|
| "inside", "behind the wall", "under the floor", "in the engine", "layers of soil", "how it is built" | CUTAWAY |
| leak, gas, smell, current, spark, short circuit, flood, water pressure, wind, dust, crack, fracture, "you can't see it" | MICRO_FLOW |
| "this one thing", "the culprit", "the trigger", force, pull, push, impact, direction | HIGHLIGHT |
| dizzy, panic, can't breathe, weak, cold, passing out, tunnel vision | PERCEPTION_FX |
| tall, deep, huge, tiny next to, "as high as", scale, a crowd against a wall | SCALE |
| "hours later", "by evening", "the sun goes down", water rising, a room filling up, time passing | TIMELAPSE |
| countdown, minutes left, rising temperature / pressure / depth, oxygen | no data overlay: say the number in the narration (the captions show it), show the cause with MICRO_FLOW / TIMELAPSE |
| "what is inside", "loaded with", "carries", cargo, goods, contents of a closed box / wagon / truck / wall, "scanned", "x-ray" (a closed object seen through; for a clean section of a structure use CUTAWAY) | XRAY |
| price, "paid", "free", "fined", "banned", "locked", "safe", "unsafe", a number that belongs to one object | no mode: say it in the narration and show the object |
| "suddenly", "slams", "rushes", a whip into the pivot, a fast push, a crash, a kick | MOTION_BLUR (with a fast camera key) |

## 1. CUTAWAY: cross-section of an object / space
- **Function:** shows the inside of a machine, vehicle, narrow room, building or soil layers.
- **Visual rule:** split the object precisely (clean cross-section). Show mechanical parts, pipes, cables or the tight space realistically. **Never split a human body.**
- **How:** build the internals inside the object (pipes `TubeGeometry`, cables, gears, soil layers as boxes) and name the solid shell. Then:
```ts
{ mode: "CUTAWAY", a: 120, b: 190, targets: ["boiler"], axis: "x", at: 12.4, remove: 1, capColor: "#d7d2c6",
  sweep: { from: 13.4, to: 12.4 } }          // optional: the plane slides in over the first frames
{ mode: "CUTAWAY", a: 120, b: 190, targets: [], hide: ["frontWall", "roof"] }   // dollhouse room: hide walls, no clipping
```
`axis` + `at` + `remove` (+1 removes the side with larger coordinates) or `point` + `normal` (normal points to the removed side). Clipping affects only the named objects (their materials are cloned while the mode is on) and their shadows. The cut face is a flat colour drawn from the back faces, so it needs **closed** meshes; open shells (room walls made of planes) use `hide`. Hide a few small parts (a cover, a lid) the same way to open a machine. Keep internals dark-to-light so the cut reads.

## 2. MICRO_FLOW: invisible detail made visible
- **Function:** gas leaks, electric current, water flow, air pressure, dust, micro-cracks on a material.
- **Visual rule:** thin particles, transparent mist, current flashes, fine cracks or realistic flow lines on or around the object. Keep them subtle: nothing bigger than the object itself.
```ts
{ mode: "MICRO_FLOW", kind: "gas",     a: 100, b: 180, from: [x,y,z], dir: [0,1,0], color: "#d6e6d8", count: 70, spread: 0.35, sink: false }
{ mode: "MICRO_FLOW", kind: "current", a: 100, b: 180, from: [x,y,z], to: [x,y,z], arcs: 3, jit: 0.05 }      // bright, blooms, flickers every 2 frames
{ mode: "MICRO_FLOW", kind: "water",   a: 100, b: 180, from: [x,y,z], to: [x,y,z], lines: 6, arc: 0.3 }     // streaks with droplets; `path` for a polyline
{ mode: "MICRO_FLOW", kind: "air",     a: 100, b: 180, path: [[..],[..],[..]], lines: 10 }                  // pressure / wind streamlines
{ mode: "MICRO_FLOW", kind: "dust",    a: 0,   b: 90,  from: [x,y,z], box: [3,1.6,2.5] }                    // motes in a box, twinkle
{ mode: "MICRO_FLOW", kind: "crack",   a: 100, b: 180, from: [x,y,z], normal: [0,0,1], len: 0.9, branches: 5, seed: 3 }   // grows over the shot
```
Common: `color`, `opacity`, `size` (m), `speed`, `seed`. Positions are world coordinates (look at the object's place in `build.ts`). Cracks lie on the surface with `normal` = the surface normal and need a surface that contrasts with them. Particles are transparent without depth write, so objects in front hide them.

## 3. HIGHLIGHT: spotlight on one object, force arrows
- **Function:** points at the single crucial object that triggers the danger, or explains the direction of pressure, pull and impact.
- **Visual rule:** background colour drops to a muted, desaturated level; the one main object gets a glowing neon contour. Add a thin contrasting 3D arrow when a force direction must be shown.
```ts
{ mode: "HIGHLIGHT", a: 60, b: 130, target: "valve", color: "#37f2ff", bgSat: 0.3, bgDim: 0.72, glow: 16, line: 3.5,
  arrows: [{ from: [x,y,z], to: [x,y,z], color: "#ffb020", pulse: true }] }
```
One `target` (a name or a few parts of the same object). The mask uses the real depth, so a character or prop in front of the object cuts the contour, as it should. Arrows are real 3D objects: they scale with perspective and hide behind things. Use the contour colour against the scene's dominant hue (cyan on warm rooms, orange on cool ones).

## 4. PERCEPTION_FX: how a character feels
- **Function:** physical or mental state (weak, panic, breathless, dizzy, cold) without looking inside the body.
- **Visual rule:** heavy vignette / tunnel vision, blur, or a pale, oppressive colour shift on the picture.
```ts
{ mode: "PERCEPTION_FX", kind: "panic", a: 200, b: 280, k0: 0.5, k1: 1 }   // gets worse across the shot
```
`kind` (Indonesian aliases in brackets): `weak` (lemas) pale, soft breathing pulse; `panic` (panik) tight tunnel, red tint, heartbeat pulse, chroma split; `suffocate` (sesak) closing vignette, grey-blue, slow breathing; `dizzy` (pusing) ghost double image swaying, soft blur; `cold` (dingin) blue desaturated, frosty vignette, shiver; `faint` (pingsan) vignette closes to black, heavy blur. Override any of `vig vigIn blur desat tint ghost chroma hz amt`. It is a screen pass over the whole picture, so use it in close shots of the affected character.

## 5. SCALE: extreme size comparison
- **Function:** make a danger feel small-making, tall, deep or massive.
- **Visual rule:** a small human figure or silhouette right next to a giant object, a tall structure or a deep environment, so the size contrast is obvious.
```ts
import { scaleCam } from "./modes";
const c = scaleCam({ base: [x, 0, z], objectH: 60, humanFrac: 0.05, fov: 50, az: 20, camY: 0.5 });   // c.pos, c.look, c.fov for the camera key
{ mode: "SCALE", a: 40, b: 120, silhouettes: [{ at: [x, 0, z], height: 1.75 }] }
```
`scaleCam` puts the lens low and far so a 1.75 m human spans `humanFrac` of the frame height (default 5 %, keep it <= 12 %) while the object overflows the frame; it prints a warning when it would not read as huge. The silhouette is a dark flat figure facing the camera and fogged with distance. Use the story's own character card instead of the silhouette if the person must be recognisable. When the number matters, say it in the narration (the captions show it).

## 6. TIMELAPSE: the world changes over time
- **Function:** time passing: "hours later", "by evening", the sun going down, water rising, a crowd filling in, a door slowly opening.
- **Visual rule:** only the 3D world changes. **Nothing is drawn on screen: no clock, no bars, no gauge, no HUD.** A time or a number is said in the narration.
```ts
import { lapse, lapseSun } from "./modes";
{ mode: "TIMELAPSE", a: 185, b: 265, world: { sun: { az0: 105, az1: 195, elMax: 42, elMin: 12 } } }   // sun, shadows, sky, clouds and light follow a..b
{ mode: "TIMELAPSE", a: 185, b: 265, world: { sun: true } }                                          // lapseSun defaults (az -80..80, el 8..52)
{ mode: "TIMELAPSE", a: 300, b: 380, ease: "linear" }                                                // no sun: only `world.lapse` 0..1 for your own drivers
```
`world.sun` moves the sun over `a`..`b`, so shadows, sky, clouds and the ambient light follow. `az0 / az1 / elMax / elMin` are world-absolute degrees like `ShotDef.sun` (pick an arc that goes through your windows). `ease` is `linear` / `in` / `out` / `inout` (default `inout`). Progress is clamped (0 before `a`, 1 after `b`) so nothing jumps inside the shot; the next shot goes back to its own `ShotDef.sun`. Keep the shot in ONE light preset.

Wiring: `main.js` calls `timelapseAt()` every frame and sets `world.sunOverride` (sun az / el) and `world.lapse` (0..1, eased) before `World.update()`. `engine/stageworld.ts` reads `sunOverride` where it builds the sun, and `world.lapse` is yours for water level, a crowd, a door. A World without a `sunOverride` field (a world with a camera-relative sun) logs a console warning and keeps the frozen sun: add the field and `const sv = this.sunOverride ?? s.sun` as `engine/stageworld.ts` does.

**In the story / world code:** drive anything else with `lapse(f, a, b)` (0..1) and `lapseSun(u)` (sun az/el for a sunrise-to-sunset arc, stay inside one light preset): water level, a door opening, a crowd filling in. Use the same `a` / `b` as the spec so the shadows and the object agree.

*Removed in v18.7:* the corner HUD (`items`: clock, timer, bar, gauge, readout; `style: "comic"`) and the mode name `HUD_TIMELAPSE`. A spec that still says `HUD_TIMELAPSE` is skipped with a warning; change it to `TIMELAPSE` and keep only `a`, `b`, `world` (and `ease`).

## 7. XRAY: hologram of a closed object and what is inside it
- **Function:** show the contents of something closed (cargo in a wagon, goods in a desk, load in a truck, wires in a wall) without cutting it open. CUTAWAY is the clean cross-section of a structure; XRAY keeps the whole shape and looks through it.
- **Visual rule:** the shell becomes translucent cyan glass: faint face fill, glowing rim at grazing angles (Fresnel), thin glowing edge lines, a slow horizontal scan shimmer. The contents are solid and bright (yellow crates by default) so they read through the glass. Characters are never touched.
```ts
{ mode: "XRAY", a: 364, b: 445, targets: ["wagon"],                                   // whole objects by name (Groups), not merged Batches
  fill: [{ at: [x, y, z], size: [4.2, 1.2, 1.6], cells: [8, 2, 3], color: "#ffd23c" }],   // generated crates inside the box centred on `at`; they stack up one by one (fillIn frames, default 24)
  scan: { axis: "x" },                                                                   // a glass gate sweeps through the object along x (default: the object's bounding box)
  color: "#37e8ff", opacity: 0.16, rim: 1.3, lines: true }
{ mode: "XRAY", a: 100, b: 170, targets: ["wagon"], inside: ["cargo"], glow: 0.8 }       // your own named cargo objects stay solid and glow
```
`fill` is for the common case where the interior was never modelled: any number of boxes of crates (`gap`, `glow` > 1 blooms, `fillIn` 0 = all at once). `inside` lists named objects already in the world: their emissive is raised and nothing else changes. Place the camera on the side where the contents are in front of the background (a pale window behind a pale shell washes it out). A verdict is said in the narration, not written on the object.
- **How:** the shell objects' materials are swapped for a Fresnel shader while the mode is on (and restored after), they stop casting shadows, edge lines are children of each mesh. Instanced meshes get the shell but no edge lines. Cost: well under a second.

## 8. MOTION_BLUR: the camera's own blur
- **Function:** make fast camera moves read as fast: the whip into the pivot ("You see,"), a hard push on the twist, a crash, a kick. Without it a quick move is a jump of sharp frames.
- **How it is drawn:** a per-pixel screen pass. It reads the depth buffer and reprojects every pixel through the camera of the shutter's open frame (`f - shutter / 2`) and close frame (`f + shutter / 2`), taken from your `camAt(id, f)`: near objects streak more than far ones, rotation smears the whole picture, sky included. The window is clamped to the shot, so nothing smears across a cut. It skips itself on frames where the picture moves less than 1.5 px.
```ts
{ mode: "MOTION_BLUR", a: 404, b: 424, shutter: 0.9 }    // frames of the fast key (+ a few), shutter .5 = film default, .9 = heavy streak, max px 140
```
Pair it with a short camera key: `{ f: 410, dur: 8, ease: [0.7, 0, 0.3, 1], s: move(...) }` (8-10 frames, strong ease-in-out; `docs/camera.md` "Whip"). Whole-video use is fine (`a: 0, b: TOTAL`): slow shots cost nothing, kicks and glides get a faint natural blur.
- **Limits:** only the camera moves the blur; things that move by themselves (a walking character, a train) are not blurred. It needs `export const camAt` in `story.ts` (all examples have it; `main.js` passes it). HIGHLIGHT contours are not blurred (see rules). The frame of a crossfade (`XFADE`) blurs each place on its own.

## Implementation notes
- `main.js` builds one `ModeRig` per render slot, calls `rig.update(shotId, f)` after `World.update()` and adds a screen pass after the tail pass only when a spec needs it. Nothing is drawn on the output canvas (no HUD). Flag `#nomodes` ignores `MODES`.
- `main.js` adds `rig.passes` to the composer: a depth-reading MOTION_BLUR pass first (only when a spec uses it), then the HIGHLIGHT / PERCEPTION_FX pass. XRAY is a scene object (no pass).
- HIGHLIGHT renders an extra full-resolution mask (MSAA 4) of the scene on its frames: about +1-2 s per frame. Other modes cost well under a second.
- Fixed: the contract is `story.ts` exports `MODES` (optional) and `SHOTS` ids; frames are absolute, everything is a pure function of the frame number, so any frame renders alone.
- Not covered: CUTAWAY of open (non-watertight) meshes needs `hide`; HIGHLIGHT of a part of a merged `Batch` is impossible (build the object separately); the toon look (`#toon`) was not tested with modes.
