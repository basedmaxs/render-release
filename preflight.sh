#!/usr/bin/env bash
# Run in the project folder BEFORE pushing to GitHub. Fails on everything that would silently ruin the video.   bash preflight.sh
bad=0; no() { echo "FAIL: $*"; bad=1; }; ok() { echo "ok:   $*"; }
[ -f src/story.ts ] && ok "src/story.ts" || no "src/story.ts missing"
grep -q 'EXAMPLE_CAST *= *true' src/cast.ts 2>/dev/null && no "src/cast.ts is still the kit example cast (EXAMPLE_CAST = true)" || ok "cast is the story's own"
TOTAL=$(grep -oE 'export const TOTAL *= *[0-9]+' src/story.ts 2>/dev/null | grep -oE '[0-9]+$'); [ -n "$TOTAL" ] && ok "TOTAL = $TOTAL frames ($(python3 -c "print(round($TOTAL/30,1))") s)" || no "TOTAL not found in src/story.ts"
for f in build.mjs render.mjs ci/plan.mjs ci/encode_chunk.sh ci/stitch.sh; do [ -f "$f" ] || no "missing $f"; done
[ -f captions.py ] && [ -f fonts/ArchivoBlack-Regular.ttf ] && [ -s work/words.json ] && ok "captions: captions.py + font + work/words.json" || no "captions would be MISSING (captions.py, fonts/ArchivoBlack-Regular.ttf or work/words.json): the render only warns, it does not stop"
if [ -f mix_final.wav ]; then D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 mix_final.wav); MIXBAD=0; python3 - <<PY || { MIXBAD=1; no "mix_final.wav is $D s but the picture is $TOTAL frames (audio/timeline.py and music.py must be rewritten for this story, docs/audio.md)"; }
import sys; d=float("$D"); t=float("${TOTAL:-0}")/30; sys.exit(0 if abs(d-t)<=1.0 else 1)
PY
  [ "${MIXBAD:-0}" = 0 ] && ok "mix_final.wav ${D}s matches the picture (within 1 s)"; else no "mix_final.wav missing (python3 audio/mix.py)"; fi
[ -d audio/library ] && ls audio/library/*/ >/dev/null 2>&1 && { [ -s audio/SFX_CREDITS.txt ] && ok "SFX_CREDITS.txt present (publish it with the video)" || no "SFX library used but audio/SFX_CREDITS.txt missing (CC BY needs credits)"; }
BIG=$(find . \( -path ./node_modules -o -path ./.git -o -path ./frames -o -path ./frames_cap -o -path ./stills -o -path ./out -o -path ./chunks -o -path ./audio/_cache \) -prune -o -type f -size +90M ! -name 'stem_*.wav' ! -name 'mix.wav' ! -name 'voice48.wav' -print)
[ -z "$BIG" ] && ok "no file over 90 MB (GitHub rejects single files over 100 MB; stems, caches and frames are in .gitignore)" || no "file(s) over 90 MB, GitHub rejects them: $BIG"
[ $bad = 0 ] && echo "PREFLIGHT PASSED" || { echo "PREFLIGHT FAILED"; exit 1; }
