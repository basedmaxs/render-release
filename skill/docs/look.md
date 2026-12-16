# The look

Two looks share the story layer. **The DIORAMA look (`REAL` in the code) is the default** (`docs/diorama.md`: the style rules and the prop kit); hash `#toon` selects the legacy toon look, its numbers are further down, from "Toon look". The look layer files: `real.ts` (everything of the real look), `lights.ts` (sun az/el per shot, used by both), `cardshade.ts` + `toon.ts` (characters, both looks), `shade.ts` / `ink.ts` / `grade.ts` / `paint.ts` (toon, and the painted textures both looks start from).

## Diorama look: what is on screen
RenderPass -> N8AO -> [bloom (emissives) + exposure + Neutral tone map + finish], MSAA 4. Ink pass: selective, thin lines on buildings and props only (v20.1, `inked(obj)`, `#noink` switches it off). World = `MeshStandardMaterial`; characters stay flat cards.

| layer | how | knobs (`REAL_PRESET.day` / `.golden` in `real.ts`) |
|---|---|---|
| materials | `lam(key, ...)` in `build.ts` returns `stdFrom(...)`: painted albedo + a normal map derived from it (<= 1024 px, bump per key in `ROUGH`), roughness per key; metals via `metal()`; kit objects (`diorama.ts`) use `paint()` / `texMat()` | `ROUGH` table in `build.ts` |
| ambient light | procedural gradient environment (zenith / horizon / ground colours, linear HDR) -> PMREM; blue sky fill and a green bounce, no file | `env {top, horizon, ground}`, `envI` |
| sun | one DirectionalLight with 4096 shadow map; az/el per shot from `lights.ts`, colour/intensity from the preset | `sunCol`, `sunI` |
| sky | Preetham `Sky` + procedural cloud dome (fbm) + `FogExp2` coloured like the horizon | `sky {turbidity, rayleigh, mie, mieG, k, tint}`, `cloud {cover, lit, shade}`, `fog`, `fogDensity` |
| contact shadow | N8AO (half resolution, 8 samples, denoised: 8 samples, radius 12, 2 iterations in `main.js`) | `ao {radius, intensity, falloff, samples}` |
| tone + grade | exposure, NEUTRAL (or `AGX`/`ACES`; AgX desaturates the world, see CHANGES.md "Tone map"), then `FinishEffect`: saturation, contrast, split tone, vignette | `exposure`, `tone`, `finish`, `bloom` |
| grain | removed in v20 (`grain.ts` is gone) | - |

Presets `indoor` and `night` (rooms) and the fields `lampK`, `dayK`, `cardGain`, `room`: `docs/interiors.md`.
Start values (diorama): day = sun 3.1 warm white, env 1.0 (cobalt top, pale horizon, green ground), exposure .84, sat .86 (v20.1), AO r 2.4 / i 1.5, fog 0.0016; golden = sun 6.2 #ffb35c, env 1.1 (amber horizon, violet top), exposure .92 (v20.1), sky k .95, fog 0.0020 peach. Both use the Neutral tone map. Do **not** change `tone` between day and golden: the tone-map shader would recompile every crossfade.

### Glossy materials (plastic, lacquer, metal)
Default roughness is .85 (matte). For a shiny look: plastic / lacquer = `rough` .15-.3 + `coat` 1 (clearcoat); metal = `metal()` or `flat(col, .2, 1)`; reflections come only from the procedural environment (`envI` 1.0+, `softbox` panels give sharp highlights) and the lamps, not from other objects. Wall, fabric and carpet stay matte (rough .9+). See `CHANGES.md` "Gloss pass". **Characters share the world's light (v18.9):** `setCardLight()` + `cardShadowProxy()` in `engine/cardshade.ts`, `docs/lighting-match.md`; `#flatcards` = the old pasted-on cards. **Diorama metal (v18.8):** use `steel(kind, hex)` / `metalOr()` from `engine/physics.ts` (rail, railFoot, tire, rod, brass, iron, lacquer, chrome) and read `docs/realism.md`; flags: `#toy` (old matte metals, no effects), `#nophys` (shiny metal, no sparks). Sharp studio highlights: `softbox` in a preset (rectangles baked into the reflection env, `CHANGES.md` "Softbox pass").

