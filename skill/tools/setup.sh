#!/usr/bin/env bash
# New project:  bash tools/setup.sh <project_dir>      Fully offline (three r187 + postprocessing 6.39 are in vendor/).
# Needs: node >= 22.13 (module.stripTypeScriptTypes), python3 + numpy + scipy + Pillow, ffmpeg, Playwright Chromium.
set -e
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit((a===22&&b>=13)||(a===23&&b>=2)||a>=24?0:1)' || { echo "ERROR: Node >= 22.13 is needed (module.stripTypeScriptTypes); this is $(node -v)" >&2; exit 1; }
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"
EX="${2:-semitake}"   # second argument: semitake (DEFAULT, v25) = the SEMI ONE TAKE film scaffold: three places in one continuous take, characters that act (sweep, climb, drive, shoot), a camera that follows them and goes to the front of whoever talks, a sky that changes while the lens looks up. starter = the classic multi-shot skeleton (cuts and dissolves); onetake = six places, no cast; sets = look-development scaffold (every ready set, no story, no cast)
mkdir -p "$P/src" "$P/web/lib/jsm" "$P/work" "$P/stills" "$P/out" "$P/frames" "$P/music"
cp "$KIT"/engine/*.ts "$P/src/"                      # look layer + the cast: real diorama lights shade ink grade paint cardshade modes; character.ts person.ts skeleton.ts acting.ts toon.ts faces.ts wardrobe.ts
SLUG="$(basename "$P" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')"   # escape \ and " so the folder name stays a valid JS string
printf '// video name -> wardrobe seed (see engine/slug.ts in the kit): every video gets its own cast\nexport const STORY_SLUG = "%s";\n' "$SLUG" > "$P/src/slug.ts"
cp "$KIT"/example/$EX/*.ts "$P/src/"              # story layer, starting point: story choreo outfits cast build world -> rewrite per story.
cp "$KIT"/engine/index.html "$KIT"/engine/main.js "$P/web/"
cp "$KIT"/vendor/three.module.js "$KIT"/vendor/three.core.js "$KIT"/vendor/postprocessing.js "$KIT"/vendor/N8AO.js "$P/web/lib/"
cp -r "$KIT"/vendor/jsm/* "$P/web/lib/jsm/"
mkdir -p "$P/web/props"; cp "$KIT"/props/*.glb "$P/web/props/" 2>/dev/null || true   # Forma props (engine/props.ts); remake with tools/forma/build.mjs
# no asset files: every texture, tree, sign and light is made in code (engine/diorama.ts, engine/real.ts)
cp "$KIT"/tools/castsheet.html "$P/web/"; cp "$KIT"/tools/credits.mjs "$P/"; cp "$KIT"/tools/places_test.mjs "$KIT"/tools/bench_places.mjs "$KIT"/tools/takecheck.mjs "$P/"; cp "$KIT"/tools/motion.mjs "$KIT"/tools/acts.py "$KIT"/tools/selftest.mjs "$KIT"/tools/physcheck.mjs "$P/"; cp "$KIT"/tools/render.mjs "$KIT"/tools/finish.sh "$KIT"/tools/timing.py "$KIT"/tools/shots.py "$KIT"/tools/sheet.py "$KIT"/tools/fillcheck.py "$KIT"/tools/build.mjs "$KIT"/tools/captions.py "$P/"
cp "$KIT"/tools/preflight.sh "$P/"; cp "$KIT"/example/patterns/choreo.ts "$P/work/choreo.template.ts"   # preflight: run before a GitHub push; choreo template: copy to src/choreo.ts and adapt (docs/staging.md)
cp "$KIT"/tools/motion_check.py "$KIT"/tools/shimmer.py "$KIT"/tools/gate.py "$KIT"/tools/camera_measure.py "$KIT"/tools/camera_compare.py "$KIT"/tools/cuts.py "$KIT"/tools/measure_shorts.py "$P/"   # checkers (docs/qa.md)
mkdir -p "$P/fonts"; cp "$KIT"/tools/fonts/* "$P/fonts/"                    # caption font (Archivo Black, OFL)
mkdir -p "$P/audio"; cp "$KIT"/audio/*.py "$P/audio/"   # synthesized music + SFX scripts (docs/audio.md)
mkdir -p "$P/.github/workflows" "$P/ci"            # optional parallel render on GitHub Actions (docs/ci.md)
cp "$KIT"/ci/render.yml "$P/.github/workflows/render.yml"; cp "$KIT"/ci/plan.mjs "$KIT"/ci/encode_chunk.sh "$KIT"/ci/stitch.sh "$P/ci/"
[ -f "$P/.gitignore" ] || cp "$KIT"/ci/gitignore.txt "$P/.gitignore"
mkdir -p "$P/node_modules"; PW="$(npm root -g)/playwright"
if [ -e "$P/node_modules/playwright" ]; then :; elif [ -e "$PW" ]; then ln -sf "$PW" "$P/node_modules/playwright"; else echo "WARNING: Playwright not found ($PW): run  npm i -g playwright && npx playwright install chromium  before rendering" >&2; fi
( cd "$P" && ALLOW_EXAMPLE_CAST=1 node build.mjs . )   # the scaffold is the kit example cast: build.mjs / render.mjs refuse to run on it until EXAMPLE_CAST = false
if [ "$EX" != sets ] && [ "$EX" != onetake ]; then
echo "NOTE: src/outfits.ts is the kit EXAMPLE cast. Choose and dress the characters of YOUR story (work/PLAN.md cast table, docs/characters.md) and set EXAMPLE_CAST = false, or build.mjs / render.mjs will stop."
echo "NOTE: src/choreo.ts is the scaffold's choreography (SCENES + sceneOfShot, read by node motion.mjs): rewrite it for YOUR shots; work/choreo.template.ts is a minimal starting point (docs/staging.md). audio/timeline.py reads TOTAL and the shots from src/story.ts; write audio/score.json (music by mood) and audio/cues.json (sounds); python3 audio/cuegen.py scaffolds both (docs/audio.md)."
fi
echo "ready: $P   edit src/*.ts, then: node build.mjs . && node render.mjs stills 30,200 && python3 sheet.py stills stills/sheet.jpg && python3 fillcheck.py stills"
