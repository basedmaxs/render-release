# Setup, timing, stills, render, finish

The render method is fixed and **not changed**: `tools/render.mjs` (Playwright -> `renderFrame(f)` -> `toDataURL('image/jpeg')` -> `frames/f0000.jpg`) and `tools/finish.sh` (mux `mix_final.wav`, H.264 CRF 17 + AAC, QA). Do not edit them.

## Setup
Locate the skill folder (`find / -name SKILL.md -path "*ricksmatch*" 2>/dev/null`; read-only). Then:
```bash
bash <skill>/tools/setup.sh ~/shorts/<slug>
```
It creates `src/` (TS: look layer + the story layer of the chosen example (default `narrator`, the narrator-camera scaffold; `sets` = look development, no people)), `web/` (browser modules, `index.html`, `main.js`, vendored three r187 + postprocessing), copies `render.mjs finish.sh timing.py sheet.py build.mjs`, the sound scripts into `audio/`, links Playwright, and runs `node build.mjs .`.
- Needs Node 22.13+ (`module.stripTypeScriptTypes`), Python 3 + numpy + scipy + Pillow, ffmpeg, Playwright + Chromium (`npm i -g playwright && npx playwright install chromium` if missing). Use the pre-installed Chromium.
- Fully offline. If a registry is blocked, say so and ask for the file; never disable TLS or route around the proxy.
- **After every edit of a `.ts` file run `node build.mjs .`** (strips types, drops type-only imports, adds `.js` to relative imports, writes `web/*.js`). `main.js` is plain JS; edit it in `web/`.
- Props: none are loaded from a file. Trees, bushes, rocks and flowers come from `natureKit()` (`src/diorama.ts`); the narrator scaffold builds its meadow, path, bench and lamps in code (`src/build.ts`). Nothing 404s.

## Timing
`python3 timing.py voice.mp3 script.txt --out work [--lang id|en|auto]` -> `work/words.json`, `work/phrases.json`, `work/match.md`. Languages: **Indonesian (`id`) and English (`en`)**; `auto` (default) reads the language from the script. With whisper/faster-whisper it uses word timestamps (English: `base.en`; Indonesian and others: the multilingual `small` model, or `--model medium` for a noisier recording); the script is given to Whisper as a prompt and the heard words are snapped to the script's own spelling and punctuation (a warning prints if less than half match: wrong `--lang` or wrong script). Without whisper it aligns script phrases to silence-detected speech, counting syllables with the rules of the chosen language (Indonesian: every vowel is a syllable, only word-final ai/au/oi count as one). **Failures are loud:** a silent or unreadable file, a script that cannot fit the number of speech segments (e.g. 20 sentences for 3 segments) and a missing audio file stop with `ERROR: ...` and exit code 3, writing nothing; a poor fit (cost above 2 per phrase) prints `WARNING: poor fit`. Tune the pause detection with `--db` (silence threshold, default -35) and `--gap` (shortest pause that splits speech, default 0.12 s). `shots.py` refuses an empty `words.json`. Digits are timed as spoken numbers, but **write numbers as words in the script** for exact timing ("seratus sembilan puluh sembilan", not "199"); the captions still show the digits.
`python3 shots.py [--work work] [--min 2.0 --max 8.0 --target 5.0 --cut-cost 1.3 --key-min 1.4 --key-dur 28 --lead 2 --tail 0.8]` -> `work/shots.md` (few cuts that follow the narration, plus camera reframes inside each shot) and `work/shots.json` (frames for `SHOTS` / `TOTAL`); rules in `docs/staging.md` section 5. **`python3 narrate.py [--work work] [--fps 30]`** (v26, the narrator camera) -> `work/narrator.json` (the sentences, read by `node motion.mjs .`) and `work/NARRATION.md` (one camera job per sentence, the key word, the frame the lens lands on, a `say(...)` line to paste); `docs/narrator.md`.

`work/match.md` is the word -> picture map: one block per phrase with its frames, and for each word that usually needs a picture (number, distance, time, bar, comparison, direction, place, role) the frame where the reaction must start (3 frames before the word). Read it before writing the shot plan; it is a hint list, the plan decides. Claude cannot hear audio: with neither ASR nor a script, ask for the script. Check `phrases.json` (pauses at sentence ends). **Total frames = round(duration x 30)**; set `TOTAL` in `story.ts` to it. Everything is timed to the words.

## Stills (look check)
```bash
node build.mjs . && node render.mjs stills 100,400,900         # frames or "a-b" ranges, optional step
python3 sheet.py stills stills/sheet.jpg 8                     # contact sheet, 8 per row
HASH="#overlap" node render.mjs stills 100,400,900 2>&1 | grep OVERLAP   # figures standing inside props (docs/staging.md): fix every line
```
CPU WebGL (swiftshader): diorama / real look ~20-45 s per frame on one CPU (measured Dec 2026: every example ~15-25 s per frame) (first frame longer; crossfade frames ~60 s), toon look ~10-18 s. Debug/A-B stills with the URL hash: `HASH="#noao,nobloom" node render.mjs ...` (real flags: `noao nobloom noenv nograde nodof novol nomodes noink norich flatcards toyfx toy nophys toon`; toon flags: `noink nobloom nograde`). Send the contact sheet to the user before the long render.

