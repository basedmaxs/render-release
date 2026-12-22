#!/usr/bin/env bash
# Run in the project folder BEFORE pushing to GitHub. Fails on everything that would silently ruin the video.   bash preflight.sh
bad=0; no() { echo "FAIL: $*"; bad=1; }; ok() { echo "ok:   $*"; }
[ -f src/story.ts ] && ok "src/story.ts" || no "src/story.ts missing"
grep -q 'EXAMPLE_CAST *= *true' src/outfits.ts 2>/dev/null && no "src/outfits.ts is still the kit example cast (EXAMPLE_CAST = true)" || ok "cast is the story's own"
TOTAL=$(grep -oE 'export const TOTAL *= *[0-9]+' src/story.ts 2>/dev/null | grep -oE '[0-9]+$'); [ -n "$TOTAL" ] && ok "TOTAL = $TOTAL frames ($(python3 -c "print(round($TOTAL/30,1))") s)" || no "TOTAL not found in src/story.ts"
PL=$(grep -oE 'place: *"[^"]+"' src/story.ts 2>/dev/null | sort -u | wc -l); NEED=$(python3 -c "import math;print(math.ceil(${TOTAL:-0}/30/float(\"${PLACES_SECONDS:-10}\")-1e-9))")
[ "$PL" -ge "$NEED" ] && [ "$NEED" -gt 0 ] && ok "locations: $PL named places, need $NEED (1 per 10 s: 60 s = 6)" || no "locations: $PL named place(s) in src/story.ts, need at least $NEED (1 per 10 s of film: 60 s = 6; write place: \"<name>\" on every shot, docs/locations.md)"
if grep -qE 'export +const +NARRATION\b' src/story.ts 2>/dev/null; then   # the narrator camera (engine/narrator.ts): every sentence has a beat, every beat a job and a reason (docs/narrator.md)
  [ -s work/narrator.json ] && ok "narrator plan: work/narrator.json" || no "work/narrator.json missing: python3 narrate.py after timing.py (the NARRATE check needs the sentences of the voice)"
  if [ -f motion.mjs ] && [ -f build.mjs ]; then
    if node build.mjs . > /tmp/nar_build.txt 2>&1 && node motion.mjs . > /tmp/nar_out.txt 2>&1; then ok "narrator camera: $(grep -E '^NARRATOR' /tmp/nar_out.txt | head -1 | cut -c1-140)"
    else MSG="$(grep -hE '^(NARRATE|JOB|WHY|JOBRUN|PAYOFF|REVEALHOLD|FACETALK|ACTFRAME|ACTS|JUMP|AXIS|OPEN|PLACES|STILL|BEATS)' /tmp/nar_out.txt 2>/dev/null | head -3 | cut -c1-240 | tr '\n' ' ')"; [ -z "$MSG" ] && MSG="$(tail -n 2 /tmp/nar_build.txt /tmp/nar_out.txt 2>/dev/null | grep -v '^==>' | cut -c1-200 | tr '\n' ' ')"; no "build or motion.mjs failed: $MSG(node build.mjs . && node motion.mjs . for the list, docs/narrator.md)"; fi
  else no "motion.mjs or build.mjs missing: run tools/setup.sh again"; fi
else no "src/story.ts exports no NARRATION: describe the camera by jobs, one beat per sentence (docs/narrator.md)"; fi
if [ -f credits.mjs ]; then node credits.mjs . > /tmp/credits_out.txt 2>&1 && ok "$(grep '^CREDITS' /tmp/credits_out.txt)" || no "credits: $(grep -E '^(FAIL|CREDITS)' /tmp/credits_out.txt | head -3 | tr '\n' ' ')"; else no "credits.mjs missing: run tools/setup.sh again or copy tools/credits.mjs (CC BY props must be credited, docs/kit.md)"; fi
for f in build.mjs render.mjs ci/plan.mjs ci/encode_chunk.sh ci/stitch.sh; do [ -f "$f" ] || no "missing $f"; done
[ -f captions.py ] && [ -f fonts/ArchivoBlack-Regular.ttf ] && [ -s work/words.json ] && ok "captions: captions.py + font + work/words.json" || no "captions would be MISSING (captions.py, fonts/ArchivoBlack-Regular.ttf or work/words.json): the render only warns, it does not stop"
if [ -f mix_final.wav ]; then D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 mix_final.wav); MIXBAD=0; python3 - <<PY || { MIXBAD=1; no "mix_final.wav is $D s but the picture is $TOTAL frames (it was built for another story: python3 audio/mix.py again, docs/audio.md)"; }
import sys; d=float("$D"); t=float("${TOTAL:-0}")/30; sys.exit(0 if abs(d-t)<=1.0 else 1)
PY
  [ "${MIXBAD:-0}" = 0 ] && ok "mix_final.wav ${D}s matches the picture (within 1 s)"; else no "mix_final.wav missing: run python3 audio/mix.py (needs the voice, work/words.json, audio/cues.json and audio/score.json; every sound is built from code, nothing is downloaded: docs/audio.md)"; fi
[ -s audio/cues.json ] && ok "audio/cues.json (the story's sound cues)" || no "audio/cues.json missing: the SFX of this story (python3 audio/cuegen.py scaffolds it, docs/audio.md)"
[ -f mix_final.wav ] && [ -s audio/cues.json ] && { for a in audio/cues.json audio/score.json audio/story_sfx.py; do [ -f "$a" ] && [ "$a" -nt mix_final.wav ] && no "$a is newer than mix_final.wav: run python3 audio/mix.py again"; done; true; }
[ -d audio/library ] && no "audio/library is the old Freesound SFX library: delete it, the kit now synthesizes every sound (nothing to credit, nothing to download)"
[ $bad = 0 ] && echo "PREFLIGHT PASSED" || { echo "PREFLIGHT FAILED"; exit 1; }
