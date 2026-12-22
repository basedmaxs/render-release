# Staging, action and camera jobs

Read this before the cast table and the shot plan. It answers three questions for every shot: **what does each person DO**, **which way do they face**, and **what is the camera's job**. A shot where people stand facing the lens and the camera only creeps in explains nothing: it is not allowed.

## 1. Every figure acts and turns (never "stands there")

Characters are cast2d people: a drawing over a real 3D skeleton (`docs/characters.md`), so "acting" is real: a pose (arms and body), a face, a facing (which way the whole skeleton turns), and the life under it (`alive`: breathing, weight shift, anticipation, follow-through). A pose held for a whole shot is still a person posing: give every figure the next pose or face before the viewer has read the last one.

### Action vocabulary (`poses[].value`, 22 names)
| pose | story meaning |
|---|---|
| `point` / `pointUp` | "look at THAT", blaming, a direction; up = the sky, the steam, the ceiling |
| `offer` | handing over, asking for, offering (with `hold`: the thing itself) |
| `explain` | the explaining hands: lists, steps, "so..." (keeps moving) |
| `shrug` | "no idea", helpless |
| `armsUp` / `celebrate` / `jump` | surprise, panic, "I give up" / joy / a hop for joy |
| `clap` / `wave` / `bow` | applause / greeting / thanks, shame |
| `think` / `facepalm` | a hand to the chin or cheek / "oh no" |
| `handsOnHips` / `present` | boss, impatience / showing the thing with one open hand |
| `cower` | fear: arms up, knees bent |
| `lookUp` / `lookDown` / `holdUp` | head up (sky, steam) / head down (floor, shame) / a hand raised to look at something |
| `water` | an arm down-forward to pour or tip |
| `sit` | sitting (`docs/characters.md`, seat height) |
Hands are never idle: every figure holds something (`hold`, `wear.right`), touches its face or gestures. Faces carry the beat: `smug` for whoever has the upper hand, `thinking` / `confused` for the straight man, `determined` / `angry` for the threat, `starstruck` for awe. A listener is never idle: a nod (`nods`), a face change, a step back.

### Turning: who faces whom
- A figure that talks to, listens to, looks at or points at something gets **`look: [x, z]`** (a ground point): it turns toward it but stays within `turn` (default 0.9 rad) of the camera, so the face stays readable. `facing: turnTo(from, to)` turns the whole body exactly (use it for a deliberate profile or back view).
- Two people in a conversation: at least 1.6 m apart, each `look`s at the other, framed `medium` or `side`; never both to the lens.
- A face straight to the lens only for a deliberate reaction close-up, about 1.5 s at most.
- Walkers turn to their heading (a walker across the picture is a side view with feet glued) and turn to their `look` / `facing` over 6 frames after they arrive.

### Cast table columns (docs/outline.md section 4)
Add `pose / face / look` to the "action per beat" column: e.g. `beat 3: looks at the clerk, offer + hold paper, face smug`.

### Figures and props: nothing may cut a figure ("menembus")
A figure is a flat card in a 3D scene, so a bench seat, a bicycle, a table edge or a wall that crosses its plane can cut it. Three layers fix that; use all three:
1. **Depth push (automatic).** The card's depth is moved toward the camera by `Place.push` metres (screen size and position unchanged), 0.3 m x scale standing, 0.5 m x scale seated (`pushOf()` in cardshade.ts, set by `stageScene()`). Props not more than `push` in front of the card plane are drawn behind the figure.
2. **Seat height (sitting).** Pose `sit` puts the pelvis 0.40 m (kid 0.28 m) x scale above the card's feet: set the card's `y` to the seat height minus that (a 0.45 m bench: `y = 0.05`), so the figure sits ON the seat whatever its height.
3. **Lint (`#overlap`).** `HASH="#overlap" node render.mjs stills 0,60,120 2>&1 | grep OVERLAP` lists every card that is inside a prop of the scene, with how far to slide it toward / away from the camera (engine/overlap.ts). Run it with the stills and fix every line. A prop a figure may sink into on purpose (a cushion) gets `mesh.userData.soft = true`.
Layout: a standing figure stands at least 0.4 m clear of a bicycle, a rail or a table edge; a seated figure is centred on the seat; a figure leaning on a wall stands 0.35 m off it; two cards never share a spot closer than 0.5 m.

