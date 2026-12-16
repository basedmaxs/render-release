# Blockout: build a world in code, Potemkin style (v18.5)

How to make the WORLD of a story (a village, a hall, a temple, a market ...) with no asset file. The method is the one of the Potemkin 3D sample scripts (Python scripts that are not part of this kit): a blockout of simple parts, every part named, detail only where the camera looks. It lives in `engine/blockout.ts`; it ships with no ready-made world: every story builds its own.

Each story's world is a few small files in `src/`: `build.ts` (the world: this is where the work is), `story.ts` (shots, sun, cameras), `cast.ts` (`stage()`: the cards of the cast; the people are in `outfits.ts`, their acting in `choreo.ts`), `world.ts` (a few lines: `StageWorld` from `engine/stageworld.ts` + your build function). Start from the scaffold that `tools/setup.sh` copies (it is a technical skeleton, not a story to imitate) and replace all four.

What the parts are good for: `house()` placed with `placed()` for a street; `wall()` around openings so the sun enters only through windows (interiors); `group()` for named targets; `lathe()` and loops for columns and colonnades; `dome()` + `cyl()` for rounded huts; `poly()` for cloth; `rod()` for poles and ropes; a texture painted in code per material.

## The seven rules

1. **A part function per element.** `house(...)`, `column(...)`, `stall(...)`, `statue(...)`, `tower(...)`. `build.ts` reads like a plan: land, then the parts, then trees, then light. Write the plan in the header (which side is north, where the camera stands).
2. **Every part carries a LABEL.** `bo.tag("tiled roof", () => { ... })`. The label IS the material name and has to exist in the palette you pass to `new Blockout({ ... })` (a typo throws). Use words you would say aloud ("sandstone paving", "cloth red", "dark door"): the shot list, the prompt and the palette then talk about the same things.
3. **World-space UVs.** Textures are projected from the world (box projection, one repeat per `tile` metres), so brick courses and paving run on across neighbouring boxes and around corners. Give a texture a `tile` that matches its real size: a 6 m `tile` makes big temple blocks, 2 m makes bricks.
4. **No unseen faces.** A down-facing face on the ground is never made; `hide(centre, normal, label)` (constructor option) drops what no shot can see. The `stats` counter tells how many triangles were kept or dropped.
5. **Detail where the camera looks.** Decide per shot where the camera stands, build the near side richly (windows, shutters, bunting), keep the far side to boxes and a roof, and leave the rest to fog, hills and the sky. Background houses are boxes with a gable and nothing else.
6. **Build a part once, place it many times.** Build it facing +z (south) at the origin, then `bo.placed(x, y, z, yaw, scale, () => { ... })` or `bo.turned(x, z, yaw, () => { ... })`. Everything inside the callback is moved with it. Plates and signs are `Object3D`s, not geometry: place them with the same numbers (the signal post in `example/kereta/build.ts` is built this way).
7. **Openings are real.** `bo.wall("x", a0, a1, p0, p1, y0, y1, openings)` is built AROUND its openings: light, sky and the world beyond come through. Do not paint a window on a solid wall when a shot looks through it.

## The parts (all take a trailing `label`, default = the current `tag`)

