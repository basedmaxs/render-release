# Detail sets (v22.1, v23): the reference look in code

`engine/detail.ts` (pieces) and `engine/sets.ts` (seven ready places) reproduce the world of the reference shorts: layered canyon cliffs, a deep blue void, steel truss bridges and lattice cranes, a stone throne hall with stained glass and a tufted velvet throne, a jar with eight golden dragon heads and stone frogs, a castle courtyard with thousands of soldiers, a night sea with a galleon, swells, a breaking wave, rain and moon shafts. Everything is drawn or modelled in code; nothing is downloaded. Read this page when a story needs one of these places or one of these pieces.

## Seven ready places (v23)
| set | file | light | what it has |
|---|---|---|---|
| `canyonSet` | sets.ts | day | layered PBR cliffs, void, truss bridge, crane, timber platform |
| `hallSet` | sets.ts | indoor | stone-block throne hall, stained glass, velvet throne, jar of eight dragons |
| `courtSet` | sets.ts | day | cobbled courtyard, army of ~2 700, red runner, gate keep, balcony |
| `stormSea` | sets.ts | night | swells with foam (`foamLayer`), galleon, breaking wave, rain, moon shafts |
| `stationHallSet` | sets2.ts | day | glass barrel vault on steel ribs, blue/white tile floor, brick arcades, clock tower, carved name, banner, pyramid of gold bars, podium |
| `shipDeckSet` | sets2.ts | night | plank deck, teal bulwark, mast and rigging, helm, cannon, barrels, rope, foaming sea all round, rain, lantern |
| `galleySet` | sets2.ts | indoor | panelled cabin, porthole onto the storm, counter, stove with copper pot, STORM OIL tin, swinging lantern |
`SET_CAMS` (sets2.ts) gives a good first camera for the three new ones. Look at all of them: `bash tools/setup.sh ~/shorts/lookdev sets`, then `node render.mjs stills 50,150,250,350,450,550,650,750`.

## Effects (engine/seafx.ts)
`foamLayer(sea)` white streaks and fizz on the crests of a `seaSurface` (one extra draw call); `spray()` droplets thrown up from a point (bow, breaking wave); `crowdBob(group)` makes any instanced crowd
(soldierCrowd) bounce and sway in the vertex shader; `rainSheet()` a soft rain curtain in front of the lens (attach to the camera in your world.ts; the sets leave it off); `rain()` (detail.ts) stays for thin streaks.

## Use a set
```ts
// world.ts (story layer)
import { canyonSet, hallSet, courtSet, stormSea } from "./sets";
import { stationHallSet, shipDeckSet, galleySet } from "./sets2";
const rig = new ColorRig(root);
const hall = hallSet(root, rig, [5000, 0, 0]);       // builds at that world position; every place is its own island
...
update(...) { hall.tick(t, camera.position); }        // waves, rain, ship bob (static sets do nothing)
```
- Keep places **5 000 m apart** and put the camera of a shot at that offset (`story.ts` `OFF`). Two sets 500 m apart show through each other's ground.
- A ground plane under a set must be as wide as the set needs, not 6 000 m: a big plane at y = -0.3 hides a canyon 2 km away.
- Light: canyon and court = `day`, hall = `indoor`, sea = `night`. The sets add their own rig lights (candles, window spots, lanterns) per preset, so `rig.apply(light, t)` every frame.
- Budget measured in Node: the four sets together are 808 meshes and about 750 000 triangles; the court alone is about 420 000 (the army). One set per shot is cheap; do not build all four for a story that needs one.

## The pieces
| piece | what | note |
|---|---|---|
| `strataTex`, `canyonWall`, `abyss` | wavy coloured rock layers (violet, magenta, orange, pink), a cliff face with ledges, deep blue floor | UV = world metres, so layers stay level; stack a few translucent blue sheets for the glow of depth |
| `trussBridge`, `crane`, `bar` | steel truss bridge with X bracing, arch, deck, rails; yellow lattice crane; a bar between two points | one merged mesh per material (`Batch`) |
| `glassTex`, `gothicWindow`, `roseWindow` | stained glass (diamond panes, rose) in a stone frame, emissive | no words in the glass |
| `quiltTex`, `rugTex`, `pitTex` | tufted red velvet with gold buttons, runner rug, pitted grey stone | all canvas textures with a derived normal map |
| `dragonHead`, `stoneJar`, `jarOfDragons`, `frog` | gold scaled dragon head (horns, spines, teeth, bronze ball), bell jar, jar + 8 heads + 8 frogs | heads face +x; the jar is 3.3 m at scale 1 |
| `soldierCrowd` | thousands of soldiers as two instanced meshes (coloured bodies with spear, cream heads with helmets) | about 160 triangles per soldier; 1 600 per block is plenty |
| `galleon`, `seaSurface`, `wavePiece`, `rain`, `lightShaft` | three-master with lit windows and lanterns, animated swells with foam crests, a curling wave, rain streaks, additive light cones | `seaSurface.tick(t)` recolours and displaces the grid every frame |

## World text of the reference, and the helpers (`engine/labels.ts`)
The reference shorts carry painted words in the world, never floating: a carved hall name ("UNION", dull gold slab letters on a dark band), a hall banner (two lines of heavy slab, navy over red, cream cloth), a newspaper (serif masthead, slab headline, a small train engraving, grey columns), a hand sign ("ALL ABOARD!"), a money bag ("$" and "U.S. GOLD"), an oil tin ("STORM OIL"). Helpers: `carvedWord`, `hangBanner`, `newspaper`, `handSign`, `moneyBag`, `tinCan`; fonts Alfa Slab One and Playfair Display (embedded, OFL) are registered by `loadComicFont()` which `main.js` awaits. The same string in every shot that shows it.

## How close it gets (measured against the reference contact sheets, shot by shot)
Close: the layered canyon with a bridge and crane, the gold scaled dragon heads, stained glass, the velvet throne and runner, the night ship with lit lanterns, the army block and gate. Still missing in v23: a hand-lit look on every surface (global illumination: the reference was path-traced), parallax relief, characters sitting in the sets, a canyon floor with water, and set-dressing in the new sets (more crates, plants, people). Older note: soft painted shading on every surface (the reference looks hand-lit), the bright foam-streaked sea (ours is darker and smoother), thin rope and rigging detail, characters sitting in the set (these sets are worlds only), and dozens of small set-dressing props (barrels, crates, plants). Treat a set as a strong base: add story props, light and camera on top, and check a still next to the reference before you ship.

## Iteration tips (learned while building the look test)
- Render stills on GitHub (`tools/gh_support.sh`, task `stills`); each round is about 4 minutes. Change camera, scale and light first, geometry last.
- A new object that does not show up is almost always inside another one (a wave that swallowed the ship) or under a plane. Print positions before guessing.
- Smoke-test a set in Node before pushing: bundle `engine/sets.ts` with esbuild against `vendor/three.module.js`, stub `document.createElement("canvas")` with a Proxy, call the builders and `tick`, count meshes and triangles.
