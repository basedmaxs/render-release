# The story layer: what to rewrite for each story

`engine/` (look) stays as it is; each new story rewrites five files in the project's `src/`, starting from the starter scaffold (`example/starter`): `story.ts`, `choreo.ts` (what the characters do), `outfits.ts` (who they are), `build.ts` (+ `world.ts`, which only wires the world to the engine); `cast.ts` is three lines and stays. Keep their exports (contract in `render.md`) and `main.js` needs no change.

## story.ts (timeline, pure functions of the frame)
- `FPS = 30`, `TOTAL` = round(voice seconds x 30).
- `SHOTS: {id, a, b, light, crowd, tau}[]`: contiguous frame ranges, `id` = index + 1, `light` = `"day" | "golden"` (the grade, sky and sun follow it). Add your own fields (crowd mode, story time `tau`).
- `ShotDef.via` (`engine/transitions.ts`, `docs/camera.md`): how the film gets into a shot at a place change: dissolve, match cut, push-through or follow; `XFADE = xfadeOf(SHOTS)` and `layersAt = layersFrom(SHOTS, XFADE)` derive the cross-fades from it (the old hand-written `XFADE: {shotId: frames}` table still works). `ShotDef.job` (camera job: PAYOFF / REACTION keep the camera still), `hand`, `seed`: the hand-held float. `camAt()` may return `focus` (rack focus). `FLASH_AT`: first frame of the 4-frame white flash (set it past `TOTAL` to disable).
- `layersAt(f)`: 1 or 2 `{id, alpha}` layers. Keep as is.
- **Camera kit:** `engine/camera.ts` (presets per camera job, free 3D moves, kicks, `keepInside`; `docs/camera.md`; used by every example). All examples use it: a `story.ts` keeps only the per-shot camera DATA (`KEYS[id]`, built with `landKeys` from `engine/landhold.ts`) and imports the presets and `runKeys` from it. **Cameras** `KEYS[id]`: a list of keys `{f, dur?, cut?, s: f => ({pos, look, fov?, roll?})}`. First key = the opening framing; a later key glides to its `s(f)` over `dur` frames (default 24) with smootherstep (`glide`), or hard-cuts with `cut: true`. Helpers: `dolly` (slide toward the look point), `zoom` (change fov), `pushK` (creeping push-in with optional punch on a word), `rolled`.
  - Cuts on big jumps; everything else a glide of 18-40 frames (v17: a snap of 5-10 f is a second speed class, allowed only with `MOTION_BLUR` and a non-linear ease: `docs/camera.md` "Camera speed classes"). **Every hold creeps in** (0.15-0.35 %/f, 0.6 %/f on a punch word): no static hold of 4+ frames, or QA flags a freeze.
  - Rolls of 4-5 degrees for drama. No hand-held float. Impact kicks (`KICKS`/`kickAt`): the image offset flips sign every frame and decays over 7 frames.
  - Low camera heights; eye-level for faces; lens ~2.5 m up if a railing would cross torsos.
- `MODES` (optional): `ModeSpec[]` from `modes.ts`, absolute frames, one spec per effect (`docs/visual-modes.md`). Name the objects it targets in `world.ts` / `build.ts` (`obj.name = "valve"`, whole Groups, not merged Batches). `main.js` needs no change; `#nomodes` switches them off for A/B stills.
- `FOREGROUND`: near framing props (a cart, a bush) visible while `a <= f < b`, inside one shot. Use in about a third of shots; they must read as an object or be removed (a cut-off green blob reads as a ball).

## world.ts + build.ts (the place)
- **One world, many places.** A story of 60 s needs at least 6 locations (`docs/locations.md`): build each one on its own island (`at = [i * 5000, 0, 0]`, like `example/sets`), give each shot `place` and `at` in `SHOTS`, and offset the camera by `at`.
- `World` builds one `THREE.Scene` root: sky shader (colour = horizon), fog = horizon colour, ground/water, buildings and props, the story's moving parts, the cast. `update(id, f, camera, scene)` poses everything for shot `id` at frame `f` and returns the look target. It also freezes the sun per shot, camera-relative, and fits the shadow camera.
- `build.ts` makes geometry from `Batch`es (merged boxes with painted tiles), `house(...)`, `prop(...)` for hand-built props (`props.ts`) and kit objects from `engine/diorama.ts` (`natureKit()`, railway props), and a **sight-line culler**: anything blocking a camera ray is removed (cameras otherwise end up inside houses). Build with simple boxes + painted textures; muted albedos (`docs/look.md`).
- Textures come from `paint.ts` (`ctex` canvas textures, HD painters for planks, stone, facade, roof, grass, water, clouds). Seams are painted in as dark tints; no ink on floor/wall joins.
- Lighting: `lights.ts` `LIGHTS` / `LOOK` per light preset; two-tone shading in `shade.ts` (`twoTone`, `untone`): cool tint only in shade.
- **Ink layer:** world meshes get ink automatically; billboards (characters, fx cards) go on layer `NOINK` (exported by `ink.ts`) because they carry their own plum outline.