### Tuning order (same frame each time, `node render.mjs stills N`)
1. Exposure and sun intensity until faces and floor read at phone size. 2. Sky `k` and `tint`, then `fog` colour = sky horizon colour. 3. `envI` (higher = softer, less contrast). 4. AO radius ~ 1-2 m, intensity 2-2.5; check with `HASH="#noao"` that it adds contact shadows without dark halos. 5. Finish saturation: Neutral keeps colour (1.1-1.2 is enough); with AgX you would need about 1.4 and it stays duller. 6. Grain last.
Never judge colour against `references/frames` (toon references); judge composition, fullness and readability.

### Flags (URL hash, `HASH="#noao,nobloom" node render.mjs ...`)
`noao nobloom noenv nograde nodof nomodes toon`. `toon` selects another look; the rest switch a part off for A/B stills.

### Depth of field (automatic)
On when the framing is close or medium (picture height at the look-at point under `DOF_NEAR` = 2.4 m, `engine/main.js`). Focus = the look-at point, or the world point a beat racks it to (`Beat.focus`, `docs/camera.md` "Rack focus": always on, only 1.4 m stays sharp). Per shot: `dof: 0` off, `dof: 2-6` forced bokeh. `#nodof` switches it off everywhere.

### Cost and memory (measured, 1 CPU sandbox, 1080x1920)
Toon ~18 s/frame, real ~25-35 s/frame, crossfade frames (two WebGL contexts) ~60 s. `#noao` saves ~4 s. Every painted texture also exists as a derived normal map **in every context**; keep derived maps <= 1024 px and normal-only (done in `deriveMaps`), otherwise a crossfade frame can come out black on small machines (symptom: a frame of a few KB). Plan CI with ~2-3x the toon time per frame (`docs/ci.md`).

### Characters in the real look
Unchanged flat cards. They are drawn with their own plum outline in the texture, so removing the ink pass loses nothing; `cardshade.ts` keeps lighting them from `CHAR` (set in `lights.ts`), so adjust a card's brightness there if a shot's exposure changes.

---
# Toon look (legacy, `#toon`; numbers from the animated-shorts bridge, measured on 20 reference shorts)

All values live in the look layer (`lights.ts`, `shade.ts`, `ink.ts`, `grade.ts`, `paint.ts`, `cardshade.ts`). Change them there. Full measurements: `references/reports/` (depth, grade, lighting, textures, outlines, motion, characters) and `references/STYLE_BIBLE.md`; reference frames in `references/frames/` (540x960).

## Post chain (main.js)
Ink -> [bloom + NEUTRAL tone map + grade], MSAA 4. No lens blur: everything stays sharp. The grade is display-referred, so it comes after tone mapping. Keep ink a separate pass.

## Light presets (`lights.ts`; sun camera-relative, frozen per shot)
- **day:** az 75 / el 48, lit [1.58, 1.5, 1.33], shade [.30, .29, .36], lift [.05, .06, .11] (cool tint ONLY in shade); sky top #3e7fd2 -> horizon #b8d0ec; fog = horizon, 25 -> 300 m; saturation 1.08; ~15 % blue haze past 60 m.
- **golden:** az 6 / el 7 (backlit low sun); key toward #FFB36B x1.5; violet-blue shade (facade ~#444380, never brown); sky #ffc47c -> #8a6f8a; peach fog only past 50 m; sun disc #ffcf9e + bloom; contact blobs + real card shadows.
- Targets: day median luma ~.57, non-ink p5 ~.23 (no crushed blacks), lit chroma C* p90 ~55; golden horizon peach #ffd08a.

## Albedos / textures (`paint.ts`, `build.ts`)
Muted brick / cream / ochre / terracotta houses with plinth, cornice, sills, hoods, door step, chimney + pot; warm grey-beige stone (saturation -35 % from "storybook"); ochre wood C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces. Lines (gaps, mortar) 3-5 px at 1080; mortar lighter and thinner than the stone, not a dark trench.

## Ink (`ink.ts`)
#030303; 5.1 px near (6 m) -> 3.3 px far (90 m) at 1080x1920; creases x0.8 from 35 degrees; depth jumps from 1 %; fog tint 0.3 only far. ~74 % of geometry edges carry a line: silhouettes, depth jumps, convex creases, contacts. No line on floor/wall seams, baseboards or horizons. Characters carry their own plum ink (#241726, thicker on the shadow side).

