# RICH: detailed textures and coloured light (v18.4)

> Direction (v24.4): places that are looked at use real PBR surfaces (`docs/pbr.md`, `docs/detail.md`). This page describes the painted layer that props and the narrator scaffold still use.

`engine/rich.ts` makes the diorama read richer without leaving the toy look: matte, saturated, painted. The detail is quiet at phone size and shows up close; the colour in the light is what you notice first.

## 1. Surface detail: `enrichWorld(root)`
Call once after the world is built (`example/narrator/world.ts` does it in the constructor). It patches each `MeshStandardMaterial` with a small shader addition that works in WORLD space (no UVs, so terrain, merged batches and GLB props all get it):

| layer | what it does |
|---|---|
| macro | slow colour patches (`macro` 1/m, `macroAmt`) with a hue shift: warm where the noise is high, cool where it is low (`warm`, `cool`, `tintMix`) |
| grain | fine speckle on the albedo (`grain` 1/m, `grainAmt`) |
| bump | micro relief by normal perturbation (`bump` 1/m, `bumpAmt`) on top of any derived normal map |
| rough | roughness varies by +-`rough`, so highlights break up |
| grime | darkens the first 0.9 m above y = 0 (wheels, wall feet, fence bases) |
| fade | grain and bump fade out between `fade[0]` and `fade[1]` metres: nothing shimmers far away |

Kinds (`KINDS` in rich.ts): `ground` (lawn, path, ballast, far fields), `tex` (anything with a map: plaster, planks, tiles), `paint` (flat colour), `faceted` (flat-shaded canopies, rocks: leaf-cluster hue variation), `metal` (gentle: thin spokes and rods shimmer with strong relief). `kindOf()` picks one; set `material.userData.rich = "ground"` to force it (the example does this for lawn, path, fields, ballast) or `userData.noRich = true` to skip (smoke). Materials with an emissive map or a bright emissive (painted faces, lamp glass) are skipped automatically.

Textures drawn in `engine/diorama.ts` were redrawn with a fine layer for the same purpose (lawn, dirt, gravel, planks, tiles, plaster). Mapping rule that bit us: a texture's texel density must be square on the mesh (`dirt.map.repeat` = plane length / plane width), or pebbles stretch into streaks.

## 2. Coloured light: `ColorRig`
```ts
const rig = new ColorRig(root);
rig.add({ pos: [x, 3.6, z], color: "#ffb04a", intensity: 30, range: 11, per: { golden: { k: 1 } }, halo: { size: 3.4, k: 0.85 } });   // lamp: on at golden hour only
rig.add({ kind: "spot", pos: [3.7, 3.65, 0], target: [16, 0.4, 0], color: "#fff0c8", intensity: 70, angle: 0.34, per: { golden: { k: 1 } }, parent: train }); // headlamp, moves with the train
rig.addHalo([x, y, z], "#3a86ff", 0.95, { golden: { k: 1 } }, 0.6);                      // a bulb: glow only, no light behind it (cheap)
rig.swap((m) => m.emissive.getHex() === new THREE.Color("#6fb0e0").getHex(), { golden: { color: "#ffa640", ei: 1.7 } });   // windows lit from inside
rig.apply(shot.light, t);   // every frame, from World.update()
```
`per[light].k` multiplies the base intensity; a preset that is not listed (or `k = 0`) hides the light, so it costs nothing in the shader. `flicker` (0..1) is a pure function of time (deterministic frames). Light intensities are candela with decay 2; the sun is ~5-7: a lamp 3 m from the ground wants ~30, a spill light a few metres from a wall ~15. A point light 0.5 m from a surface burns a hotspot: keep warm washes 2 m or more away.

## 3. Coloured fill: `FILL` in `example/narrator/world.ts`
The sun stays the key. The hemisphere light (sky colour, ground colour) and the rim colour per preset colour the SHADOW side: day = blue sky, grass-green bounce, cyan rim; golden = violet sky, orange bounce, hot-pink rim. Keep `hemi` at ~.25-.3, or the world flattens.

## 4. Cost and flags
About +25 % per frame (the shader noise) plus ~1 ms per visible light per 1000 pixels in software GL; crossfades (two slots) cost more. Budget ~6 visible lights per shot. `#norich` turns everything off (detail, coloured fill, rig) for A/B stills: `HASH="#norich" node render.mjs stills 40,140,230`.