## outfits.ts + choreo.ts + cast.ts (characters)
- The people are the foziscribe cast (`docs/characters.md`): a toon drawing over a 3D skeleton, drawn onto a **760x1100 design card** (soles at y = 975, 1 unit = 1.7 m / 777 at scale 1), textured onto a camera-facing plane that is lit by the scene (`cardshade.ts`), casts a person-shaped shadow and gets a contact blob. Resolution follows the distance (2.0 / 1.4 / 0.8 x).
- `src/outfits.ts`: who they are: `export const ANA = { who: "woman", wear: { ... } }` plus the props they hold (`mug()` builds a real THREE object). `EXAMPLE_CAST` guard: `docs/characters.md` section 1.
- `src/choreo.ts`: what they do: `SCENES: Record<string, CharSpec[]>` in shot-local frames and `sceneOfShot(shot)` (`docs/staging.md` section 6). `node motion.mjs .` reads it with no browser.
- `src/cast.ts`: `stage(id, t, camPos) = stageScene(id, t, camPos, SHOTS, SCENES, sceneOfShot)`: the cards (people, held props, contact shadows) of one frame. `Pool` caches card canvases, `Actor` places a card, `Fx` places effect cards (burst, splash, puff, stars, ring, cloud: `engine/cardfx.ts`), `HeldRig` moves the real props to the hands. `world.ts` applies `place.squash` (the hop squash) to the card's scale and calls `held.update(st.held)`; copy those two lines from `example/starter/world.ts` (the `sets` look-development scaffold has no cast).
- Motion is the engine's: walk phase follows the distance travelled (feet glued), breathing and weight shift run under every pose, gestures anticipate and overshoot, blinks every 3.3 s and through every face change (`docs/characters.md` section 4).

## Staging (what every card does and which way it faces)
- Every visible person has a pose or a walk, a face and a `look` in every beat (`docs/staging.md` sections 1 and 6): `poses: [{ at: beat(word), value }]`, `faces: [{ word, face }]`, `look: [x, z]`; `front` only for a marked reaction close-up.
- `example/starter/choreo.ts` shows the shapes (two people walk toward the lens, then stand and talk, Ben holds a mug); `example/patterns/choreo.ts` is a second template; `stageScene()` in `engine/cardstage.ts` plays it.
- The camera of every shot has a job (`ESTABLISH` / `ACTION` / `INSERT` / `REACTION` / `MECHANISM` / `PAYOFF`) and follows the noun of the narration; add the camera key that retargets `look` 8-15 frames before the word. `docs/staging.md`.

## Per-shot checklist
Camera job chosen and visible; every visible figure acts and faces its target (`node motion.mjs .` passes); light chosen; camera keys with creeping pushes; characters readable at phone size; no prop within ~2 m of the lens unless intended; no text in the world; every visual reaction 0-3 frames before its word.

## Other settings (city, modern)
The look layer is setting-neutral; the only scaffold is a toy railway valley, a technical skeleton to replace. For a **city** story rewrite the same files and expect to add: textures in `paint.ts` (asphalt with road markings, pavement, concrete, glass-and-window facades; there are only grass, cobble, stone, planks, brick, roof, timber facades and water), a taller building builder next to `house()` in `build.ts` (same `Batch` boxes + painted tiles), props (cars, streetlights, traffic lights, signs, bus stops) built in code like the diorama props (`engine/diorama.ts`: `Batch`, `paint()`, `texMat()`; the kit ships no model files), modern `Outfit`s and hand props in `toon.ts` (`Prop` has only icecream / shako / hammer), and, for night or neon, a new preset in `lights.ts` (`day`, `golden`, `indoor` and `night` exist). Build one or two blocks, not a whole city: CPU render is about 10 s/frame, the sight-line culler in `build.ts` already removes buildings that block a camera, and shop and street signs stay blank.

Indoor stories and any new world: write them in the story's `world.ts` (start from `example/starter/world.ts`).

## Real look: what the story layer must do
- Materials only through `lam()` / `stdFrom()` (`build.ts`) or `metal()` / `makeWater()` (`real.ts`); never a custom ShaderMaterial or `twoTone()` for world surfaces (twoTone is a no-op in the real look). Add the new key to the `ROUGH` table (roughness, bump) and, if a photo set should replace it, to `ROLE`.
- `World` must expose `lastSun` (the camera-relative sun direction it computed) and `light` ("day" | "golden"); `main.js` uses them to pick the preset. Sky, clouds, fog and the sun colour come from `REAL_PRESET[light]`; the example `world.ts` shows the `if (REAL) { ... } else { toon }` branches.
- Per-shot sun az/el overrides still work (`lights.ts`). The environment light has no sun position (it is a sky / ground gradient), so any sun elevation works.
- Higher-detail geometry is the story's job: build denser props in code (more segments, trim) or ask the user for models they own; the kit ships none.


## Semi one take (v25: the default scaffold `example/semitake`)
`story.ts` builds `TAKE = buildTake(LEGS)` and exports `FPS, TOTAL, FLASH_AT, SHOTS, layersAt, camAt, skyAt, MODES, shotAt`. `skyAt` is new: the animated sky of a morphing `sky` link; `main.js` and `world.ts` read it through `lightingAt(story, id, frame, REAL_PRESET)` (`engine/skymix.ts`) instead of `REAL_PRESET[shot.light]`. A shot may carry `at` (the island of its place), `cover` (cloud cover) and `fog`; `cast.ts` offsets the cards by `at`, so `choreo.ts` stays in each place's own metres. Beats: `actBeats` + `talkBeats` + `mergeBeats` (`engine/followcam.ts`). Details and limits: `docs/semitake.md`.