## 2. The camera has a job in every shot

> v26: the narrator camera (`docs/narrator.md`) gives a job to every BEAT (one per sentence of the voice) and renames and extends this list: ACTION = `FOLLOW`, INSERT = `POINT`, REACTION = `REACT`, MECHANISM = `EXPLAIN`, plus `COMPARE`, `REVEAL`, `ESCALATE`. The rules below still describe each framing.

The camera moves of the references (glides, creeping push-ins, rolls, kicks; `docs/story-layer.md`) say HOW the camera moves. The **job** says WHY. Give every shot exactly one job in `work/PLAN.md` (column "camera job") and frame it so the job is visible at phone size.

| job | what the viewer must see | framing and move |
|---|---|---|
| `ESTABLISH` | the place, who is there, the relation between them | wide or medium-wide, 3/4 angle (not square to the wall), slow push-in |
| `ACTION` | the thing being DONE and what it is done to (hand and target in one frame) | medium two-shot from the side of the action; gesture and its target both visible; creeping push toward the target |
| `INSERT` | the object the sentence names (the valve, the paper, the screen, the crack) | cut or 18-40 frame glide to a close shot of the object, landing 8-15 frames before the word (LEAD = 10, `engine/landhold.ts`); a person only as an edge or foreground silhouette |
| `REACTION` | the face of the person who just learned or felt it | close-up, the one place `front` is allowed; expression change on the word; at most 45 frames |
| `MECHANISM` | why it happens: the inside, the invisible flow, the culprit, the scale (always paired with a visual mode, section 3) | frame the mechanism, not the people; push or a slow orbit; `CUTAWAY` / `MICRO_FLOW` / `HIGHLIGHT` / `SCALE` |
| `PAYOFF` | the consequence, the twist | wide again or follow the consequence; sting, push with roll, last physical beat on the final word |

Rules:
- **The camera follows the noun.** Look at `work/match.md`: when the narration names a thing or an action, the look point of the camera is on that thing from 8-15 frames before the word until the sentence ends. Retarget with a camera key (`glide` 18-40 f) or a cut for big jumps.
- **Vary the job and the size.** No two consecutive shots with the same job and framing; no more than two consecutive medium shots with `front` faces. A good default order for a 45 s short: `ESTABLISH`, `ACTION`, `INSERT`, `REACTION`, `ACTION`, `INSERT`, `MECHANISM` (x1-3), `REACTION`, `PAYOFF`.
- Every `ACTION` shot has a pose or a walk for each visible person; every `INSERT` names its object in `world.ts` / `build.ts` (`obj.name`), so a visual mode can also target it.
- On a `PAYOFF` or `REACTION` shot the camera stays still (set `job` in the `ShotDef`: no hand-held float, `docs/camera.md`).
- Each job has a ready preset in `engine/camera.ts` (`establish`, `action`, `insert`, `reaction`, `mechanism`, `payoff`) and free moves for the rest (`orbit`, `path`, `crane`, `track`, `dollyZoom`): `docs/camera.md`.
- Interior cameras are limited by walls and the sight-line culler: pick the camera for the job first, then remove or hide the wall (`hide` in `CUTAWAY`, or leave the wall out of the room) instead of backing the camera into the room.

## 3. The mechanism beat is mandatory

