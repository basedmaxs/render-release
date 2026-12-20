Vendored third-party files:
- three.module.js, three.core.js, jsm/utils/BufferGeometryUtils.js: three.js r187 (MIT), https://github.com/mrdoob/three.js, (c) three.js authors
- postprocessing.js: postprocessing 6.39.6 (Zlib), https://github.com/pmndrs/postprocessing, (c) Raoul van Rüschen; see LICENSE-postprocessing.md
- engine/*.ts (look layer) and the example/*/*.ts scaffolds (derived from that repo's bridge example, which is no longer in this kit): from https://github.com/mromidev/claude-animated-shorts (MIT), ported to plain three.js (no Remotion / React)
- tools/render.mjs, tools/finish.sh (unchanged), tools/timing.py, tools/sheet.py: from stickman-world-short V2.2
- audio/*.py: original synthesized-audio code (MIT). It reads, fetches and embeds no third-party audio; its output carries no licence conditions.

## real look additions
- jsm/objects/SkyPreetham.js (the r174 Sky.js kept on purpose: r18x Sky.js is a different shader, see CHANGES.md), jsm/postprocessing/Pass.js: three.js r187 (MIT).
- N8AO.js: n8ao 2.1.0 (Nathan Gordon / N8programs), https://github.com/N8python/n8ao. Its package.json says ISC while the LICENSE file in the package holds CC0 text; both are permissive, but check the repository before a commercial release.

No third-party asset licences: the kit ships no HDRI or photo PBR; its four prop models (props/*.glb) are generated from the .forma sources in this kit. The fonts Poppins ExtraBold and Bangers are embedded in engine/comicfont.ts (SIL OFL 1.1; licences in tools/fonts/).

## v18.3 props (Forma)
- jsm/loaders/GLTFLoader.js, jsm/utils/SkeletonUtils.js: three.js r187 (MIT), copied from the `three@0.187.0` npm package.
- props/*.glb are made by `tools/forma/build.mjs` from `tools/forma/props/*.forma` with Forma (https://github.com/wrong-nebula/forma, GPL-3.0, used as a tool on the user's own machine; the models are the user's own work). Re-make them any time; nothing downloads at render time.
