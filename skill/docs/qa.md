# Checks before delivery

Run in the project folder. Report every result honestly, including skipped checks.

| question | command | pass |
|---|---|---|
| story-layer lint | `node motion.mjs .` | no FAIL |
| smooth motion | `python3 motion_check.py frames --plot` | PASS, or each flag looked at |
| frozen frames | `ffmpeg -i out.mp4 -vf freezedetect=n=0.001:d=0.2 -f null -` | none |
| flicker | `python3 shimmer.py <folder of consecutive frames>` | advisory (below) |
| camera feel | `mkdir -p data && python3 camera_measure.py out.mp4 data/x.json && python3 gate.py data/x.json` (needs opencv-python; see the 12 / 15 fps note below) | inside the ranges it prints |
| edit and sound | `python3 measure_shorts.py work <folder with the mp4> qa` (reads `work/words.json`) | framings 20-30/min (2.1 s framings = 28.6/min), median 1.8-2.5 s, longest 6 s, LUFS -15..-14, true peak <= -1, brightness 130-170, saturation 95-130 |

- `shimmer.py` limits were set on another renderer. Busy textures and moving content can fail it; compare a locked, quiet stretch and judge by eye.
- `camera_measure.py` samples at 12 fps. From a 30 fps video that spacing is uneven and the MEDIAN speed and zoom read 0.8x of the true value (tested on synthetic motion). `--fps 15` measures a 30 fps video correctly. The gate ranges came from the 12 fps default, and the reference videos' frame rate is not recorded: run both and report both when the result is near a limit.
- `motion_check.py` thresholds were converted from 24 fps. Every dissolve or cut can raise a flag: check those by eye.
- A word count or framing rate from the English study is a reference, not a gate, for Indonesian.


## Narrator camera checks (v26)
`node build.mjs . && node motion.mjs . && node selftest.mjs .` must be clean: no `NARRATE`, `JOB`, `WHY`, `JOBRUN`, `PAYOFF`, `REVEALHOLD`, and for acting no `FACETALK`, `ACTFRAME`, `ACTS` (`docs/narrator.md` section 5). Then stills at the frame where each beat lands (the *lens lands* column of `work/NARRATION.md`): at phone size the viewer must see what the job says, on the first frame of every talk window (the front of the face) and at the peak of every action.
**Types:** `build.mjs` only strips types. To check them run `bash <skill>/tools/typecheck.sh <project_dir>` (needs npm; downloads the type packages once).

## Visual QA (look for bugs in the pictures)
Render stills at the start, middle and end of every shot, plus consecutive frames around every transition. Open each one at full 1080x1920, not only the contact sheet. `fillcheck.py` passing does not mean the picture is free of bugs.
- **Characters:** detached hands or feet, feet floating or sunk, hidden faces, clothes clipping the body.
- **Props:** floating, not held by the hand, intersecting.
- **World:** gaps or hard geometry edges, cut-off objects, stretched textures, visible transparent planes, wrong shadows, two objects that merge into one unreadable lump.
- **Camera:** subject cropped or blocked, lens inside an object, a place that is hard to recognise.
- **Text:** captions outside the safe band, covered, or misspelt.
- **Motion:** flicker, position jumps, frozen picture.

Report each finding with: example or project, frame number, position in the picture, severity and a crop as evidence. Say what was not checked.

**Independent QA:** run it in a new chat (or a subagent) that did not write the change; it tests and reports, it does not edit.
