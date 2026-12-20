# Semi one take (v25): characters that act, a camera that follows, a sky that changes

The default style of this skill. One continuous take made of LEGS (one place each). The camera never dissolves or crossfades: it **follows the characters while they act**, goes to the **front of whoever talks**, and hides every place change inside its own movement. A hard cut is allowed only inside a leg, on action, at most 1 per 10 s of film. "Semi" = a take with a few motivated cuts, not a stunt.

Everything below is a pure function of the frame (frame-parallel render stays valid). The classic multi-shot style (`docs/camera.md`, example `starter`) is still there for a person who asks for cuts and dissolves.

```
bash <skill>/tools/setup.sh ~/shorts/<slug>          # = example/semitake, the default scaffold
ALLOW_EXAMPLE_CAST=1 node build.mjs . && node motion.mjs .      # lint (works in node, no browser)
```
`example/semitake` is a technical scaffold (yard, tower, road): never copy its subject. Its files: `story.ts` (the legs and their beats), `choreo.ts` (what everybody does), `outfits.ts`, `cast.ts`, `world.ts` (places, sky, cards, props).

## 1. A leg, its beats and the camera that follows

```ts
{ place: "yard", scene: "yard", at: S(0), light: "day", sun: [200, 45], frames: 240, link: { kind: "sky" },
  beats: (a) => mergeBeats(
    [{ word: a, s: view([0, 2.4, 9.5], [0.8, 1, -3.5], 58) }],     // the opening wide (the first leg must open WS/EWS with a mover in the picture)
    actBeats(a, YARD, { after: 96, dur: 60 }),                     // one beat per ACT of every character: the lens glides to it, then FOLLOWS the figure
    talkBeats(a, YARD),                                            // one beat per TALK window: the lens goes to the FRONT of the speaker
  ) }
```
`a` = the first frame of the leg. CharSpec frames are leg-local, beat words are absolute: `actBeats` and `talkBeats` convert. A beat lands LEAD (10) frames before its word, holds and creeps (`engine/landhold.ts`, unchanged).

| function (`engine/followcam.ts`) | what the lens does |
|---|---|
| `follow(figure(spec, a), { rel, dist, h, fov, lookH, lead, lag })` | stays with the figure at `rel` degrees round the way it faces (0 front, 90 profile, 180 behind); `lead` = look point ahead of it |
| `front(fig)` / `profile(fig)` / `behind(fig)` | presets of `follow`; `front` = the face, MS, for talking |
| `actBeats(a, chars, { after, dur, frames, only, toward })` | a framing per action from `ACT_CAM` (sweep: profile at hip height; climb: from behind and below, rising; drive: front quarter of the vehicle; shoot: over the shoulder; ...), side chosen by `pickSide` so the lens does not swing through the set |
| `talkBeats(a, chars, { dist, h, fov, spread, dur, min, cutAbove })` | the front of every speaker for the whole `talk` window; two speakers farther than `cutAbove` (1.6 m) apart: the switch is a CUT (it would be a whip in a portrait frame), nearer: a glide |
| `mergeBeats(...lists)` | sort beats by word |

Portrait frame: the horizontal half-angle is only about 12 degrees at fov 40. A figure stays in the picture only if the look point stays near it: keep `lead` small in a profile, large only when the lens is behind the figure. `ACT_CAM` is tuned for that; `node motion.mjs .` tells you when it is not (ACTFRAME).

Cuts inside a leg: `{ ...beat, cut: true }`. The lens lands on the new framing the frame it cuts (LEAD before the word). Budget: `floor(seconds / 10)`, at least 1 (lint CUTS). Cut at the peak of an action: a body must move in the 5 frames before and after (CUTACT). A cut registers as a swoop in the SPEED warning: ignore that warning for a `cut: true`.

## 2. Characters that act (`engine/actions.ts`, `CharSpec.acts`)

```ts
{ id: "ana", ...ANA, position: [0, 0, -2], facing: Math.PI / 2, hold: [broom()],
  acts: [{ kind: "sweep", from: 0, to: 118 }],                      // leg-local frames; fades in and out over `ramp` (8) frames
  turns: [{ at: 124, facing: 0.8, dur: 14 }],                       // then she turns toward the lens ...
  talk: [[134, 184]], poses: [{ at: beat(150), value: "explain" }] } // ... and talks: the lens goes to her front
```
| kind | what the body does | extra fields | held prop | default lens (ACT_CAM) |
|---|---|---|---|---|
| `sweep` | elliptical stroke, head down | | `broom()` | profile, hip height |
| `climb` | hand over hand, foot over foot, rising | `rise` (metres gained; kept after the window) | | behind and below |
| `drive` | seated, hands on the wheel, bumps; follows `walk` without stepping | | | front quarter, ahead |
| `shoot` | aims; every shot kicks arms, muzzle and body | `shots: [frames]` (`castAt().recoil` 0..1 for a flash) | `rifle()` | over the shoulder |
| `run` | lean, knees high, arms pump; steps from its own clock without `walk` | `rate` strides/s | | tracking profile |
| `hammer` `dig` `push` `carry` `throw` | raise-strike, push-lever-lift, lean into it, load at the belly, windup-release | `shots` (throw) | `hammer()` `shovel()` `crate()` | profile / 3/4 |

