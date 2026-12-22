# Characters that act (`engine/actions.ts`, `CharSpec.acts`)

```ts
{ id: "ana", ...ANA, position: [0, 0, -2], facing: Math.PI / 2, hold: [broom()],
  acts: [{ kind: "sweep", from: 0, to: 118 }],                      // shot-local frames; fades in and out over `ramp` (8) frames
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
**The face need not be visible while a figure acts** (profile, back, over the shoulder). **When it talks the front is required** (`FACETALK` below).

Held props follow the BODY (`Held.body`, set by `engine/actprops.ts`): a rifle points where the shooter faces from every camera angle. Set pieces: `lookoutTower()` (ladder on its +z face: the climber stands at z = 1.25 facing -z, `facing: Math.PI`), `jeep()` (the driver card sits at `SEAT`, `position[1]` = seat height 0.52 - 0.40; move the jeep with `figureAt(driver, f).pos`).
`turns` (`{ at, facing, dur }`, shortest way round, ignored with `look`) turns a figure between actions; `facingAt(spec, frame)` is what the card and the camera both read.
The camera that goes with an action is a FOLLOW beat of the narrator camera (`actBeats()` or `follow(figure(...))`, `docs/narrator.md`). Narration verbs -> actions: `python3 acts.py` knows climb, drive, shoot, push, dig, throw, sweep, hammer and run (Indonesian and English) and prints the `acts` line.

## What `node motion.mjs .` checks for acting

| code | fails when |
|---|---|
| `FACETALK` | while a character talks (`talk` windows of 12+ frames, from 6 frames in to 8 before the end) the body is more than 0.7 rad from the lens, the framing is wider than MS, or the head is outside the picture, in more than 15 % of the frames |
| `ACTFRAME` | an action is outside the picture in 75 %+ of its window, or nobody who acts is in the picture in 20 %+ of the frames of action (the lens follows one action at a time) |
| `ACTS` | unknown `kind`, `to` before `from`, a window past the shot, a climb without `rise`, a shoot / throw without `shots` or with `shots` outside the window |

`node selftest.mjs .` tests actions, turns, `talkBeats`, `actBeats` and `pickSide`.

## Known limits (check on stills)
- The flat cards are drawn from the skeleton: actions are readable in profile, 3/4 and from behind, but a figure seen exactly from the front is flat (sweep and climb look best from the side or back).
- Held props and set pieces are plain shapes (`engine/actprops.ts`): give them your colours or replace them with your own (`hold: [{ id, make, body: true }]`).
- The checks are numbers (frames, angles, framing); they cannot see a prop that clips a wall: look at the stills (`node render.mjs stills ...`).
