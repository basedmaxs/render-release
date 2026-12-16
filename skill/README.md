# ricksmatch (diorama kit)

Vertical animated story shorts: flat cartoon people (the foziscribe cast: toon figures over a 3D skeleton, 53 wardrobe names by era) in a toy-like DIORAMA 3D world (matte painted nature, shiny reflective metal, physics-based effects such as sparks from a braking wheel, procedural sky light, stripe-mown hills, chunky props). The old painted toon look is still there as `#toon`. The kit ships no external assets: everything is drawn or modelled in code.

- **Rich layer (v18.4, `engine/rich.ts`, `docs/rich.md`):** world-space surface detail on every material + coloured lights (lamps, windows, bulbs, firebox, headlamp) switched per light preset; `#norich` turns it off.
- **Visual:** default DIORAMA look (`engine/real.ts` + `engine/diorama.ts`, `docs/diorama.md`: MeshStandardMaterial, procedural gradient environment light, Preetham sky + clouds + fog, soft N8AO, Neutral tone map, strong finish grade). Legacy `toon` look = the older flat ink look (ink, NEUTRAL tone map, grade), hash `#toon`. Plain three.js, no Remotion/React.
- **Render method:** stickman v2, unchanged. `tools/render.mjs` is a byte-identical copy; `tools/finish.sh` differs only by the credits step and the BT.709 colour tags.
- **Blockout worlds (v18.5):** `engine/blockout.ts` builds a world in code (part functions, labels, world-space UVs, no unseen faces); no ready-made worlds; method in `docs/blockout.md`.
- **Visual modes (optional):** `engine/modes.ts` adds seven per-shot explainer looks (CUTAWAY, MICRO_FLOW, HIGHLIGHT, PERCEPTION_FX, SCALE, TIMELAPSE, XRAY hologram; no floating tags and no HUD: words come from the captions) and the MOTION_BLUR camera effect declared as `MODES` in `story.ts`; `docs/visual-modes.md` (copy-paste `MODES` snippets; the old `penjelasan` sampler was removed in v22.x).
- **Cinematic camera (v24.2, `docs/camera.md`):** rack focus (`Beat.focus`, arrives when the lens lands), place-change presets (`engine/transitions.ts`: match cut, push-through, follow beside the dissolve, checked by `motion.mjs`), a very small hand-held float on every shot but payoff and reaction (`engine/handheld.ts`, at most 0.3 % of the frame width, periods over 1.5 s).
- **Camera lint (v24.1, `docs/camera.md`):** `engine/camlint.ts` + `node motion.mjs .`: new places open wide with a mover toward the lens, no jump cuts, no axis jumps, push-in and rhythm limits, size mix and speed against the reference; `tools/camera_compare.py` measures our render with `camera_measure.py` and compares it with the 20 reference shorts.
- **Cast (v24, `docs/characters.md`):** `engine/character.ts` (`CharSpec`, `castAt`) + `person.ts` / `skeleton.ts` / `acting.ts` / `face.ts` / `faces.ts` / `poses.ts` / `wardrobe.ts` / `toon.ts`, from the foziscribe character files, in plain three.js (no Remotion / React): 53 people by era, 33 hats, 20 faces, 22 poses, real 3D props in the hands, walks with glued feet, acting that follows the face and the words. Replaces the v15-v23 bean-head cast, `makeCast`, `Outfit`, the `Track` choreography and the Roman kit.
- **Audio (v21):** everything is synthesized by code, no recordings and no third-party audio (nothing to credit, free for commercial use): `music.py` is a mood-driven score read from `audio/score.json` (16 moods, sections follow the story's feeling), `sfxlib.py` has ~80 sound recipes and `story_sfx.py` holds the story's own, `cues.json` places them at the frame of the action; SFX and music chunks render in parallel and are cached; mix at SFX -6 dB / master -14 LUFS, -2 dBTP; `docs/audio.md`.

- **Detail sets (v22.1, `docs/detail.md`):** `engine/detail.ts` + `engine/sets.ts` build the reference look in code (layered canyon, truss bridge, throne hall with stained glass, jar of dragons, army courtyard, night sea with a galleon), and `engine/labels.ts` brings back world text (banner, carved name, newspaper, hand sign, money bag, oil tin; fonts embedded). Floating labels stay banned.
- **Kit (v22.1, `docs/kit.md`):** the user's own assets live in `kit/` on GitHub (scene tool `diorama-world`, a 720-object low-poly city FBX). `tools/fbx_split.mjs` cuts city objects into small GLBs (metres, standing on y = 0), `tools/kit.sh` fetches them and runs the scene tool on GitHub (`ci/world.yml`); GLB props keep a colour map (`engine/props.ts`).

## Quick start
```bash
bash tools/setup.sh ~/shorts/my-short     # offline: three r187 + postprocessing 6.39 are vendored
cd ~/shorts/my-short
node render.mjs stills 100,400,900        # stills of the bundled kereta example (real look ≈15-25 s/frame on 1 CPU, toon ≈10-18 s)
python3 sheet.py stills stills/sheet.jpg 8
```
Edit `src/*.ts`, then `node build.mjs .` (strips types, writes `web/*.js`), then render. Needs Node 22.13+, Python 3 (numpy, scipy, Pillow; opencv-python only for the QA checkers camera_measure.py and motion_check.py), ffmpeg, Playwright Chromium.

## Layout
```
SKILL.md  README.md
docs/        outline, staging, characters, camera, render, story-layer, visual-modes, interiors, diorama, look, audio, ci
engine/      look layer (.ts, rich.ts = detail + coloured light), modes.ts (visual modes), character.ts + person.ts + wardrobe.ts (the cast), slug.ts, main.js + index.html   -> project src/ and web/
ci/          GitHub Actions workflow + chunk plan / encode / stitch scripts (parallel render, docs/ci.md)
example/      kereta = the one technical scaffold setup.sh copies (replace it per story); patterns/choreo.ts = choreography template
vendor/      three r187 (+ SkyPreetham), postprocessing 6.39 (Zlib), N8AO 2.1, BufferGeometryUtils
references/  measured reports + 38 reference frames (optional)
```

## Notes
- Trees, bushes, flowers, rocks and mushrooms are built in code (`engine/diorama.ts` `natureKit()`); the stalls, lamps and the locomotive of the examples are built in their `build.ts`. Nothing is loaded from a file.
- Code is MIT (animated-shorts, mromidev) and Zlib (postprocessing); see `vendor/LICENSES.md`.