`power` scales the motion, `rate` the speed. An action takes over hands, spine and legs: gesture `poses` are ignored while it plays; the mouth and face (`faces`, `talk`) keep working, so a figure can sweep and talk.
**The face need not be visible while a figure acts** (profile, back, over the shoulder). **When it talks the front is required** (section 4).

Held props follow the BODY (`Held.body`, set by `engine/actprops.ts`): a rifle points where the shooter faces from every camera angle. Set pieces: `lookoutTower()` (ladder on its +z face: the climber stands at z = 1.25 facing -z, `facing: Math.PI`), `jeep()` (the driver card sits at `SEAT`, `position[1]` = seat height 0.52 - 0.40; move the jeep with `figureAt(driver, f).pos`).
`turns` (`{ at, facing, dur }`, shortest way round, ignored with `look`) turns a figure between actions; `facingAt(spec, frame)` is what the card and the camera both read.
Narration verbs -> actions: `python3 acts.py` knows climb, drive, shoot, push, dig, throw, sweep, hammer and run (Indonesian and English) and prints the `acts` line.

## 3. The sky changes while the lens looks up (`engine/skymix.ts`, `skyAt`)

The old `sky` link needed the same light and sun on both sides. Now, when the two legs differ in `light`, `sun`, `cover` (cloud cover) or `fog`, the sky itself is animated:
1. the lens tilts up; once the bottom of the frame is 6 degrees above the horizon nothing but sky is in the picture (a window of 8+ frames: `frames: 20`, `pitch: 72` are the defaults when it morphs);
2. inside that window `skyAt(f)` gives `k` 0..1: the sun slides from A's `[azimuth, elevation]` to B's, and the sky colours, clouds, fog, exposure, finish, bloom, AO and the volumetric sun blend from A's preset to B's (`mixPreset`);
3. the swap of place happens inside the window; the ground, lamps and environment map change under cover; the lens comes down into B already in its light.

Wiring (the scaffold has it): `story.ts` exports `skyAt = TAKE.skyAt`; `main.js` reads `lightingAt(STORY, id, frame, REAL_PRESET)` for exposure and finish; `world.ts` reads it for `setSky`, `setClouds`, fog and the sun: `const LT = lightingAt({ SHOTS, skyAt }, id, f, REAL_PRESET); setSky(sky, LT.P, sunDirOf(LT.sun), ...)`. A leg may set `cover` (0.35 overcast .. 0.7 a few clouds) and `fog` (multiplier): clear -> overcast is a morph too.
Use it for: dusk falling, a storm rolling in, a night passing, a few hours later. Use `whip` / `trigger` when the change is a different mood, not time passing. `link: { kind: "sky", morph: false }` keeps the old pixel-identical swap and fails SKYSAME if the legs differ.

## 4. What `node motion.mjs .` checks (new, v25)

| code | fails when |
|---|---|
| `FACETALK` | while a character talks (`talk` windows of 12+ frames, from 6 frames in to 8 before the end) the body is more than 0.7 rad from the lens, the framing is wider than MS, or the head is outside the picture, in more than 15 % of the frames |
| `ACTFRAME` | an action is outside the picture in 75 %+ of its window, or nobody who acts is in the picture in 20 %+ of the frames of action (the lens follows one action at a time) |
| `ACTS` | unknown `kind`, `to` before `from`, a window past the leg, a climb without `rise`, a shoot / throw without `shots` or with `shots` outside the window |
| `CUTACT` | a `cut: true` falls on a still body |
| `CUTS` (take lint) | more than 1 hard cut per 10 s |
| `SKYMORPH` (take lint) | the morph window is under 8 frames or the swap is not inside it |

In a take the checks made for 2-second framings are relaxed (LEN, OPEN after the first leg, PUSH, RHYTHM, TRANS, the CUT between legs): the take lint (`takecheck.mjs`) covers links. `node selftest.mjs .` tests the maths (actions, turns, talkBeats, pickSide, mixPreset, the sky window).

## 5. Known limits (check on stills)
- The flat cards are drawn from the skeleton: actions are readable in profile, 3/4 and from behind, but a figure seen exactly from the front is flat (sweep and climb look best from the side or back).
- Held props and set pieces are plain shapes (`engine/actprops.ts`): give them your colours or replace them with your own (`hold: [{ id, make, body: true }]`).
- A morphing `sky` link needs the lens high: below `pitch` 60 or `frames` 16 there is no 8-frame window and SKYMORPH fails.
- The checks are numbers (frames, angles, framing); they cannot see a prop that clips a wall: look at the stills (`node render.mjs stills ...`).