| call | makes |
|---|---|
| `box(x0,x1, y0,y1, z0,z1)` | an axis-aligned box from its extents |
| `cyl(x, z, y0, h, r, seg, r2)` | an upright cylinder or cone (`r2` = top radius) |
| `frustum(x0,x1, y0,y1, z0,z1, tx, tz)` | a box whose top is pulled in (pylons, plinths, tapered walls) |
| `gable(x0,x1, y0, z0,z1, h, ridge, roof, end, under)` | a roof prism, ridge along `"x"` or `"z"`; slopes, end triangles and underside can carry three labels |
| `lathe(x, z, profile, seg, { sx, sz, lobes, depth })` | a solid of revolution from `[radius, y]` points: columns, statues, fountains, towers; `lobes` makes fluted or bundled stems |
| `dome(x, z, y0, r, h)` | half a ball: adobe domes, cupolas, bushes |
| `disc(x, y, z, r, t)` | a flat disc facing +z: clock faces, rose windows, shields |
| `rod(p, q, r)` | a bar between two points: poles, pipes, braces, ropes |
| `poly(faces)` | any convex solid from faces of `Vector3` corners: sloped awnings, cloth, wedges |
| `wall(axis, a0, a1, p0, p1, y0, y1, openings)` | a wall with openings (`{ a0, a1, y0, y1 }`) |
| `frame(axis, a0, a1, y0, y1, p, { cols, rows, t, d, bars, glass })` | window frame with mullions, optional glass label |
| `steps(axis, a, dir, p0, p1, y0, n, rise, run)` | solid steps |
| `group(name, fn)` | everything in `fn` goes into its own `Group` named `name`: a target for HIGHLIGHT / CUTAWAY / XRAY (`docs/visual-modes.md`) or for your own animation |
| `build(root)` | one merged mesh per label under `root` (a whole town is a handful of draw calls) |

A palette entry is a hex colour or `{ color, tex: () => texture, tile, rough, bump, emissive, ei, flat, kind }`. `kind` sets the world-space surface detail of `enrichWorld` (`"ground"` adds grass; use `"tex"` for sand and paving). Textures come from `engine/diorama.ts` (`plasterTex`, `tileTex`, `plankTex`, `dirtTex`, `lawnTex`), `engine/paint.ts` (`stone`, `cobble`, `ctex`) or your own `ctex` painter (see `strataTex` and `plankTex` in `engine/sets.ts`, or `fieldsTex` and `dirtTex` in `example/kereta/build.ts`).

## Light and text

- Lamps and lit windows: `const rig = new ColorRig(root)`, `rig.add({ pos, color, intensity, range, per: { golden: { k: 1 }, night: { k: 1 } }, halo })`, and `rig.swap(matcher, { golden: { color, ei } })` to make emissive glass glow at golden hour or night. Return `{ rig, tick }` from the build function; `StageWorld` applies the rig for each shot's light preset.
- Daylit interior: the sun is world-absolute (`ShotDef.sun`), walls with real openings, `indoor` preset; add a few cool point lights near the windows (`per: { indoor: { k: 1 } }`) as fill. Keep the camera inside the room: a lens outside the walls sees the walls from behind.
- Text on a building or prop comes from `engine/labels.ts` (sign, plate, stencil), never drawn into the blockout textures. `bunting()` for flags is in `engine/diorama.ts`.
- Animation = a pure function of `(shot, frame)`: `tick(id, f, t)` returns nothing and poses things (the fountain drops in `village`).

## The shared engine files

- `engine/blockout.ts`: this kit.
- `engine/stageworld.ts`: `StageWorld`, the World class for a blockout story (camera, sun, rim, sky, fog, grade, cast); `world.ts` of an example is `class World extends StageWorld` with your build function and two numbers (`shadowR(id)`: half-width of the sun's shadow box, `fog`: fog multiplier, a room wants 0.15).
- `engine/cardstage.ts`: the character cards (canvas pool, lit cards, effect cards, `stageScene()`, `contact()`, held props) that a story's `cast.ts` imports; the people are `engine/character.ts` (`docs/characters.md`).

## Check a world

`bash tools/setup.sh ~/shorts/<slug> village`, edit `src/build.ts`, then `node build.mjs . && ALLOW_EXAMPLE_CAST=1 node render.mjs stills 30,125,235 && python3 sheet.py stills stills/sheet.jpg 3`. Things to look at in the stills: a character that is out of frame (put the cast on the camera's axis, 3-7 m ahead of the lens: `who` in `story.ts`), a prop in front of the lens (benches, barrels, lamp posts on the camera path), a flat colour where a texture should be (a missing `tile` or `kind: "ground"` on sand).
