# The diorama look (v18, default)

> Direction (v24.4): places that are looked at use real PBR surfaces (`docs/pbr.md`, `docs/detail.md`). This page describes the painted layer that props and the narrator scaffold still use.

A toy-like, hand-painted 3D world: saturated flat colours, rolling mown hills, chunky simple props, a bright sky with soft clouds. It was studied from a reference video whose world is deliberately NOT photoreal (stripe-mown hills, faceted trees, thick-shaped locomotives, painted signs, flat 2D characters standing in it). Nothing is loaded from a file: every texture, tree, prop, sign and light is made in code.

## What makes it read as a diorama (the rules)
1. **Colour is pushed, not measured.** Grass `#5fbd3f` / `#4fa836` in alternating stripes, cobalt sky, pale horizon, cream and red accents. `REAL_PRESET.*.finish.sat` is 1.28-1.32. Never desaturate to "look real".
2. **Matte nature, shiny metal (v18.8, `docs/realism.md`).** Grass, soil, wood, cloth, plaster and stone: roughness .85-.95, no photo texture. Metal is polished and reflects the sky: rail heads, steel tyres, rods, brass trim, black iron, and lacquered paint (clear coat) on boilers and cabs, through `steel()` / `metalOr()` in `engine/physics.ts`. `#toy` brings back the old all-matte look.
3. **Chunky, simple shapes with one lighter and one darker tone** instead of surface detail: faceted canopies (`blobGeo`, flat shading), thick boilers, big wheels with 6-8 spokes. Exaggerate scale: a hill 24 m high beside a 7 m locomotive.
4. **Mown stripes follow the slope** (`terrain()` maps UV from world metres), a few flowers and clover in the lawn texture, short 3D tufts and flower clumps near the track.
5. **Light that models form (3D):** sun from the SIDE and low (`ShotDef.sun` az ~50-60 from the camera's back-right, el 25-30 by day), never from behind the lens; fill weaker than the sun (`envI` ~.5 day, so shadows go blue instead of grey); AO radius ~3.4, intensity ~3; a cool rim light with no shadow (`rim` in `example/narrator/world.ts`) separates props from the background; contrast 1.18. Flat lighting is the first thing that makes the world look "2D".
6. **Environment:** blue sky fill and a green bounce from the ground (the procedural environment, `REAL_PRESET.*.env`), no grain, small vignette. Golden hour = amber haze, long shadows, purple-blue shadow tint.
7. **Depth in three layers:** near framing (bush, lamp post, flowers), the set with life (track, train, station, booths, people), far layer (patchwork fields, hills and mountains in haze, a real horizon, clouds).
8. **Every prop reads by its shape and colour**, with no lettering.
9. **Characters stay flat cast cards** (`docs/characters.md`: cartoon people over a 3D skeleton), lit by `cardshade.ts`; they stand in the world like paper figures.

## Files
| file | what |
|---|---|
| `engine/real.ts` | the look: presets (`day`, `golden`, `indoor`, `night`), procedural environment (`EnvBank`, `RealPreset.env`), sky, clouds, fog, finish, `stdFrom`, `deriveMaps` |
| `engine/diorama.ts` | painted textures (`lawnTex`, `dirtTex`, `gravelTex`, `plankTex`, `tileTex`, `plasterTex`, `fieldsTex`), `terrain()` / `hill()` / `slopeNormal()`, `Batch` (merge to one mesh per material), `natureKit()` (trees, pines, bushes, flowers, tufts, rocks, mushrooms), railway props (`track`, `locomotive`, `tender`, `wagon`, `station`, `ticketBooth`, `picketFence`, `lampPost`, `flagPole`, `bunting`) |
| `example/narrator/` | the technical scaffold `setup.sh` copies: a quiet meadow with a path, 2 shots, 2 people. Replace it, do not imitate its story |

Start a project with `bash tools/setup.sh <dir>`.

## No words in the world
World text (v22.1) lives in `engine/labels.ts`: `signBoard`, `gateBanner`, `hangBanner`, `carvedWord`, `newspaper`, `handSign`, `moneyBag`, `tinCan`, `plate`, `stencil`, `hillNumber`, `groundText`. It is set dressing on a surface, never a floating label; rules in `docs/rules-look.md`. `bunting()` (flags) is in `engine/diorama.ts`.

## Building a new diorama world (checklist)
1. `groundY(x, z)` height function: flat in the corridor where things stand, `hill()` bumps beside it, a gentle roll. Pass it to `terrain()` for the near land (cell 3 m) and a second coarse `terrain()` (cell 14 m, `fieldsTex`) for far fields and mountains.
2. Put hand-built props (`locomotive`, `station`, ...) as Groups; scatter vegetation through `Batch` (`V.add(kit.tree_1, at(x, y, z, yaw, scale))` then `V.build(root)`): 400 plants cost a handful of draw calls.
3. Text on a prop only through `labels.ts` (a stencil, a plate); otherwise add shape, colour or an object that explains itself.
4. Animate only as a pure function of `(shot, frame)`: a vehicle's position, wheel spin (`userData.spin`), smoke puffs, flag sway (the flag in `example/narrator/world.ts`).
5. Sun is world-absolute per shot (`ShotDef.sun`); keep the sun BEHIND the camera so fronts are lit. Golden hour: `el` 12-18, light must still hit the faces you want read.
6. Stills of every shot, check them at phone size, `fillcheck.py`, then the full render. CPU cost: about 9-12 s/frame at 1080x1920.

## Writing your own props
Use `paint(hex, rough, { flat })` for cached matte materials, `put()`-style meshes with `castShadow` and `receiveShadow`, cylinders for anything round (wheels get `userData.spin = radius`), and keep each prop under about 60 meshes; merge repeated props with `Batch`. Painted surfaces: `texMat(tileTex(...), repeatX, repeatY)` gives a texture plus a derived relief. Keep textures painted (no photographic textures: the look is hand-painted); hard-surface props can be Forma GLBs (next section).

## Forma props and the arrangement (v18.3)
- **Make a prop** (for one video, run it inside the project: `SKILL.md` "Forma props per video"): write `tools/forma/props/<name>.forma` (Forma-Pipe: Z-up, metres, base on z = 0, colours as `{#rrggbb}`), run `cd tools/forma && npm i && node build.mjs` (or `FORMA=<path to forma-3d> node tools/forma/build.mjs`), look at the 4-view `<name>.png` next to the GLB, then `setup.sh` copies `props/*.glb` into the project. Load it with `loadProps(["water_tower", "<name>"])` in `world.ts` (the list you pass is what loads; `PROP_NAMES` in `engine/props.ts` is only the default list).
- **Style check:** `node tools/forma/build.mjs` ends with `tools/forma/check.mjs` (also runnable alone: `node tools/forma/check.mjs [dir | file.glb]`). FAIL = will not match the world: textures, metallic > 0, base not on the ground (y = 0), more than 60 meshes, a group of parts not joined to anything that stands on the ground (`FLOATING`). WARN = judge it on the PNG: `GAP` (a part hanging 2-30 cm above another with nothing between, e.g. a caster without a fork), `BURIED` (a whole part under the ground), gloss below roughness .6 (`tidy()` flattens it to .78 anyway), more than 14 materials, no saturated accent, a dull mid-grey that is not stone, a glowing material that is not lamp glass, size outside 0.2-20 m, more than 20000 triangles. The four shipped props pass with no WARN.
- **Forma habits that bit us:** (a part that floats is now caught by `check.mjs`: give every wheel an axle and every axle a bearing on the frame;) `add(b, at=[...])` puts `b` at the ABSOLUTE point (not relative to the part before it); `rot(...)` turns about the origin, so write `box | move(offset from pivot) | rot(...) | move(pivot)` for arms and anything that must hinge; `cyl(..., z0=0)` sits on the ground, `box` is centred.
- **Place it:** `putProp(root, props, "water_tower", x, groundY(x, z) - 0.15, z, yaw, scale)`. A prop that failed to load only warns, the world still renders. Props are painted matte by `tidy()` (metal only on materials named `metal_*` / `steel_*` / `iron_*` / `brass_*` / `chrome_*`, v18.8); emissive lamp lenses keep their glow.
- **Arrangement in `example/narrator/build.ts`:** near layer = a bench, lamps and a fence beside the path (framing objects for low shots), mid layer = trees, bushes and flowers along it, far layer = hills with a flag, far fields and farms in haze. Keep every new prop out of the camera paths (`camAt` in `story.ts`) and out of the middle third of the frame where the characters stand.

