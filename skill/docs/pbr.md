# PBR surfaces (v23): real textures instead of a painted toy world

The reference shorts (Rick's Clips) are not flat toys: stone has blocks, joints and chips, cobbles are round with dark gaps, decks have grain, cliffs have layers, and the light
catches all of it. `engine/pbr.ts` gives the engine that kind of surface. The old painted look (`paint()`, `texMat()`, `docs/diorama.md`) stays for toy-like props and still works.

## What it is
A PBR material = albedo + normal + AO / roughness / metal. They are mapped in WORLD space (triplanar), so a box, a cylinder, a merged batch, terrain or a GLB all get the right scale with
no UVs: `tile` is metres per repeat, and an object that is scaled or stretched does not stretch its texture.

```ts
import { pbr, pbrOn, pbrMaps, loadPbr } from "./pbr";
const wall = pbr("stone_blocks", { tile: 2.6, tint: "#e2dad0", keep: 0.75 });      // procedural set, made in code
const rock = pbrMaps(await loadPbr("rock_wall_08"), { tile: 3 });                   // a set from the kit / CC0 (web/tex/rock_wall_08/)
pbrOn(existingMaterial, "cobble", { tile: 3.2 });                                    // retrofit a material you already have
```
Options: `tile` (m per repeat, default 2), `tint` (multiplies the albedo), `keep` (0..1: how much of the texture's own hue survives; 0 = the texture only supplies light and dark and
`tint` is the colour, which is how one scan becomes many places), `normal` (strength), `rough`, `ao`, `macro` (slow patches that hide the repeat, default .25), `metal`, `side`, `emissive`.

## The ten procedural surface textures (no download, nothing to credit)
`stone_blocks` (ashlar, joints, chiselled edges, streaks) - `cobble` - `planks` (boards, staggered joints, grain, knots) - `dirt` - `sand` - `grass` (blades, daisies) - `strata`
(violet / magenta / orange canyon layers) - `plaster` (wall with stains and chips) - `roof_tiles` - `metal_plate` (brushed, riveted, metal = 1). All tile seamlessly at 1024 px.
Look at them all: `bash tools/setup.sh ~/shorts/lookdev sets`, shot 5 is a swatch of every texture.

## Sets from the user's kit or Poly Haven (Poly Haven is CC0: free for commercial use, nothing to credit; a CC BY set from elsewhere is allowed if you add its credit line to `work/credits_extra.txt`, `docs/kit.md`)
```bash
export GH_TOKEN=...                                      # this command only
bash <skill>/tools/kit.sh tex rock_wall_08 cobblestone_floor_04    # runs ci/textures.yml on GitHub, unzips into web/tex/<id>/
python3 <skill>/tools/pbr_fetch.py pack <folder|zip> <id> --out web/tex   # or pack maps you already have (DirectX normals are flipped for you)
```
A set is `<id>_diff.jpg` (sRGB), `<id>_nor.jpg` (OpenGL, +Y up), `<id>_arm.jpg` (R = AO, G = roughness, B = metal). `loadPbr(id, fallback)` falls back to the procedural `fallback` if the
files are missing, so a story still renders without them. Put `world.ts` `loadKit = async () => ({ rock: await loadPbr("rock_wall_08") })`. Say plainly in the reply which sets were
procedural and which were downloaded.

## Models with textures (GLB)
`engine/props.ts` `tidy()` no longer strips textures: a GLB material with a colour, normal, roughness, metalness or AO map keeps every map and its own roughness (>= 0.25), and is
not given extra grain. Flat-colour props are painted matte as before; `loadProps(names, base, false)` forces the old painted look for all.
`node tools/glb_pbr.mjs in.glb list` shows each material's maps and sizes; `node tools/glb_pbr.mjs in.glb pack out.glb --max 1024` shrinks the images and keeps every map (needs sharp).
`tools/fbx_split.mjs` can only carry a palette (`TEXTURE=`); for a model with real PBR maps export a GLB from the source and use `glb_pbr.mjs`.

## Rules
- Real surfaces for places that are looked at: walls, floors, ground, cliffs, decks. Characters stay flat cards. Props that are meant to look like toys can stay `paint()`.
- `tile` is the size of ONE repeat in metres: stone blocks 2-3, cobble 3-4, planks 1.5-2.5, grass 2-3, strata = the cliff height / 2, plaster 2.
- A PBR material is marked `richDone`: `enrichWorld` (docs/rich.md) leaves it alone. Do not stack `texMat` on it.
- Keep the camera-facing detail readable at phone size: normal 1-1.5, not more. If a surface shimmers in motion, lower `normal` before lowering `tile`.
- `#nopbr` in the URL hash gives flat tinted colour for A/B stills. Cost: three texture reads per map and axis on the GPU; about +0.5 s per frame on the CPU renderer.