## Full render + finish
- Render in **split ranges**, never as one process over the whole story: either several `node render.mjs frames "a-b"` processes in parallel (for example `"0-999"` and `"1000-<TOTAL-1>"`, one range per available core; run them in the background and watch progress; `RESUME=1` continues after an interruption; keep Python quiet meanwhile), or GitHub Actions jobs (`docs/ci.md`).
- Audio (`docs/audio.md`: `python3 audio/mix.py`) once picture timing is locked; it writes `mix_final.wav`.
- `bash finish.sh "Title"` -> `out/Title.mp4` + `out/qa_sheet.jpg`. Look at the sheet; frozen spans >= 0.4 s or black frames need a fix (every hold needs a creeping push-in). Deliver with SendUserFile and a few lines on what each shot shows. No .srt/.vtt unless the user asks.

## Captions (burned in, after the render, before finish.sh)
Style comes from the user's reference frames (540x960, x2 = 1080x1920). Measured: Arial-Black-like bold sans, white fill, black outline, soft drop shadow, centred, **baseline at y = 1374 px (71.6 % of the height)**, ascender height 52 px (font about 72 px). Ours keeps the **same baseline** and is **0.85 x** the reference size (ascender 45 px, font about 61 px, outline 5 px, shadow 3 px).
```bash
python3 captions.py work/words.json frames --out frames_cap           # --scale 0.85 (default), --frames a-b for a test range
mv frames frames_clean && mv frames_cap frames                               # finish.sh reads frames/ and is not edited
```
- Words come from `work/words.json` (`timing.py`). Grouping: a word of 4+ letters or any word with punctuation closes a caption; shorter words wait for the next one (max 3), e.g. "he avoided", "in slow", "everything", "hundred,", "prizes.". Hard swap, no animation; a caption stays until the next one starts (gaps > 0.25 s clear it).
- Font: `fonts/ArchivoBlack-Regular.ttf` (kit: `tools/fonts/`) (SIL OFL, licence beside it). Width is clamped to 88 % of the frame.
- Different size or height: change `SCALE` / `BASELINE_Y` at the top of `captions.py` (values are for 1080x1920 and scale with height / 1920).
- Shot plan: keep faces and visual-mode effects out of the caption band (62-74 % of the frame height) while a character speaks. Check with a still: `node render.mjs stills 100` then `python3 captions.py work/words.json stills --out stills_cap --frames 100-100`.
- Captions are the last picture step: re-render captions after any re-timed frame, from the clean frames in `frames_clean/`.

## Resolution
The kit renders 1080x1920 (hard-coded in `web/main.js` `W,H`, `web/index.html` canvas, `render.mjs` viewport). A 1440x2560 render is possible but changes the render method: set `W,H` in `main.js`, the canvas size in `index.html` and the viewport in `render.mjs`. Ink, lens and bloom already scale with height / 1920; expect ~1.8x the render time. Upscaling the finished MP4 with ffmpeg is the cheap alternative (no new detail).

## Architecture
- `web/index.html`: canvas#c + import map + an error hook that sets `window.err` (so `render.mjs` stops instead of waiting).
- `web/main.js`: per slot (base + crossfade layer): WebGLRenderer on an off-screen canvas, `World`, composer (real) = RenderPass -> N8AO -> [bloom + exposure + Neutral + finish], MSAA 4; (toon, `#toon`) = RenderPass -> InkPass -> [bloom + NEUTRAL tone map + grade]. `renderFrame(f)` poses the world for the shot, draws the 1-2 layers onto `#c` with their alpha, adds the white flash.
- Visual modes: `story.js` may export `MODES`; `modes.js` (`ModeRig`, `modesNeed`, `timelapseAt`) adds object FX and a screen pass after the tail pass; nothing is drawn over the output canvas, no HUD (`docs/visual-modes.md`).
- Story layer contract: `story.js` exports `TOTAL, FLASH_AT, SHOTS (id, light), layersAt(f)` (and optionally `MODES`); `world.js` exports `World` (`.root`, `.update(id, f, camera, scene) -> look target Vector3`, plus `.lastSun` and `.light` for the real look) and `loadKit()`; `grade.js` exports `GRADES, GRADE_STRENGTH, gradeFor`. Everything is a pure function of the frame number.

## Background fullness check (after the stills, before the full render)
`python3 fillcheck.py stills` (project root, like `sheet.py`; needs numpy + Pillow) prints, for every still, the share of the frame that is flat and the biggest flat blob below the sky band, with `ok` (<= 27 %), `check` (27-37 %) or `EMPTY` (> 37 %), and writes `stills_fill/` with flat areas tinted red plus `fill_report.txt`. The limits come from the 38 reference frames (biggest blob p90 27 %, max 36 %), so `EMPTY` means emptier than every reference frame. It is a sanity check: open the red overlay and judge the flagged area; a plain wall or calm sea behind an object is fine. Fix with set dressing in `build.ts` / `story.ts` (rules in `docs/look.md`, \"Backgrounds are never empty\"), re-render those stills, run again. A synthetic scene with a flat field and one tree scores 74 % (`EMPTY`), the references 6-36 %.
