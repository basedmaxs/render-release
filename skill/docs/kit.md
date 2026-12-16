# The kit (user's own assets on GitHub)

The user keeps a kit in their render repository (`GH_REPO`, default `basedmaxs/render-release`, branch `main`, folder `kit/`). Use it when the story needs a world, a prop or a city building that `engine/diorama.ts` and the four shipped props do not have. It is optional: a story that needs none of it never touches it. Read this page only when the plan (`work/PLAN.md`, props line) names a kit piece.

| piece | what it gives | how it is used |
|---|---|---|
| `kit/diorama-world/` | a scene JSON in, out come `world_N.png` (backgrounds), `props/<type>.png` (cut-outs), `props/<type>.glb` (3D) and a camera-move MP4 | **GLB props** go into the ricksmatch scene (below). The PNG worlds and the MP4 are previews, not shots: the picture of a short is always rendered by this skill, so characters, camera, lighting and captions follow its rules |
| `kit/models/LowPoly_City_01fbx.fbx` | a whole low-poly city: 720 objects, 1.86 M triangles, cm units, one palette texture | never loaded whole; cut out the few objects the story needs with `tools/fbx_split.mjs` |

## Rules that still hold
- **Text.** The kit's `signs` are painted boards, which is world text and is allowed (`docs/rules-look.md`); keep them short. Only floating labels are banned.
- **Look.** The kit's own render is a flat toon look. The shot's look is this skill's (`docs/diorama.md`); a kit GLB is only a shape. It is painted matte and inked like the Forma props (`engine/props.ts`).
- **Characters** are never made in the kit (`diorama-world` says so too).
- Budget: a GLB under 20 000 triangles; for a framing, one or two kit objects, not a street.

## Flow
1. **Plan.** In `work/PLAN.md`, props line: `kit: <name>` per place. Decide first whether the code kit (`engine/diorama.ts`) already has it.
2. **City objects** (needs the FBX once, about 40 MB):
   ```bash
   export GH_TOKEN=...                       # this command only
   bash <skill>/tools/kit.sh city list house # names with size in metres and triangles (filter optional)
   bash <skill>/tools/kit.sh city get web/props house_01 tree014 jeep_f001
   ```
   `kit.sh` fetches only `kit/models/` (partial clone), runs `fbx_split.mjs` (scale 0.01 = metres, centred, standing on y = 0) and writes one GLB per name. Houses come out 15-25 m wide: pass `s` to `putProp` to bring them to toy size.
3. **Palette texture.** The FBX points at `color_512x512.jpg` on the author's disk, which is not in the kit. Without it every object is plain grey (`#cccccc`), which is fine for a first still. If the user has the file, put it at `kit/models/color_512x512.jpg` in the repo or in the project and run with `TEXTURE=<path>` (needs `npm i sharp`); the GLBs then carry the palette. Tell the user plainly which of the two you did.
4. **Worlds and props from the scene tool** (needs Chromium, so it runs on GitHub):
   ```bash
   bash <skill>/tools/kit.sh world scenes/pasar.json        # a scene file of the kit; or a path to your own JSON
   ```
   It dispatches `world.yml` on `main` (scene as inline JSON, so nothing is committed), waits, and pulls `world_<run>.zip` + `world_<run>_sheet.jpg` into `kit_out/`. Look at the sheet; copy the `props/*.glb` you want to `web/props/`.
5. **Wire it** like a Forma prop (`docs/forma.md` step 4): `world.ts` `loadKit = () => loadProps(["house_01", "tree014"])`, `build.ts` `putProp(root, props, "house_01", x, groundY(x, z) - 0.15, z, yaw, scale)`. Keep it out of the middle third where the characters stand.
6. **Check** with a still at phone size next to the kit's own objects; glossy, flat grey or fussy next to them = fix the scale, the colour or the choice of object, not the engine.

## Ready props, licences and credits (v23.3)
The kit's ready props (`kit/props/`, 29 GLB: cars, a motorbike, street props, village props, a fort) come with `props/manifest.json`: for each one `license` (`CC0`, `CC-BY-4.0` or `belum dikonfirmasi` = not confirmed), `credit_required` and, for CC BY, the exact `credit` text.
```bash
bash <skill>/tools/kit.sh props list                      # names + licence
bash <skill>/tools/kit.sh props get web/props street_cone street_bench moto_jawa   # GLBs + manifest.json into web/props
node credits.mjs .                                        # writes credits.txt; FAIL = a CC BY prop without a credit text
```
**Policy:** for VISUAL assets CC0 and CC BY are both allowed; CC BY must be credited. AUDIO is never third-party (`docs/audio.md`). `credits.mjs` finds the props from the GLBs in `web/props/` and the names in `src/*.ts`, merges identical credits (the 13 `street_*` props share one line) and adds the lines of `work/credits_extra.txt` (any other CC BY visual). `tools/preflight.sh` runs it, `finish.sh` / `ci/stitch.sh` append the lines to `qa_report.txt`. The delivery message gives the user those lines for the video description. Only CC BY props need a credit line; every other kit prop is used as it is, with no licence check or warning.

## PBR textures (v23)
`bash <skill>/tools/kit.sh tex <polyhaven_id>...` fetches CC0 sets on GitHub and unzips them into `web/tex/<id>/`; `docs/pbr.md` says how to use them. Models with their own maps keep them (`props.ts`); shrink big ones with `tools/glb_pbr.mjs`. The old rule that a kit GLB is "only a shape" no longer holds for a GLB that carries textures.

## Custom objects in `diorama-world`
A scene may define `objects: {name: [part, ...]}` (box, sphere, cylinder, cone, torus; at, rot, color, repeat). Use it for a simple shape the code kit lacks (a stall, a well, a fence, a lamp). `scenes/pasar.json` has four. Build each standing on y = 0; never a character.

## Setup (once)
`bash <skill>/tools/gh_support.sh setup` also installs `ci/world.yml`. The kit itself was uploaded with the first run; to refresh it, push `kit/` to `main` again (add files only, never touch the user's `render.yml` or the release `v1.0`).
