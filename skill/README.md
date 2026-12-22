# ricksmatch

Vertical animated story shorts (1080x1920, 30 fps): flat cartoon people (toon figures over a 3D skeleton) in a realistic PBR 3D world drawn by code, a camera that acts as an active narrator: one beat per sentence of the voice, each with a job and a reason, and original synthesized music and sound effects. Everything is built by code: no downloads at render time, nothing to credit for sound.

The workflow and rules are in `SKILL.md`; one page per stage is in `docs/`.

## Quick start
```bash
bash tools/setup.sh ~/shorts/my-short     # offline: three r187, postprocessing 6.39 and N8AO are vendored
cd ~/shorts/my-short
ALLOW_EXAMPLE_CAST=1 node render.mjs stills 30,200   # stills of the bundled scaffold
python3 sheet.py stills stills/sheet.jpg 8
```
`render.mjs` and `build.mjs` refuse to run on the example cast (`EXAMPLE_CAST = true` in `src/outfits.ts`); `ALLOW_EXAMPLE_CAST=1` is for this demo only. For a real story write your own `src/outfits.ts` and set `EXAMPLE_CAST = false`. Other scaffold: `bash tools/setup.sh <dir> sets` (look development, no people).
Edit `src/*.ts`, run `node build.mjs .`, then render. Needs Node 22.13+, Python 3 (numpy, scipy, Pillow; opencv-python for the QA checkers), ffmpeg, Playwright Chromium.

## Layout
```
SKILL.md  README.md
docs/      one page per stage
engine/    look layer + cast (.ts), main.js, index.html  -> project src/ and web/
example/   narrator (default), sets, patterns
tools/     setup, render, finish, lint, QA checkers, GitHub helpers, Forma
audio/     synthesized music + SFX
ci/        GitHub Actions workflows and chunk scripts
props/     four Forma GLB props      vendor/  three.js, postprocessing, N8AO
```
Code is MIT and Zlib (postprocessing); see `vendor/LICENSES.md`.