The script formula has a pivot ("You see,") where the real mechanism is explained. That beat is the point of the video, so it is **never** drawn as people standing in a room.
- In the shot plan mark the pivot sentence and give it **at least one shot with a main mode**: pick by the trigger table in `docs/visual-modes.md` (inside / structure -> `CUTAWAY`; invisible flow, current, gas, pressure, cracks -> `MICRO_FLOW`; the single culprit and its force -> `HIGHLIGHT`; huge, tiny, tall, deep -> `SCALE`; time passing -> `TIMELAPSE` (the world changes, nothing is drawn on screen); a person's feeling -> `PERCEPTION_FX`; what a closed thing carries or holds -> `XRAY`). The move into the pivot can be a whip with `MOTION_BLUR` (`docs/camera.md`).
- The mechanism beat may run 2-3 shots in a row with a mode each (the mode budget of one per 10 s, `docs/visual-modes.md`, applies to the rest of the short, not to this beat; a longer explanation is 2-3 mode shots of 2-3 s, not one long shot). Camera job `MECHANISM`.
- If the story has no pivot, the shot that carries the cause of the twist is the mechanism shot.
- No mechanism shot may be a pure reaction close-up. Cut back to the people (`REACTION`) after the effect has landed.

## 4. Check before the long render
- `node motion.mjs .` passes (section 6): nobody's body stands still for more than 0.7 s, at least 85 % of the frames move the body, every shot touches an object, every cut has a moving body on both sides.
- `node motion.mjs .` passes (no STILL, BEATS or CUT lines); nothing in the console but the example-cast notice (never in a real story).
- Contact sheet: in each still, can you say what the person is doing and to whom? Is anybody except a `REACTION` face looking at the lens?
- Every shot has a camera job in the plan; the pivot sentence has a mode shot; consecutive shots differ.

## 5. Rhythm
Framing length, sizes and transitions: `docs/camera.md` (move, land, hold).

## 6. Choreography: characters DO things all the time (`engine/character.ts`)

A story says what every character does as a **`CharSpec`** per scene, in SHOT-LOCAL frames (0 = first frame of the shot); the pose, face and position of every frame are computed from it (`castAt`, a pure function of spec, frame and camera).

```ts
export const SCENE_A: CharSpec[] = [
  { id: "ana", ...ANA, position: [0, 0, 6], startFace: "smile",
    walk: { from: [0, 6], to: [3, 3], start: 0, end: 60 },                       // walks in (a figure that goes somewhere WALKS there)
    hold: [mug()],                                                               // a real 3D mug in the right hand
    poses: [{ at: beat(66), value: "offer" }, { at: beat(100), value: "shrug" }],  // offers it, then shrugs: each finishes 4 f before its word
    faces: [{ word: 66, face: "happy" }, { word: 100, face: "confused" }] },
  { id: "ben", ...BEN, position: [3, 0, 3], look: [0, 6], nods: [40, 80],        // turns toward the door, never more than 0.9 rad off the camera
    poses: [{ at: beat(30), value: "armsUp" }, { at: beat(105), value: "point" }], faces: [{ word: 30, face: "shocked" }, { word: 105, face: "smug" }] },
];
export const SCENES = { a: SCENE_A };     // scene key -> CharSpec[]; ShotDef.scene (story.ts) names it
export const sceneOfShot = (s) => s.scene ?? String(s.id);
```
`...ANA` spreads `{ who, wear }` from `src/outfits.ts`; fields: `position [x, y, z]`, `facing | look + turn`, `scale`, `poses`, `faces`, `startFace`, `walk`, `nods`, `talk`, `energy`, `alive`, `hold`, `bones` (`docs/characters.md`). Positions are ground metres of the world in `build.ts`.
- **Words drive the frames.** Take the frame of the stressed word from `work/words.json` (shot-local = word frame - shot `a`). `python3 acts.py` reads the narration and writes `work/acts.md`: for every action verb (Indonesian and English: berlari, mengambil, menunjuk, memberikan, tertawa, kaget, walk, grab, hand, point, laugh ...) the frame it starts, the CharSpec fields that draw it and a camera angle; phrases without a verb get an INVENT line (react, walk to the thing, show it). Copy them into `src/choreo.ts`.
- **One story action about every 1.2-2 s of speech:** a pose key, a face key, a nod or a step. Poses hold until the next key, so key a return (`idle`) when a gesture should end.
- **The audit.** `node motion.mjs .` (after `node build.mjs .`, no browser, one second) samples every frame of every character and prints, per shot, the share of frames in which the BODY is in deliberate motion (a gesture on its way, a walk, a nod, a hop; the breathing sway does not count), the longest still stretch, the distance walked and the beats. It exits 1 when anybody holds still longer than `--max-still` seconds (default 2.0), is in motion in fewer than `--min-active` % of frames (40), the busiest character has fewer than 2 beats (`BEATS`), a cut falls on a still pose (`CUT`) or the locations are too few (`PLACES`), plus the camera grammar of `docs/camera.md` (`OPEN`, `JUMP`, `AXIS`, `PUSH`, `RHYTHM`; `SPEED` and `MIX` are warnings). `PROP` and `ALIVE` are warnings.
- **Rules.** (1) Every character on screen has beats for the whole shot; "listens" is a face change + a nod or a gesture, not a pose. (2) A figure who goes somewhere WALKS there (no teleport). (3) Reactions are actions: startle = `armsUp` or `jump` + `shocked`, joy = `celebrate` / `clap` + `happy`, doubt = `shrug` + `confused`. (4) Gaze on the object or the other person (`look`), never on the lens.

### Anti-static rules
- **Prop business.** Hands never hang at the sides. Every shot of 1.5-3 s holds at least ONE physical interaction with an object: `hold`, `offer`, `point`, `water`, `holdUp`, a walk to it. With no object, use the body: a quick step, a sharp head turn, both hands expressive (`explain`). `motion.mjs` check `PROP` (a warning).
- **Three phases per shot** (as pose keys): **anticipation** (the body before it moves; automatic 2 frames before every gesture), **peak** (the decisive pose: `point` at the wheels, `armsUp` at the surprise), **follow-through** (the face and the next pose answer it). `acts.py` prints the phases for every verb. `motion.mjs` check `BEATS`.
- **Eyes on the action.** `look` on the object or the other person, never on the lens (the one exception is the marked reaction close-up).
- **Environment answers.** Every physical action triggers something around it: dust rises, a door swings, water sloshes, paper flies, the light changes (props moved by the same beat).
- **Action bridge across a cut.** Start the move in the last 0.5 s of shot A (a gesture finishing right at the cut), cut at the peak, finish it at the start of shot B. Never cut on a figure that is not moving: `motion.mjs` check `CUT` measures both sides of every cut on their own (the last 5 frames of A, the first 5 of B).
- **Thresholds.** `motion.mjs` defaults: nobody still > 2.0 s, body in motion in >= 40 % of frames, shot length warning outside 1.4-6 s (`LEN`; a framing is about 2.1 s).

## 7. Banned static phrases (describe the verb, never the pose)
Never write in a plan, a cast table, a comment or a shot description: "stands in front of the camera", "explains to the viewer", "just looks", "silently waits" (Indonesian: "berdiri di depan kamera", "menjelaskan ke penonton", "hanya melihat", "diam menunggu", "menatap kamera"). Write a kinetic, visually measurable verb with an object: "grabs the lever and pulls it down", "slams the door and steps back", "leans over the desk and taps the screen". `python3 acts.py` lists every banned phrase it finds in `work/PLAN.md`, `work/script.txt` and `src/*.ts`.



## 8. Actions, turns and the front of the face (`docs/acts.md`)
- A figure that DOES something uses `acts` (`engine/actions.ts`): `sweep`, `climb` (with `rise`), `drive`, `shoot` (with `shots`), `run`, `hammer`, `dig`, `push`, `carry`, `throw` (with `shots`). Frames are shot-local like `poses`. An action takes over hands, spine and legs for its window; `poses` hands are ignored then, `faces` and `talk` keep working. Tools it needs are real props (`hold: [broom()]`, `rifle()`, `shovel()`, `hammer()`, `crate()` from `engine/actprops.ts`; they follow the body, not the card).
- The FACE rule changed: while a figure acts the face need not be visible; **while it talks the camera is on its front** (`talk: [[from, to]]`, `talkBeats`, lint FACETALK: body within 0.7 rad of the lens, MS or closer, head in the picture). Turn a figure between the two with `turns: [{ at, facing, dur }]`.
- The camera follows what a figure does: `actBeats` (one framing per action, side chosen so the lens does not cross the set), `follow`, `profile`, `behind`, `front` (`engine/followcam.ts`). A follow is a FOLLOW beat of the narrator camera. Lint: ACTFRAME, ACTS.
- `look` still keeps a figure within 0.9 rad of the lens; use `facing` (+ `turns`) for a figure whose back or profile is the point.