## Bloom, grade, grain
Bloom only on HDR emissives (threshold 1.0, intensity .5, 6 levels, radius .6; MIP chain fixed at 540x960 so the glow keeps its size). Grade per light in `grade.ts` (tone curve + tint); strength 1. Grain was removed in v20.

## Characters
Bean head h/w .94, eyes .26 W apart, no blush or eye highlights, white skin (faces read bright, set the level with `cardGain`); adults 3.5 head-heights, legs 1.4 HH; 14 expressions; tight contact shadow ~.5 under the feet + sun-direction tail by day.

## Camera targets
Hard cuts only on big jumps; otherwise smootherstep glides of 18-40 f (peak <= 25 px/f at 720p; the v17 snaps of 5-10 f are the exception, with `MOTION_BLUR`: `docs/camera.md` "Camera speed classes"); holds creep 0.15-0.35 %/f; rolls 4-5 degrees; kicks flip sign every frame and decay over 7 f.

## Readability traps (check every new prop and shot)
- A swing drawn as one rope that vanishes behind the kid reads as a hanging: two ropes to a wide plank, kid between.
- Props or flotsam nearer than ~2 m to a lens become huge cut-off blobs; re-check after every camera move. A foreground bush cut by the frame edge reads as a green ball.
- Flags: avoid accidental real-world look-alikes; use a period- and place-correct flag.
- Golden rim light as an offset outer copy turns hats into picture frames: inner rim only, head and torso only.
- Rails at chest height through characters: put the lens ~2.5 m up so rails cross legs.
- Flat holds read as freezes in QA: every hold creeps.
- Remove anything that blocks a camera ray (sight-line culler), including after camera edits.

## Look-match loop (for a "make it look like X" pass)
1. Measure first: numbers, not adjectives, per topic (the existing reports are the source of truth).
2. Render stills of the same frames: `node render.mjs stills a,b,c`, then a side-by-side against `references/frames` (`python3 sheet.py`), and score each area (colour day / golden, lighting, ink, textures, characters, depth, composition) with a numbered fix list. Use a fresh reviewer (a sub-agent given only the images) for an unbiased read.
3. Fix in the owning file, `node build.mjs .`, re-render the same frames. Contracts between files live in exported constants (`NOINK`, `FOREGROUND`, `LIGHTS`/`LOOK`).

## Backgrounds are never empty
Every shot is built in three depth layers and each must hold something readable at phone size:
- **Near (framing):** one object in a bottom or side corner, 10-25 % of one frame edge, never over a face (`FG` list in `story.ts`: bush, cart, post, branch).
- **Middle (the set):** the place itself plus life in it: extras, stalls, lanterns, flags, laundry, smoke, boats, birds, animals. A bare floor or a bare wall behind a character needs at least two of these in view.
- **Far:** the horizon is never a straight empty line. Hills, a distant town or skyline, tree lines, a tower or windmill, with fog fading them (fog = horizon colour). A sky carries clouds, a sun disc or halo, haze near the horizon.
Ground and water are never one flat colour: painted texture variation plus scattered small objects (flowers, stones, crates, puddles, ripples). Do not use inked grass tufts (they read as green boxes).
Nothing is added only to hide a gap: the filler must fit the place and the story (no random objects), stay out of the caption band (62-74 % of the height) and out of faces. Cartoon flat fills (a plain wall, calm sea) are fine when something sits in front of them.
**Check:** after the stills, run `python3 fillcheck.py stills` (see `docs/render.md`). A shot flagged `check` or `EMPTY` gets more set dressing or a different framing, then a new still. No full render until no shot is `EMPTY`.

## Volumetric sun (v18.2, golden)
`REAL_PRESET.golden.vol` turns on light shafts (`engine/volumetric.ts`): a raymarch through low haze that reads the sun's shadow map. Put the sun low and to the side or in front (`ShotDef.sun` az about 150-200 relative to a camera looking at az ~125, el 8-12): with the sun behind the camera the haze is lit everywhere and you only get a soft glow. Tune in this order: `density` (0.004 soft .. 0.010 thick), `height` (mist depth), `gain`, then `beam` (0 = only real shadows). Check that faces keep contrast at phone size; lower `gain` / `density` if colours wash out. `#novol` = off. Other lights get shafts by adding a `vol` object to their preset.

