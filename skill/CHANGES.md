# v26.4 (2026-12-23): frogs
- `frog()` is green: the grey frogs in the throne hall read as rocks.
- Note: with a still camera the only `shimmer.py` excess found comes from ambient occlusion (5.9 with, 3.9 without, limit 5.0); more AO samples did not change it. Numbers measured during a fast camera move are not evidence of flicker.

# v26.3 (2026-12-23): picture quality and caption safety
- `timing.py` stops (exit 3) when Whisper does not run; `--allow-estimate` accepts estimated times.
- `render.yml` fails when captions would be missing.
- Ambient occlusion and depth of field run at full resolution.
- Fixed: the narrator path texture was turned 90 degrees; `stoneJar` was tipped over by the rotation of its band.
- Softer ground grain and bump, softer far fields, a closer opening shot, smaller dragon heads.
- `stormSea`: the two breaking-wave meshes are removed from the set (they read as flat blocks and pipes); `wavePiece` stays available.
- Open: `shimmer.py` still fails on moving shots (detailed ground textures).

# v26.2 (2026-12-23): visual fixes and QA checklist
- Canyon: the haze sheets fade out at both ends and the abyss floor is longer (no stacked bands at the far end).
- Throne hall: the jar is celadon, so it no longer merges with the grey frogs; the `sets` camera is higher and shows the throne.
- Sea: weaker self-light on the breaking wave.
- `docs/qa.md`: visual QA checklist and independent QA.

# v26.1 (2026-12-23): fixes and tidy-up
- `tools/acts.py`: the static-phrase lint reads only the story files (`PLAN.md`, `script.txt`, `story/choreo/build/world/cast/outfits.ts`), no longer the engine's comments.
- `tools/render.mjs`: prints usage (exit 2) when arguments are missing or malformed.
- `example/sets`: new canyon camera (both walls, void, bridge, crane); the haze sheets end with the walls.
- New `tools/typecheck.sh` + `tools/types/`; three small type errors fixed (`places.ts`, `rich.ts`, Sky declaration).
- Comments: dropped the `v25` tags left from the removed semi one take style.
- Repo: removed the old `.skill` packages (v24.2, v24.3, v25.1, v26) and the outdated gallery images; they stay in git history.

# v26 (2026-12-22): the narrator camera
- **The camera is an active narrator.** Every sentence of the voice gets one camera beat with a job (`ESTABLISH`, `POINT`, `FOLLOW`, `COMPARE`, `REVEAL`, `REACT`, `EXPLAIN`, `ESCALATE`, `PAYOFF`) and a reason; the lens lands before the key word, rack focus follows `POINT`, `tone` ("awe", "small") lets the angle comment. New: `engine/narrator.ts` (`say`, `compare`, `escalate`, `describe`, `jobOf`, `lintNarration`), `tools/narrate.py` (the voice -> `work/narrator.json` + `work/NARRATION.md`), `docs/narrator.md`, `docs/acts.md`, scaffold `example/narrator/` (now the default of `setup.sh`). Ideas adapted from the shot-director skill of cinematic-skills (AustinZ21, MIT).
- **Lint** (`tools/motion.mjs`): `NARRATE`, `JOB`, `WHY`, `JOBRUN`, `PAYOFF`, `REVEALHOLD`, warnings `FIRST` and `STALE`; `tools/preflight.sh` fails a story without `NARRATION` or `work/narrator.json`. `tools/selftest.mjs`: 65 tests.
- **Removed: the semi one take style (v25, v24.3 take).** `engine/onetake.ts`, `skymix.ts`, `occluder.ts`, `docs/semitake.md`, `example/semitake/`, `example/onetake/`, `example/starter/` (its skeleton is now `example/narrator/`), `tools/takecheck.mjs`, `tools/places_test.mjs` (it tested the take lint; one of its 24 tests was already stale), the sky blend in `engine/main.js`, the `sky` / `whip` / `trigger` links of `engine/transitions.ts`, the take lint codes (`CUTS`, `SKYMORPH`, `CUTACT`...). The v25.1 files stay in git history and in `skill-releases/ricksmatch_v25_1.skill`.
- **Kept:** characters that act and talk (`engine/actions.ts`, `actprops.ts`, `followcam.ts`; lint `FACETALK`, `ACTFRAME`, `ACTS`), `engine/places.ts`, `tools/shots.py` (`ci/support.yml` still calls it in the `timing` task).
- Workflows, `tools/pbr_fetch.py` (`repo_sync.py status`: 7 same), `kit/` and every branch are untouched.

# 2026-12-20: repo tidied to match the v25.1 package (no skill version change)
- **Removed from `skill/` (33 files, nothing the v25.1 skill reads or imports):** `example/kereta/` (6 files), `references/` (14 files: `STYLE_BIBLE.md`, `reports/`, `rick/`), `engine/blockout.ts`, `room.ts`, `stageworld.ts`, `ease.ts`, `docs/blockout.md`, `docs/interiors.md`, `props/*.png` (4 previews; the four `.glb` props stay), `tools/costumesheet.html`, `facesheet.html`, `shapecmp.html`.
- **Checked before deleting:** no file of the skill, no workflow and no text file under `kit/` refers to any of them (the word "kereta" in `audio/cuegen.py` and the `.forma` comments is the Indonesian word for train, not the example).
- **Kept:** `CHANGES.md` (repo only). The v24.3 copies remain in git history and in `skill-releases/ricksmatch_v24_3.skill`. `skill/` now holds exactly the v25.1 package plus `CHANGES.md`. Workflows, `tools/pbr_fetch.py`, `kit/` and every branch are untouched.

# v25.1 (2026-12-20): lean instructions
- **`SKILL.md`:** 15 KB -> 5.8 KB (75 -> 42 lines). The 8-step flow is kept; the hard rules go from 17 to 11, the version notes are gone, the repo-sync procedure lives only in `docs/github-support.md`. Rules that were only in `SKILL.md` stay there (voice never edited, original sound, 2 or more lighting states).
- **`README.md`:** quick start and layout only.
- Nothing else changed against v25: engine, tools, audio, ci and docs are the v25 files. `ci/*.yml` and `tools/pbr_fetch.py` are identical to the live ones (`repo_sync.py status` exits 0), so the pipeline is untouched.

# v25 (2026-12-20): semi one take (first push of v25 to this repo)
- **New:** `engine/actions.ts`, `engine/actprops.ts`, `engine/followcam.ts`, `engine/skymix.ts`, `docs/semitake.md`, `example/semitake/` (now the default scaffold of `setup.sh`; `example/starter/` is the classic multi-shot scaffold).
- **Lint:** `motion.mjs` adds `FACETALK`, `ACTFRAME`, `ACTS`, `CUTACT`; the take lint adds the sky and run checks listed in `SKILL.md`.
- **Not in the v25 package:** `example/kereta/`, `references/`, `engine/blockout.ts`, `room.ts`, `stageworld.ts`, `ease.ts`, `docs/blockout.md`, `docs/interiors.md`, `tools/costumesheet.html`, `facesheet.html`, `shapecmp.html`. They were not deleted in that commit; the tidy-up entry above removes them. The v24.3 versions stay in git history and in `skill-releases/ricksmatch_v24_3.skill`.

# v24.3 (2026-12-17): six places without a cut, one place built at a time
- **`engine/places.ts`:** `Places` builds a place on first use, hides all others, applies the light preset and ticks only the visible one, gives every place its own `ColorRig` (its lights leave the shader when it is hidden), and disposes the oldest built place beyond `keep`. `example/sets` uses it; `noInkFallback` walks only the visible subtree.
- **`engine/onetake.ts` + `engine/occluder.ts`:** `buildTake(legs)`: six places as ONE take. Place changes hidden by the camera: `sky` (tilt up, swap on identical sky, tilt down), `whip` (24 degrees per frame + `MOTION_BLUR` specs in `take.MODES`, which fix the blur fading on the swap frames), `trigger` (a dark pillar wipes across while the lens tracks sideways). One render slot, no cross-fade. `ShotDef.hand0` keeps the hand-held float continuous. `Via` gets `sky | whip | trigger`.
- **Lint (`lintTake`, run by `motion.mjs` when story.ts exports `TAKE`, or alone by `tools/takecheck.mjs`):** `SKYMATCH SKYSAME SKYCOVER WHIPSPEED WHIPBLUR TRIGGER LINKLEN`, and against long runs of one gesture: `LINKRUN` (same link twice in a row), `MOVERUN` (three of the same move in a row).
- **Example `onetake`:** canyon -sky-> court -trigger-> hall -whip-> sea -sky-> deck -trigger(left)-> galley, 900 frames. Swap frames rendered and checked: sky swap pixel difference 0.08 (a normal frame step: 0.85), pillar covers 100 % of the frame for 9 frames around the swap, whip frames smeared on both sides.
- **Measured, not assumed:** islands out of sight do not slow a frame down (12.5 s baseline, 11.2 s with `Places`, same frames); the real costs are the place on screen and a second render slot (about 2 x the time, +770 MB). `tools/bench_places.mjs` prints time, JS heap, resident memory and the built places per frame; `main.js` exposes `window.renderStats()`.
- **Tests:** `tools/places_test.mjs`, 22 tests, no browser (lazy build, visibility, per-place lights, eviction disposes geometry, unknown place throws, link continuity, pillar coverage, every lint code fails when it should).

# v24.2 (2026-12-16): rack focus, place-change presets, hand-held
- **Rack focus:** `Beat.focus` (a world point or a function of the frame) and `Beat.rack` in `landhold.ts`; `rackFocus(beats, from, keys)` returns the focus point per frame, arriving exactly when the lens lands (`word - LEAD`), gliding back to the look point at the next beat without one. `camAt()` returns it as `Cam.focus`; `main.js` reads it, switches the depth of field on whatever the framing and narrows the sharp zone to 1.4 m (`DOF_RACK_RANGE`).
- **Place-change presets (`engine/transitions.ts`):** `ShotDef.via` = `dissolve` | `match` (`matchCut(prev, a, b)`: object b lands where object a was, same size, ground-clamped with an fov correction) | `push` (`pushInto` / `pullFrom`: the surface fills the frame at the end of A and the start of B, 2-frame swap) | `follow` (one camera across the cut). `xfadeOf(SHOTS)` and `layersFrom(SHOTS, XFADE)` replace the hand-written `XFADE` / `layersAt` (the old table still works). New `ndc()` and `inFrame()` in `camlint.ts`.
- **`motion.mjs`:** `MATCH`, `PUSHTHRU`, `FOLLOW`, `VIA`, `TRANS` (warns when over 60 % of the place changes are the same preset); `OPEN` is judged once a match cut / push-through opening has settled and requires the mover to be in the picture; `SPEED` skips the move into and out of a surface; `moveOf` measures round the look point and skips windows where the lens is on a surface (the old numbers jumped when people near the look point came and went).
- **Hand-held (`engine/handheld.ts`):** three slow sines per axis, periods 1.6-6 s, at most 0.3 % of the frame width in yaw and pitch, 0.08 degrees of roll, a pure function of (frame, seed); applied in `main.js` after the world places the camera, so every world gets it. Off on `job: "PAYOFF"` / `"REACTION"`, `hand: false`, `#nohand`. Measured 0.17 % of the frame width on the example. Note in `docs/camera.md`: the reference shorts have none.
- **Example kereta:** shot 2 tilts up to the tank with the focus racking from the friends to it (frames 289-303); shot 3 opens on a match cut tank -> boiler; shot 4 pushes into the lit cab window and shot 5 pulls out of it (push-through, golden light); shot 1 pushes in; shot 5 is `PAYOFF` (still); the place changes are dissolve, match, push. Moves now run PUSH, PAN, PUSH, PAN, PULL. Walkers retimed so a mover is still walking toward the lens when each opening has settled. Ana in shot 3 ends nearer the loco so she stays in the picture.
- **Tests:** `selftest.mjs` 38 tests (9 new: rack focus timing and glide, match cut position and size, ground clamp, push-through distances, dissolve / push / match layers, hand-held bounds, period, seeds, still jobs).

# v24.1 (2026-12-16): the camera rules are checked
The rules of `docs/camera.md` that nobody checked are now numbers in `node motion.mjs .` (one second, no browser) and the reference comparison runs on our own render.
- **`engine/camlint.ts`** (pure functions): `sizeOf` (EWS / WS / MS / MCU / CU / INSERT from the figure's share of the frame), `moveOf` (PUSH / PULL / ORBIT / PAN / HOLD, peak speeds, cuts inside a shot skipped), `azimuth`, `axisSide`, `cutChange`, `rhythm`, `mixOf`, `inFrame`.
- **`motion.mjs`:** `OPEN` (a new place opens on a WS / EWS with something moving toward the lens that is in the picture in the first second, or `ShotDef.approach`), `JUMP` (size step or 30 degrees between shots at one place; `ShotDef.jump` for a match cut), `AXIS` (no crossing of the line between two people at a cut; `ShotDef.axis`), `PUSH` (at most 3 in a row), `RHYTHM` (never the same move type twice in a row), `SPEED` and `MIX` (warnings). It prints the camera table and writes `work/camera_plan.json`.
- **`tools/camera_compare.py`:** runs `camera_measure.py` on our mp4 (or reads its JSON) and prints our hold / drift / move shares, median and p90 speed, moves per 10 s, move peak, push-in share and quiet zoom against the reference ranges of `references/reports/motion.md`, then the size mix against WS 35 / MS 30 / INSERT 16 / MCU 8 / EWS 6 / CU 3. `--strict` exits 1 outside the range. Checked on a synthetic 2.4 %/s push-in: measured 2.24 %/s.
- **Example `kereta` rewritten to pass:** shots 2, 3 and 5 open wide (they opened on a close-up and an insert) with a character walking toward the lens, shot 3 orbits, shot 4 pulls out, so the moves run PAN, PUSH, PAN, PULL, PUSH. A bug found on the way: Ana in shot 5 had `...ANA5` (a position) instead of `...ANA` and so no clothes. Its remaining `SPEED` and `MIX` warnings are real (fast glides, 80 % WS) and are left in on purpose.
- **Tests:** `selftest.mjs` 29 tests (9 new for sizes, jump cuts, the axis, move types, cuts inside a shot, rhythm, mix, visibility).

# v24.0 (2026-12-15): the cast is the foziscribe cast
The characters of the skill are replaced by the foziscribe character files (cartoon people over a real 3D skeleton), ported to plain three.js (no Remotion / React). The old character settings are deleted, not kept as an option.
- **New engine files:** `character.ts` (`CharSpec`, `castAt(spec, frame, camera)`, `handWorld`, `turnTo`), `person.ts`, `skeleton.ts`, `acting.ts`, `face.ts`, `faces.ts`, `poses.ts`, `timeline.ts`, `wardrobe.ts` (53 named people by era), `toon.ts` (the foziscribe one), `cardfx.ts` (effect stamps kept from the old toon.ts: burst, splash, puff, stars, ring, cloud, notes, shadows).
- **Deleted:** `engine/toon.ts` (old), `skeleton.ts` (old), `figure.ts`, `wardrobe.ts` (old: `makeCast`, themes, `Outfit`), `costumes.ts`, `idle.ts`, `roman.ts`, `staging.ts`, `action.ts` (`Track` choreography), `cutcheck.ts`; `example/kereta/outfits.ts` (story details); `tools/detailsheet.html`, `tools/posesheet.html`; `docs/outfit-design.md`, `costumes-v19.md`, `faces-v19.md`, `skeleton.md`, `roman.md`, `shape-v19.md`, `look-v19.md` (the sky rim of look-v19 moved to `docs/lighting-match.md`).
- **Story layer:** `src/outfits.ts` = who (`{ who, wear }` + real 3D props), `src/choreo.ts` = what they do (`SCENES: Record<string, CharSpec[]>`, shot-local frames, `look` / `turn` / `walk` / `poses` / `faces` / `hold` / `talk` / `nods` / `energy`), `src/cast.ts` = `stage()` in three lines (`stageScene()`). `EXAMPLE_CAST` guard moved from `cast.ts` to `outfits.ts` (build.mjs, render.mjs, preflight.sh, setup.sh).
- **Cards:** 760x1100 design card, 1.7 m adult at scale 1, three resolutions by distance (2.0 / 1.4 / 0.8), hop squash (`Place.squash`), held 3D props (`HeldRig`, wired in `stageworld.ts` and the kereta `world.ts`). Lit by `cardshade.ts` as before.
- **Tools:** `motion.mjs` rewritten for CharSpec (STILL, ACTIVE, BEATS, CUT, PLACES errors; PROP, ALIVE, LEN warnings; defaults 2.0 s / 40 %); `selftest.mjs` 20 tests (poses finish on `at`, faces land before the word, walks, `look` clamp, held props, wardrobe, camera, physics); `acts.py` names CharSpec fields; new `tools/castsheet.html` (five views and four poses per character). Node-side lints find `three` through a temporary `node_modules`.
- **Docs:** new `docs/characters.md`; `rules-characters.md`, `staging.md` (sections 1 and 6), `story-layer.md`, `outline.md`, `blockout.md`, `SKILL.md`, `README.md` rewritten for the new cast.
- **Tested:** setup.sh, build, selftest 20/20, motion.mjs on the kereta example, stills of the example in the diorama (walk, point, think, laugh, star eyes), castsheet screenshot. The repo files (`ci/*`, `tools/pbr_fetch.py`) are unchanged by this version.
- **Kept:** the diorama world, cameras, locations rule, captions, audio, QA and CI.

# v23.7 (2026-12-14): updating the skill updates the repo
- **Rule in SKILL.md ("Updating this skill also updates the repo"):** check the repo before editing, push after testing, say plainly "The repo was NOT updated" when there is no token.
- **`tools/repo_sync.py`** (`status`, `diff`, `pull`, `push [--yes]`) and **`ci/repo_map.txt`** (the 7 files shared with `basedmaxs/render-release` main). Compares git blob hashes; dry run unless `--yes`; never deletes; token only through the environment and urllib. Checked read-only against the real repo (all 7 files identical to v23.6) and against a local mock of the GitHub API (status, diff, dry run, push, pull, single-path push, verification after push). No change was pushed to the real repo.
- `docs/github-support.md`: usage and the reason for reading `diff` first.

# v23.6 (2026-12-14): in step with the live repo
Checked read-only against basedmaxs/render-release (main, 2026-12-14). The repo was ahead of the skill; nothing was pushed to it.
- **`ci/*.yml` are now copies of the files running on the repo's `main`** (render.yml: checkout@v7, setup-node@v7, upload-artifact@v7, download-artifact@v8, Playwright pinned through env and cached, project zip taken from a release, inputs through env; support/world/textures: v6; publish: download-artifact@v8). They replace the v23.5 edits of the same files.
- **`tools/timing.py --require-whisper`** (the repo's support.yml already passed it; the old script ignored unknown flags silently): exits 3 with the reason instead of falling back to estimated word times.
- **`ci/stitch.sh`, `ci/encode_chunk.sh`:** frame counts are read with `-of default=noprint_wrappers=1:nokey=1 | tr -dc 0-9`. The repo's render.yml had been patching stitch.sh at run time for this; the patch still works on top (tested) and is now a no-op.
- BT.709 tags (v23.5) stay in `tools/finish.sh` and `ci/encode_chunk.sh`. Project branches created earlier keep the `ci/encode_chunk.sh` they were pushed with.

# v23.5 (2026-12-14): audit fixes

Found by a full audit of v23.4 (syntax of every script, setup, selftests, real Chromium renders of kereta, all sets and the visual modes, audio mix, finish.sh). Not run on GitHub: the CI changes below need one trial run (`render` with `total=60`) before a full video.

- **CI:** actions raised to `checkout@v6`, `setup-node@v6`, `upload-artifact@v7`, `download-artifact@v8` (v4 ran on the retired Node 20 runtime). `publish.yml` and `render.yml` must be raised together. `render.yml`: Playwright pinned to 1.63.0 (as in support.yml), `ubuntu-24.04`, `permissions: contents: read`, workflow inputs passed through `env` instead of pasted into shell lines. The copy of `render.yml` on the repo's `main` is the one that runs; copy `ci/render.yml` there by hand.
- **Colour:** `tools/finish.sh` and `ci/encode_chunk.sh` now convert and tag BT.709, limited range (they were tagged BT.601 with unknown primaries/transfer; players that assume BT.709 for HD shifted saturated colours by up to 19/255). Both scripts keep identical video settings.
- **`tools/timing.py`:** a Whisper failure is no longer silent: the reason is printed with a WARNING before the fallback to estimated word times.
- **`tools/setup.sh`:** Node >= 22.13 is checked (`module.stripTypeScriptTypes` does not exist in 22.6-22.12); a missing global Playwright warns instead of leaving a broken symlink.
- **`tools/gh_support.sh`, `tools/kit.sh`:** a transient API error while waiting for a run no longer ends the script (retries on the next poll).
- **Docs:** Node 22.13+ (README, docs/render.md); removed the `penjelasan` and `modes` samplers that no longer exist; replaced references to examples that no longer exist (village, temple, bazaar, kantorpos, cast_actions); Indonesian pace in docs/outline.md now matches SKILL.md and docs/story.md (about 2.8 words/s).
- **Locations:** new section "When the narration happens in one room" in docs/locations.md; optional `PLACES_SECONDS` (default 10, unchanged) read by motion.mjs, preflight.sh and shots.py.
- **New:** docs/audio-narration.md (starting from only a recording and a script), linked from SKILL.md.
- Unchanged on purpose: three r187, postprocessing 6.39.6, N8AO 2.1.0, `three@0.170.0` in kit.sh fbx_split (matches the scene tool; imports checked against r187).

# v23.4 (2026-12-12): no licence warnings
- `tools/credits.mjs` no longer warns about props whose licence is `belum dikonfirmasi` or that have no manifest entry; kit props are simply used. Only CC BY needs a credit line (a CC BY prop without a credit text in the manifest still FAILs, because the line cannot be written). `SKILL.md`, `docs/kit.md` and `preflight.sh` updated.

# v23.3 (2026-12-12): CC BY allowed for visual assets, with credits; audio stays original
- **Policy:** visual assets (3D models, textures, images): CC0 and CC BY allowed, CC BY must be credited. Audio: nothing from third parties, whatever the licence (unchanged). Fixes the clash between "nothing to credit" and the kit's `credit_required` props (`street_*`, `moto_jawa`).
- **`tools/credits.mjs`** (copied to the project by `setup.sh`): finds the kit props a project uses (GLBs in `web/props/`, names in `src/*.ts`), reads `web/props/manifest.json`, merges identical credits and writes `credits.txt` (+ `work/credits_extra.txt` for any other CC BY visual). FAIL: a CC BY prop without a credit text. WARN: licence `belum dikonfirmasi` or no manifest entry.
- **`tools/kit.sh props list|get`:** the kit's ready props with their licence; `get` copies the GLBs and merges their entries into `web/props/manifest.json`.
- **Wired in:** `tools/preflight.sh` runs `credits.mjs`; `tools/finish.sh` and `ci/stitch.sh` append the credit lines to `qa_report.txt`; `SKILL.md` (Look rule, new Credits rule, Sound rule, step 8), `docs/kit.md`, `docs/pbr.md`.
- **Kit repo (`render-release`):** `kit/props/manifest.json` has the `credit` text of the 14 CC BY props; `kit/assets/CREDITS.md` and `kit/README.md` state the policy.

# v23.2 (2026-12-12): at least 6 locations per 60 s
- **New hard rule:** 1 location per 10 s of film, rounded up (55 s = 6, 60 s = 6, 75 s = 8). A location is a different set, not another angle; it counts after 3 s on screen in total. `docs/locations.md`; `SKILL.md` hard rules and files table; `docs/outline.md` (places listed before the shots), `docs/story.md`, `docs/story-layer.md` (one island per place).
- **Enforced in code:** `ShotDef.place` (required); `tools/motion.mjs` check `PLACES` (FAIL when a shot has no place or too few places count); `tools/preflight.sh` counts the named places in `src/story.ts`; `tools/shots.py` prints the required number in `work/shots.md`. `example/kereta` (24 s: 3 places) and `example/sets` (8 places) carry `place`.

# v23.1 (2026-12-12): Poly Haven download fixed and run on GitHub
- **Fix `tools/pbr_fetch.py get`:** Poly Haven answers HTTP 403 to Python's default User-Agent, so `ci/textures.yml` failed on the first run. The script now sends its own User-Agent (also for the map downloads), and a map that cannot be downloaded is printed (`skip <id> <map> - <error>`) instead of being skipped silently.
- **Tested on GitHub** (`basedmaxs/render-release`, runner ubuntu-24.04): `textures.yml` with `rock_wall_08` at 1k finished green and put `tex_<run>.zip` (diff, nor, arm, 1.1 MB) in the pre-release `support-out`. The v23 known gap "Poly Haven download not run" is closed. Still untested here: the unzip step of `tools/kit.sh tex`.
- **Repo setup:** `ci/textures.yml` runs on `main` and calls `python3 tools/pbr_fetch.py`, so the render repository needs `tools/pbr_fetch.py` at its root next to `.github/workflows/textures.yml`. `gh_support.sh setup` now copies that file too (before, only the workflows were copied and `textures.yml` would fail with "No such file").
- `tools/gh_support.sh` and `tools/kit.sh`: the `api()` helper sends `Content-Type: application/json` (a proxy refused JSON bodies without it; GitHub itself accepts both).

# v23.0 (2026-12-12): PBR surfaces, three new places, sea and crowd effects, textured GLB
- **PBR path.** `engine/pbr.ts`: albedo + normal + AO / roughness / metal mapped in world space (triplanar, no UVs), `pbr()`, `pbrOn()`, `pbrMaps()`, `loadPbr()`. Ten procedural sets drawn in code (stone_blocks, cobble, planks, dirt, sand, grass, strata, plaster, roof_tiles, metal_plate); kit / CC0 sets load from `web/tex/<id>/`. `keep` re-tints one set into many colours; `#nopbr` for A/B. Rules and numbers: `docs/pbr.md`. SKILL.md "Look" rule changed: real PBR is allowed (code-drawn by default, CC0 on request); HDRIs and photographs of people or places stay out.
- **Textures survive models.** `engine/props.ts` `tidy()` keeps colour / normal / roughness / metalness / AO maps of a GLB (was: colour map only, roughness forced matte). `tools/glb_pbr.mjs` lists a GLB's maps and shrinks images without dropping any (tested: 25 MB -> 1.2 MB, all maps kept). `tools/pbr_fetch.py` (pack any map set into the engine's diff / nor / arm form; `get` from Poly Haven on a runner), `ci/textures.yml`, `tools/kit.sh tex`.
- **Existing sets retrofitted:** canyon cliffs and rim, throne hall walls / floor / columns, courtyard cobbles / keep / roofs / balcony now use PBR (before / after stills were compared in the sandbox).
- **New places** `engine/sets2.ts`: `stationHallSet` (glass vault station), `shipDeckSet` (storm deck), `galleySet` (ship's kitchen), with `SET_CAMS`. All rendered and checked in Chromium.
- **Effects** `engine/seafx.ts`: `foamLayer` (foam on sea crests, now on `stormSea` too), `spray`, `crowdBob`, `rainSheet`.
- `example/sets` + `tools/setup.sh <dir> sets`: a look-development scaffold with one shot per place and a PBR swatch (no story, no cast).
- Known gaps: no global illumination (the reference is path-traced), no parallax, the new sets have little set-dressing, `rainSheet` is not wired into the sets, the Poly Haven download (`pbr_fetch.py get`, `textures.yml`) could not be run in the sandbox (no network); `pack` was tested.

# v22.1 (2026-12-12): the user's kit on GitHub, detail sets, world text back
- **World text is allowed again** (labels are not): `engine/labels.ts`, `comic.ts`, `comicfont.ts` restored from v21 and extended (`hangBanner`, `carvedWord`, `newspaper`, `handSign`, `moneyBag`, `tinCan`; `slabfont.ts` = Alfa Slab One + Playfair Display, OFL); `main.js` awaits `loadComicFont()`. Rules rewritten in SKILL.md, docs/rules-look.md, diorama.md, blockout.md, visual-modes.md, kit.md (floating tags, arrows and HUD stay banned).
- **Detail sets** `engine/detail.ts` + `engine/sets.ts` + `docs/detail.md`: canyon, throne hall, army courtyard, storm sea. Tested in Node (smoke test) and rendered on GitHub in four rounds; known gaps are listed in docs/detail.md.
- New `docs/kit.md`, `tools/kit.sh` (`city list|get`, `world`), `tools/fbx_split.mjs` (FBX -> small GLBs: cm -> m, centred, y = 0, optional palette texture), `ci/world.yml` (renders `kit/diorama-world` scenes on a runner, results to `support-out`). `gh_support.sh setup` installs `world.yml` too.
- `SKILL.md`: step 3 (props line names kit pieces), step 4 (how kit objects come in), files table. `docs/github-support.md`: `world` row, "The kit folder" (project branches have no `kit/`; kit steps read `main`).
- `engine/props.ts`: a GLB material keeps its colour map (`map: old.map`), so the city palette survives `tidy()`; flat-colour props are unchanged.
- Known: the city FBX points at `color_512x512.jpg` on the author's disk and the file is not in the kit: objects are plain grey until it is added (`TEXTURE=`). Kit scenes must not use `signs` (no text in the picture).

# v22.0 (2026-12-11): world labels removed
- Deleted `engine/labels.ts`, `engine/comic.ts`, `engine/comicfont.ts`. No signs, banners, plates, tags or painted words; words come from the voice and captions only.
- `bunting()` moved to `engine/diorama.ts`. `locomotive`, `tender`, `wagon`, `station`, `ticketBooth` take no text.
- `example/kereta` and the docs updated to match. Older entries below describe the old label system.

# v21.0 (2026-12-11): original synthesized audio, parallel render, finished videos go to one release
- **No story examples.** Removed `example/{bazar,desa,forum,kantorpos,penjelasan}`, `kereta/SCRIPT_example.md` + `sample/`, `audio/cues.example.json`, `audio/score.example.json` and the `bridge_sway` recipe; `setup.sh` takes no example argument (only the technical scaffold `example/kereta` is copied) and docs no longer point at a sample story.
- Package trimmed to 199 files (claude.ai saves at most 200): removed the unused dev tools `tools/refstudy`, `tools/charsheet` and the obsolete `ci/unzip.yml`.
- **No third-party audio at all.** `audio/fetch_freesound.py`, the Freesound library, `SFX_CREDITS.txt` and the `sfx` task of `support.yml` are gone. Every sound and all music are synthesized by code, so nothing is CC0 or CC BY and nothing has to be credited: free for commercial use. The cause of `FAIL: mix_final.wav missing` was that `sfx.py` needed the Freesound library (blocked in the sandbox), so `mix.py` never finished.
- `audio/sfxlib.py`: ~80 sound recipes (transitions, hits by material, water / weather beds, steps and hooves by surface, trains, bells, brass, drums, stings, cartoon, clocks, heartbeat, snore, cuckoo ...). `audio/story_sfx.py`: recipes written for one story (example `bridge_sway`). `audio/sfx.py` takes cues with `params`, `seed`, `anchor`, `pan_to`, `dist`, `reverb`, `pitch`, `reverse`; `--list` and `--render` to audition one recipe.
- `audio/music.py` rewritten: a mood-driven score read from `audio/score.json` (16 moods, per-section key, mode, bpm, chords, intensity, arc, `end: cut`), no more chord tables to edit. `audio/voices.py`: strings, choir, tremolo strings, drone, organ, FM keys, harp, marimba, drums.
- **Parallel and cached:** `audio/parallel.py`; every distinct SFX and every 4-bar music chunk renders in its own process on all cores and is cached by content (a rerun renders only what changed; `AUDIO_WORKERS=1` = serial). Measured on 2 cores: 19.7 s story, 18 cues, 13 music chunks, cold 4.5 s (5.4 s on 1 core), warm 3.4 s.
- `audio/cuegen.py` scaffolds cues and score from the shots and the narration words; `audio/selftest.py` checks every recipe and mood. An event's peak never exceeds the voice's peak (short clicks no longer need huge gain).
- **GitHub:** the check `no file over 90 MB` is removed (releases take 2 GiB per file; a plain git push over 100 MB is still refused by GitHub itself). `publish.yml` now puts the finished MP4 in the release `videos` as `<short-title>.mp4` (lowercase, letters, digits, hyphens) with a release page that lists direct links; only the small QA files (`qa_<run>_report.txt`, `_sheet.jpg`) go to `support-out`. The video is never downloaded or sent to the chat: `gh_support.sh link "<title>"` / `videos`; `get` refuses `.mp4`. `gh_support.sh setup` installs the workflows and creates the release; `ci/migrate.yml` moves the old `support-out/final_*` videos to `videos` (and, only with `delete_old: true`, removes the old `final_*` and `sfx_*` assets). `finish.sh` and `ci/stitch.sh` write `out/<short-title>.mp4` and `qa_report.txt`.
- `preflight.sh`: the size rule and the credits rule are removed; it now also fails when `audio/cues.json` is missing, when `mix_final.wav` is older than `cues.json`, `score.json` or `story_sfx.py`, and when the old `audio/library` is still there.

# v20.3 (2026-12-10): all examples rebuilt on the current method; old examples removed
- **New examples, all in Indonesian, all on the move-land-hold camera (`landKeys`) and a choreography (`choreo.ts`) that moves the characters:** `kereta` (the complete flow on a 24 s story: `SCRIPT_example.md` with sourced facts and narration, `sample/` = what `timing.py` and `shots.py` write for it, `story.ts`, `choreo.ts`, `cast.ts` with story outfit details, `outfits.ts`, physics-checked train), `desa`, `kantorpos`, `forum`, `bazar` (blockout worlds, 10 s, six framings each), `penjelasan` (the sampler of every visual mode and the whip, now on `kantorpos`), `patterns/choreo.ts` (template).
- **Removed:** `bridge`, `diorama`, `village`, `hall`, `temple`, `bazaar`, `modes`, `patterns/cast_actions.ts`, `patterns/outfits.ts` (moved into `kereta`). Their camera was one smooth `move` per shot, their cast stood in place, and `bridge` carried a 67 s story that the audio scripts were written around.
- `engine/landhold.ts`: `landKeys(beats, from = 0)`: `from` = the first frame of the shot, so a shot that starts at frame 300 opens on its first framing at 300 and its creep starts there (before, the first beat always meant frame 0).
- `engine/cardstage.ts`: `personFig()` (a card from `figure()`: front, 3/4, back or the side-view walker with `Place.mirror`) and `stageScene()` (plays `SCENES[sceneOfShot(shot)]` in shot-local frames for every character, with contact shadows). An example's `cast.ts` is now the cast table plus one line.
- **Audio no longer depends on a story:** `audio/timeline.py` reads TOTAL, the shots (id, frames, light, scene) and FLASH_AT from the project's `src/story.ts`; `audio/music.py` is a short steam-train shuffle whose sections are the shots (chords and tempo are constants); `audio/mix.py` has no bridge sections, dips or hard switch times (`_MUSIC_BASE = {}`, `DIPS = []`, per-section gains for any shot names).
- **Hoodies removed.** Every generated cast ended up in hoodies, so the `hoodie` garment style is gone from `engine/toon.ts` and `engine/wardrobe.ts`: `makeCast` now dresses kids in dungarees (`overalls` over a tee) and adults and teens in a collared shirt under a coloured jacket (`jacket`), in every theme that used one (home, street, school, cafe, hospital, office, military, railway).
- `tools/setup.sh`: default example `kereta`; examples `kereta | desa | kantorpos | forum | bazar | penjelasan`.
- Docs: every path and example name updated; `docs/audio.md`, `docs/story-layer.md`, `docs/render.md` no longer describe the bridge story.

# v20.2 (2026-12-09): audit fixes
- Fix `tools/preflight.sh`: the size check counted files that `.gitignore` already excludes (audio cache, stems, voice48.wav), so every project that finished the audio mix FAILED at 90 MB. It now fails only on a single file over 90 MB (GitHub rejects files over 100 MB). The mix-length message no longer depends on earlier failures.
- Fix `tools/finish.sh`: the error pointed to `audio_engine/make_audio.py` (does not exist); now `audio/mix.py`. New guard: stops when `mix_final.wav` is more than 1 s away from the picture length (before, `-shortest` silently cut the bridge story's music onto any video).
- `audio/mix.py`: stops when `audio/timeline.py` TOTAL differs from `src/story.ts`; unknown section names no longer raise KeyError (`DEFAULT_MUSIC_LU`); `dropout`/`tension` guarded; generic `REPORT` when the timeline is not the bridge one; no bridge-only sentences in `cues.md`; header comment says -2 dBTP and recorded SFX. `timeline.py` and `audio/README.md` say plainly that they ship with the bridge story. `SKILL.md` step 7 and `docs/audio.md` list what must be rewritten.
- `tools/setup.sh` now copies `preflight.sh` into the project and the choreography template to `work/choreo.template.ts`; its note names both. `motion.mjs` message fixed (no `example/city`); `example/patterns/choreo.ts` `sceneOfShot` no longer needs a `place` field. `SKILL.md` step 5 names `src/choreo.ts`.
- Rename `example/bridge/props.ts` -> `bridgeprops.ts`: it overwrote `engine/props.ts` (Forma props) in bridge projects. Bridge still renders byte-identical (frame 120).
- One camera rule: lands 8-15 frames before the word (LEAD 10). Old "0-3 frames" removed from `staging.md`, `story-layer.md`, `camera.md`, `engine/camera.ts` comment.
- Docs brought in line with the code: `look.md` (selective ink, no grain, v20.1 exposure and saturation), `render.md` (flags that exist, measured frame times: ~22-25 s, bridge ~70 s), `ci.md` (workflows have run on GitHub), `qa.md` (framings 20-30/min, camera_measure needs opencv), `staging.md` (LEN warning 1.4-6 s), `README.md` (-2 dBTP, recorded SFX, opencv), removed references to `example/room`, `example/city`, "Coverage", `nm()`, `#nophoto`, `build_luxor.py`.
- `tools/gh_support.sh`: `wait` follows only a run created after the dispatch; file names with spaces survive `push`; a note when the default repo is used.
- Not changed: `engine/room.ts` (documented in `docs/interiors.md`), `engine/ease.ts` (unused), `stageworld.ts` type mismatch in the bridge example (never imported there).

# Renamed diorama -> ricksmatch (Dec 2026)
Skill name and folder are now `ricksmatch`; the look, the `diorama` example and its files keep their names.

# GitHub support layer (Dec 2026)
Added `docs/github-support.md`, `ci/support.yml`, `ci/publish.yml`, `tools/gh_support.sh`, `tools/preflight.sh`; `SKILL.md`, `docs/audio.md`, `docs/ci.md` point to them. Tested on GitHub: stills, SFX fetch, Whisper timing (synthetic voice), 60-frame render + publish.

# v20.1 (2026-12-09): thin ink on buildings and props, calmer colour
- Default look: thin near-black ink lines (2.6 px near, 1.6 px far at 1080x1920) **only on buildings and props**: station, booths, locomotive, tender, wagons, lamp posts, signs, gate banner, plates and the Forma props. Terrain, trees, bushes, grass, rocks, water, sky, smoke and characters get none. Mark any object of your own with `inked(obj)` (`engine/ink.ts`); everything inside it is lined. `InkPass` option `selective`; numbers in `REAL_INK` (`engine/real.ts`); `#noink` switches the lines off for an A/B still.
- `#toon` is unchanged: it still inks the whole world with the old widths.
- Colour: day finish saturation 1.30 -> 0.86 and exposure 0.98 -> 0.84; golden exposure 1.12 -> 0.92. Measured with the same HSV method as `measure_shorts.py` on the example: day wide 190 / 155 -> 164 / 121, day two-shot 158 / 149 -> 135 / 124, golden 180 / 120 -> 167 / 125 (brightness / saturation, targets 130-170 / 95-130).
- Fix `station()` (`engine/diorama.ts`): the `sub` tag ("PERON 1") used to sit INSIDE the lower half of the name board and covered the middle letters of the name. Now the name board is 0.7 m high (3.10-3.80 m), the door 2.1 m (was 2.3), and the tag (1.2 x 0.3 m) hangs on two short rods between them (2.69-2.99 m), clear of both. Checked on the golden still of the example (frame 220).
- Not changed: code paths for story, camera, characters, audio.

# v20 (2026-12-09)
- Defaults: Indonesian, 55-75 s, story guidance is advice only, about 2.8 words/s (estimate).
- Camera: move-land-hold is the only planner (`shots.py`, `engine/landhold.ts`). Removed: multi / classic / flow styles, `coverage.ts`, `cutcraft.ts` (cut check kept in `cutcheck.ts`), `whipBridge`, `example/patterns/multi.ts`.
- Depth of field on close / medium framings; fixed stale camera near/far that blurred the whole frame.
- Film grain removed (`grain.ts`).
- Audio: -14 LUFS, -2 dBTP; synthesized SFX removed, Freesound library instead.
- Added checkers: motion_check, shimmer, gate, camera_measure (original), cuts, measure_shorts.
- SKILL.md rewritten short; detail moved to docs/.

# v19.6: no jacket frame
- The default jacket frame (collar, lapels, shirt strip, stitching, buttons, hem band) is removed: `LOOK.jacketFrame = false`, `COSTUME_FRAME.on = false` (both switch the old frame back on). Police, pilot and mailman use the plain bean (+ badge, belt, wings) instead of the "uniform" style.

# v19.5: garments (the costumes stop wearing the default jacket)
- `toon.ts`: `Outfit.style: "plain"` (smooth bean, no lapels / buttons / seams). `costumes.ts`: 14 garment details (coats, robe, apron, vests, tunic, armour, kilt, motley); the catalogue uses them. `example/diorama/cast.ts`: Ana and Ben wear `costume("hippie")` and `costume("sheriff")`.

# v19.4: costumes (stage 4 of the character rebuild)
- NEW `engine/costumes.ts`: catalogue of 29 ready-made characters (`costume("chef")`, `COSTUME_NAMES`) with 23 hats and 13 body parts registered as details. `docs/costumes-v19.md`, `tools/costumesheet.html`.

# v19.3: faces (stage 3 of the character rebuild)
- 22 new expressions (43 total): troll cry rofl rage shark tease anxious love money skeptic wink starstruck dizzy cute confused awe bored kiss deaf cool dead sideeye, with stickers (`faceFx`). `docs/faces-v19.md`, `tools/facesheet.html`.
- The under-eye line ("bag") is removed.

# v19.2: shape knobs (REVERTED to the v18 shape by request; the wide-egg model stays as an optional preset)
- Wide flat egg head (`HEAD_SHAPES.ref`, old = `ref1`), torso as wide as the head (`BUILD.tw`), thicker arms + bigger fists (`ARM_K`, `HAND_K`), head sunk into the torso (`HEAD_SINK`). `docs/shape-v19.md`, `tools/shapecmp.html`.

# v19.1: look (stage 2 of the character rebuild)
- `toon.ts`: outline 4.2 -> 5.4 u, limbs x1.25; `Pen.gloss` + `LOOK` knobs (glassy highlight streak + bounce streak on every filled shape). `cardshade.ts`: sky rim on the shade side (`uRimSky`, key card12). `docs/look-v19.md`.

# v19.0: skeleton (stage 1 of the character rebuild)
- NEW `engine/skeleton.ts`: 3D joints + two-bone IK + yaw / pitch projection; `docs/skeleton.md`; `tools/posesheet.html`.
- `toon.ts` `FrontOpts.rig` / `yaw`: legs and arms of `bodyFront` come from the skeleton (front, 3/4, back; stand, sit, walk, run, all gestures). Old drawing stays with `rig: false`.
- `cardstage.ts` `person()` and `example/diorama/cast.ts`: rig on by default. `figure.ts`: passes the real yaw from camera and walk / look direction.
- `example/diorama/cast.ts`: the two friends turn toward each other (3/4 + yaw).

# v19 Stylized-realism FX: smoke, steam, fire and embers that take the world's light
- **New `engine/fx.ts`.** `FxSystem` (shared camera / time / sun / sky uniforms, one per World), `SmokePlume` (+ `SMOKE.coal | steam | wood | dust`), `Flame` (tongues + embers + optional smoke wisp). Pure functions of absolute time (hash, no Math.random), so a frame is identical on every run and every CI chunk (checked: two renders of the same frame have the same md5).
- **Smoke / steam:** camera-facing noise-eroded puffs with a fake sphere normal, half-Lambert from the real sun direction + sky / ground ambient, quantised into three soft bands (`style`), a thin-edge glow when the sun is behind (forward scatter), a dark core where thick, fresh exhaust darker than old smoke (`soot`), and dissolve by erosion instead of a plain fade. Puffs are born at a MOVING origin and keep its velocity (slowed by drag, lifted by buoyancy, pushed by wind): a rolling train leaves a trail in the air (`example/diorama/world.ts`, same `trainX(free)` / `kin()` as the sparks).
- **Fire:** teardrop tongues (cylindrical billboards) with scrolling-noise wobble, ramp white-hot -> yellow -> orange -> red -> soot in HDR (bloom picks up only the core), additive where hot and alpha-blended where cool, rising embers that cool and go out, `per: { day, golden, night }` brightness like `ColorRig`, `tint` for blue / magic flames. Temple example: altar and braziers use `Flame` instead of emissive cones.
- **Hooks:** `Built.fx` in `stageworld.ts` (update called with the shot's light), `RFLAG.fx` in `real.ts`. **`#toyfx`** = the old faceted toy smoke and emissive flame blocks; the toon look keeps its own sprite effects.
- Not done (needs a screen-space pass): heat shimmer over flames, soft-particle depth fade where smoke meets geometry, smoke shadows on the ground.

# v18.9 Lighting match: the characters share the world's light
- **New `docs/lighting-match.md`** (what a figure now does, how it is called, the tuning table, five checks).
- **`engine/cardshade.ts`:** the card shader now applies the world's light: sky tint on head and shoulders, ground-bounce tint on the legs (both from `REAL_PRESET.<light>.env`, luminance-neutral), a cool tint and a lower floor (.86 -> about .70) in a cast shadow, foot occlusion, and every point light of the scene (lamps, headlamp, spark glow). New: `CARD_LIGHT`, `setCardLight(P, sunDir)`, `cardShadowProxy(depthMaterial)`.
- **Real cast shadows for the figures:** the shadow pass turns each card to face the sun and moves it 0.35 m away from the sun, so a figure throws a person-wide shadow on the ground whatever its angle to the camera, in line with the other shadows of the shot, and never shadows its own face. `LIGHTS.day.actorShadow` = true; the day contact blob is lighter.
- **Wiring:** `example/diorama/world.ts` and `engine/stageworld.ts` call `setCardLight`; `example/diorama/cast.ts` and `engine/cardstage.ts` build the depth material with `cardShadowProxy`. Hash `#flatcards` = the old cards. `RFLAG.cardlight`.
- **Checked** on the diorama (day, golden), the hall (lamps), the village (figure in shade) and the bazaar, same frame with and without `#flatcards`. Found and fixed: a shade tint at full sky saturation turned skin cyan (now 30 %).

# v18.8 Realism: shiny metal and real-world physics
- **New `docs/realism.md`:** which materials are shiny and which stay matte, which law gives which visible effect, the rules that keep it believable, and a four-step wiring checklist. `SKILL.md`, `docs/diorama.md` (rule 2 is now "matte nature, shiny metal"), `docs/look.md` and `README.md` point to it.
- **`engine/physics.ts` (three.js) + `engine/physmath.ts` (pure maths):** `steel(kind, hex)` / `metalOr()` (rail, railFoot, tire, rod, brass, iron, lacquer, chrome); `SparkRig` (sparks thrown off a sliding wheel: gravity, bounces on the sleepers, white-yellow -> orange -> red cooling in HDR, a bright tip and a longer tail, one weak warm light, all deterministic through `hash01`); `ballistic`, `kin`, `brakePower`, `rollAngle`, `PHYS_LIMITS`, `physCheck`.
- **Flags:** `RFLAG.steel` and `RFLAG.phys`; `#toy` = the old matte metals and no effects, `#nophys` = shiny metal and no sparks.
- **Example (`example/diorama`):** rails are a real section (bright head, rusty web and foot); steel tyres on red enamel spokes, brass hubs, polished rods, lacquered boiler / cab / tender with brass bands, black-iron smokebox / chimney / frame / lamp posts. The train moves by kinematics in metres and seconds (`trainX(id, f, free)`): shot 1 brakes from 16 m/s at -1.8 m/s2, shot 2 is now a stop from 4 m/s at -1.33 m/s2 (the sparks are visible here, beside the two friends), shot 3 rolls in from 7.3 m/s at -2.4 m/s2. The wheel angle is `rollAngle`.
- **New `tools/physcheck.mjs`** (copied by `setup.sh`): reads `PHYS` from `story.ts` and prints speed, acceleration and wheel rate per shot; FAIL above a steam train's speed, a stop harder than anything a train does (-2.6 m/s2), acceleration a locomotive cannot pull; WARN for hard stops and wheels that alias at 30 fps. `selftest.mjs`: seven new cases for the physics maths.
- **Forma:** a material named `metal_*` / `steel_*` / `iron_*` / `brass_*` / `chrome_*` may be shiny (`props.ts` `tidy()` keeps it, `check.mjs` accepts it); everything else is still matte and still fails the check with metallic > 0.
- Checked with renders of the braking frames (shot 2, frames 100 and 125): metal reads as metal, the boiler keeps its green, the sparks have a hot tip and a cooling tail. Found and fixed on the way: a warm point light 0.5 m from the boiler turned it bronze (kept weak, 0.9 m away), a rod with roughness .17 blew out to a fire-coloured bar (.3), and `kin()` gave a false acceleration on the first frame of a shot.

# v18.7 No floating label, no HUD: words live in the world, time-lapse only changes the world
- **`check.mjs` learns from the handcart:** new `FLOATING` (FAIL: a group of parts not joined, within 2 cm, to anything on the ground), `GAP` (WARN: an unconnected part hangs 2-30 cm directly above another) and `BURIED` (WARN: a whole part below the ground). Tested on the old handcart (`GAP: bed hangs 16 cm above caster`) and on a deliberately broken prop (floating shelf, floating fork, sunk box). The new checks found two real 2-3 cm gaps in shipped props: `water_tower` roof over the tank and `handcart` top crate; both fixed in the `.forma`. A doubled `add(at=[...])` part is merged by Forma, so there is no check for it. `SKILL.md`: a mistake that slips past the check becomes a check in the same turn.
- **`handcart` fixed:** the two front casters floated 16 cm under the bed (wheel top 0.40 m, bed bottom 0.56 m) and the big wheels had no axle. `handcart.forma` now has two under-bed runners, a front cross-beam, a through axle with two bearing blocks, and a two-plate fork per caster, so every wheel is physically attached (17 meshes, 14 materials, still no WARN). `props/handcart.glb` / `.png` rebuilt; stills in the engine show the casters hanging from the bed.
- **Forma props per video, tightened:** the `SKILL.md` section is now five steps that run inside the project (`cp -r <skill>/tools/forma <project>/forma`, `node build.mjs ../web/props`), because the skill folder is read-only and `build.mjs` always reads the `.forma` files next to it. Material limit corrected to "under 14" (the old text said 3-10, the four shipped props have 9-12), and a note that Forma's own PNG preview is dark and flat: judge the style on an engine still. Tested: a new prop built and style-checked this way; the four shipped GLBs pass `check.mjs` with no WARN and match the world in engine stills (day and golden hour).
- **`LABEL` mode removed.** The floating pill / plain / comic tag over an object (`LabelSpec`, `LabelFx`, the icons, `style: "comic"`) is gone from `engine/modes.ts`. A price, verdict, number or clock ("PAID", "+$40", "LEAK", "40 TONS") is a WORLD label from `engine/labels.ts` (`priceTag`, `plate`, `stencil`, `signBoard`, `gateBanner`, `hillNumber`, `groundText`), placed on or beside the object in `build.ts`; one `LABELS` object, same text in every shot (`docs/diorama.md`). A figure can no longer "count up" (world text is baked at build time): show the final value or change the world.
- **`HUD_TIMELAPSE` -> `TIMELAPSE`, corner indicators removed.** The 2D overlay (`items`: clock, timer, bar, gauge, readout; `style: "comic"`; `drawHud`; `HudItem`; `clockText`) is gone, and `main.js` no longer draws anything over the output canvas. What stays is the world part: `{ mode: "TIMELAPSE", a, b, world: { sun }, ease? }` moves the sun / shadows / sky / light over a..b and hands `world.lapse` 0..1 to the World (water, crowd, doors). `world` is optional now (without it only `world.lapse` runs). `hudWorldAt` is now `timelapseAt`, `ModeNeed.hud` is `ModeNeed.lapse`; `lapse()` and `lapseSun()` are unchanged.
- **Old specs are skipped, not crashed:** a spec that still says `LABEL` or `HUD_TIMELAPSE` is ignored and `ModeRig` logs one console warning per mode that says what to use instead.
- **`engine/comic.ts` shrunk to the font loader** (`loadComicFont`, `COMIC_FAMILY`, `TAG_FAMILY`, `tagFont`): `engine/labels.ts` still needs the embedded Poppins ExtraBold + Bangers for world labels. The comic tag / HUD painters and `prepareModes()` / `usesComic()` are removed; `main.js` calls `loadComicFont()` once.
- **Seven modes now** (was eight): CUTAWAY, MICRO_FLOW, HIGHLIGHT, PERCEPTION_FX, SCALE, TIMELAPSE, XRAY (+ the `MOTION_BLUR` camera effect). `docs/visual-modes.md`: new section 6 (TIMELAPSE), LABEL section and "Comic style" section deleted, MOTION_BLUR is now section 8 (`docs/camera.md` updated), trigger table: price / verdict -> world label, countdown / temperature / oxygen -> narration + MICRO_FLOW / TIMELAPSE + a world prop, no data overlay.
- Updated: `SKILL.md`, `README.md`, `docs/diorama.md`, `docs/outline.md`, `docs/staging.md`, `docs/render.md`, `docs/blockout.md`, `engine/blockout.ts` (comment), `engine/stageworld.ts` and `example/diorama/world.ts` (comments), `example/modes/story.ts` (the LABEL specs removed, the HUD spec is a plain TIMELAPSE).
- `SKILL.md` Flow step 4: the stale mention of `node hdrisheet.mjs` and `tools/fetch_polyhaven.mjs` (both removed in v18.0) is replaced by a note that the light is procedural.
- `SKILL.md` "Assets (v18.3)": the rule that forbade adding other GLB / photo / HDRI files unless the user supplies them and owns the licence is removed.
- **Forma props per video:** new `SKILL.md` section "Forma props per video (optional)" (write the `.forma`, the style rules of the diorama, build, copy, wire with `loadProps([...])` / `putProp`, prove it on a phone-size still). New `tools/forma/check.mjs` (reads the GLB itself, no three.js): FAIL on textures, metallic > 0, base off the ground, more than 60 meshes; WARN on gloss, more than 14 materials, no saturated accent, dull grey, stray emissive, odd size, more than 20000 triangles. `tools/forma/build.mjs` runs it after every build. `docs/diorama.md`: style-check bullet, `loadProps([...])` replaces "add the name to `PROP_NAMES`", and "Don't add photographic textures, models or HDRI files" became "keep textures painted".
- Checked: the four shipped props pass `check.mjs`, a deliberately broken GLB (metal 1, texture, 1 m underground) fails it, `node tools/forma/build.mjs` (with `npm i forma-3d`) rebuilds all four GLBs byte-for-byte the same size, and close-up stills of the semaphore, luggage and water tower in the diorama world (day and golden hour) match the matte, chunky, painted look.
- Tested: `setup.sh <dir> modes` builds (37 modules, `node --check` clean), `selftest.mjs` passes, stills of the TIMELAPSE shot (f195 and f255) render with no overlay.

# v18.6 Coloured legs (trousers), slimmer and taller bodies
- **Longer torso (about 9 %):** `BUILD.torso` in `engine/toon.ts` adult 1.1 -> 1.2, stout 1.12 -> 1.22, kid 0.9 -> 0.98 (head heights); legs unchanged, so the whole figure is about 3 % taller and the head sits higher. Front, 3/4, back, side, sit and idle all read the same table. To go back, restore those numbers.
- **Slimmer torso (about 10 %):** `BUILD.tw` in `engine/toon.ts` adult .88 -> .78, stout 1.0 -> .90, kid .8 -> .72 (front view); side-view depth 0.36 / 0.31 -> 0.33 / 0.285 of the head width. Arms, skirt and details follow the torso width. To go back, restore those numbers.
- Legs are no longer black: `legColor(o, far?)` in `engine/toon.ts` draws them in `Outfit.pants` (nudged 15 % toward ink; the far leg in side view 40 %). Front, 3/4, sit, fall and side views all use it. Arms and hands stay black.
- Roman designs get their own leg colours (`engine/roman.ts` ROMAN.legion / veteran / king / senator; `makeCast("roman", ...)` the same, civilians a darker shade of their tunic). King and senator (fixed designs and `makeCast("roman")` boss) now set `skirt: true`: the tunic hangs below the belt like in the reference, instead of the torso ending and the legs starting right away. Every other wardrobe theme already carried a `pants` colour that was never shown; it is now.

# v18.5 Blockout worlds (village, hall, temple, bazaar), room example removed

- **New `engine/blockout.ts` + `docs/blockout.md`:** build a world in code the way the Potemkin 3D sample scripts do: part functions (`box cyl frustum gable lathe dome disc rod poly wall frame steps`), a LABEL on every part (the material name, checked against the palette), world-space UVs, no unseen faces, `placed()` / `turned()`, and `group(name, fn)` for named targets of the visual modes. One merged mesh per label.
- **New shared engine files:** `engine/stageworld.ts` (the World class of the new examples: camera, sun, rim, sky, fog, grade, ColorRig, cast; an example's `world.ts` is a few lines) and `engine/cardstage.ts` (the card machinery of `example/diorama/cast.ts`, shared; an example's `cast.ts` keeps only its cast and `stage()`).
- **Four new examples, each 9 s / 3 shots (day, day close, golden hour or night), tested with real renders:** `village` (market village, plaza, fountain, clock tower, lit windows), `hall` (post-office interior: walls built around real window openings, sun patches, teller counter, day and night), `temple` (Roman temple: fluted lathe columns, entablature + inscription, pediment, altar flame, arch, stoa), `bazaar` (desert market: dome huts, cloth stalls, dew tower, sand skiff, lanterns). World text lives in a `LABELS` object at the top of each `build.ts`.
- **`example/room` removed (obsolete).** `example/modes` now sits on `hall` (`BASE` = hall) and its MODES list targets the `trolley` and `desk1` groups of the hall: all eight modes + `MOTION_BLUR` render. The files of the old room example that docs and `selftest` still refer to moved to `example/patterns/` (reference only, not an example; `setup.sh` refuses it): `choreo.ts` (choreography), `outfits.ts` (story outfit details), `multi.ts` (the camera plan of `docs/camera.md`), `cast_actions.ts` (the old room cast: figures acting with props). `engine/room.ts` (room kit) is still in the kit.
- Docs updated: `SKILL.md`, `README.md`, `docs/interiors.md`, `docs/story-layer.md`, `docs/camera.md`, `docs/outfit-design.md`, `docs/visual-modes.md`, `tools/setup.sh`, `tools/selftest.mjs`, `tools/motion.mjs`. Older entries below still say "room example"; that example no longer exists.

# Changes in this revision
- **v18.4 RICH: detailed textures + coloured light.** New `engine/rich.ts`. (1) `enrichWorld(root)` patches every MeshStandardMaterial with world-space procedural detail (macro colour patches with a warm / cool hue shift, fine grain, micro bump, roughness variation, grime near the ground), per kind of surface (`ground | tex | paint | faceted | metal`), so it works on terrain, batches and GLB props with no UVs; labels, lamp glass and smoke are skipped. (2) All painted textures in `engine/diorama.ts` redrawn with a fine layer: lawn (fine blades, clover, dry patches, pebbles, mower lines), dirt (ruts, pebbles, cracks, grass fringe), gravel (lit / shaded stones, weeds), planks (grain, knots, nails), tiles (moss, chips, soot), plaster (streaks, cracks, damp). (3) `ColorRig`: coloured point / spot lights, additive halos and emissive swaps that switch per light preset; the diorama example gets lamp-post lights, a lit station, a string of coloured bulbs with teal / magenta light on the platform, a flickering firebox and a headlamp beam. (4) Coloured fill per preset in `example/diorama/world.ts` (`FILL`: hemisphere sky / ground colours and a coloured rim: cyan by day, hot pink at golden hour). (5) Golden preset: bloom threshold 1.7, split-toned finish. Dirt path texture repeat fixed (109 x 1: square texels). `#norich` switches the whole layer off for A/B stills. Cost: about +25 % per frame (11 -> 14.5 s at 1080x1920 on 1 CPU), +60 % in a crossfade. Details: `docs/rich.md`.
- **v18.3 Forma props + telegraph line:** four hard-surface props (`water_tower`, `semaphore`, `handcart`, `luggage`) modelled in Forma-Pipe (`tools/forma/props/*.forma`, `tools/forma/build.mjs`) and shipped as `props/*.glb`; `engine/props.ts` (`loadProps`, `putProp`, matte `tidy()`); `vendor/jsm/loaders/GLTFLoader.js` + `utils/SkeletonUtils.js` (three r187, from the npm package); `setup.sh` copies `props/` to `web/props/`; `example/diorama` places them and adds a 13-pole telegraph line with wires. Rule "no external assets" is now "no assets except the user's own Forma models" (SKILL.md, vendor/LICENSES.md). Forma is GPL-3.0 and is used only as a local tool; its code is not part of the kit (`tools/forma/package.json` just names it).
- **v18.2 volumetric sun (golden hour):** new `engine/volumetric.ts` (`VolumetricSunEffect`): real light shafts. Each pixel marches a ray through height-fog haze and asks the sun's own shadow map whether every step is lit, so trees, roofs and fences cut the light like their ground shadows do; works with the sun anywhere. Knobs in `REAL_PRESET.golden.vol` (`real.ts`): density, height, maxDist, skyDist, steps, gain, colour, g, ambient, drift, patch, extinction, `beam` (artistic gaps in the light, 0 = strictly the shadow map). A preset without `vol` costs nothing (the pass is disabled; day frames are bit-identical). Hash `#novol` switches it off. Cost: about +4-5 s/frame on the CPU renderer (28 steps). `example/diorama` golden shot sun is now `[178, 9]` (side-front, low) because with the sun behind the camera nearly all haze is lit and no shafts show; the old `[300, 15]` still works but gives only a soft haze. Needs the world to expose its shadow sun as `world.sun` (example/diorama does; other examples render without shafts until they do).
- **v18.1 3D lighting + soft smoke:** diorama day sun is now a low side light (`sun [52, 27]`), `envI` .52 (day) / .62 (golden), AO r 3.4 / i 3.0, contrast 1.18, plus a cool no-shadow rim light in `example/diorama/world.ts`; smoke is opaque faceted blobs that swell and shrink; golden-hour clouds are cream-orange.
- **v18.0 DIORAMA look + no external assets.** New default look: a toy-like, hand-painted world studied from a non-photoreal reference (`docs/diorama.md`). New files: `engine/diorama.ts` (painted textures: stripe-mown lawn, dirt, gravel, planks, tiles, plaster, fields; `terrain()` / `hill()` height-field with world-space UVs; `Batch` merging; `natureKit()` faceted trees / pines / bushes / flowers / tufts / rocks / mushrooms; railway props `track`, `locomotive`, `tender`, `wagon`, `station`, `ticketBooth`, `picketFence`, `lampPost`, `flagPole`) and `engine/labels.ts` (**world labels**: `signBoard`, `gateBanner`, `hillNumber`, `groundText`, `stencil`, `plate`, `priceTag`, `bunting`, `lie`; Canvas2D text with the embedded Poppins / Bangers fonts, unlit-looking emissive face). New example `example/diorama/` (default of `tools/setup.sh`): a toy railway valley, 3 shots, every word in one `LABELS` object.
- **Environment light is procedural.** `REAL_PRESET.*.hdri` is replaced by `env { top, horizon, ground }` (linear HDR colours); `EnvBank` renders a gradient sphere (+ the optional `softbox` panels, `hdriK` -> `envK`) through `PMREMGenerator.fromScene`. No sun-azimuth alignment is needed. Presets `day` and `golden` were retuned for the diorama (sat 1.3, softer AO, stronger sky); `indoor` and `night` keep their numbers but light from a gradient instead of the `apartment` / `night` HDRIs (re-check room stills if you used them).
- **Removed (all external assets):** `assets/` (15 HDRIs, 9 photo PBR sets, 68 + 153 Quaternius models), `tools/convert_quaternius.py`, `tools/fetch_polyhaven.mjs`, `tools/hdrisheet.mjs`, `docs/assets.md`, `example/city/` (it was built entirely from the Quaternius city pieces), and the vendored `EXRLoader`, `HDRLoader`, `GLTFLoader`, `SkeletonUtils`, `fflate`. `loadHdris`, `loadPbr`, `hdrSun`, `stdFrom(..., { role })` and `RFLAG.photo` / `#nophoto` are gone. `main.js` treats `loadKit` as optional.
- **Bridge example:** `loadKit()` now returns `natureKit()` (the old `q_CommonTree_1 ...` names are kept), so its trees, bushes, flowers, rocks and mushrooms are procedural; nothing else changed.
- **Kept on purpose:** `references/` (measured reports and reference frames, optional, nothing loads them), `tools/fonts/` (caption fonts, OFL), `vendor/` (three, postprocessing, N8AO, SkyPreetham, BufferGeometryUtils).
- Tested: diorama example (all three shots, 1080x1920), room example (indoor) and bridge example render without errors or 404s.

- **v17.4.5 HUD_TIMELAPSE drives the world:** new optional `world: { sun }` on `HUD_TIMELAPSE` (before, the mode was only a 2D HUD overlay and the sun stayed frozen per shot). `engine/modes.ts` exports `hudWorldAt(specs, shots, id, f)` -> `{ u, sun }` (progress clamped to the shot, `lapseSun` arc); `engine/main.js` sets `world.sunOverride` and `world.lapse` before `World.update()` (console warning if the World has no `sunOverride`); `example/room/world.ts` and `example/city/world.ts` use `sunOverride ?? ShotDef.sun`; `example/modes/story.ts` shot 3 uses it. Default behaviour unchanged without `world`. Docs: `docs/visual-modes.md` section 6.
- **v17.4.4 comic style:** `LABEL` and `HUD_TIMELAPSE` accept `style: "comic"` (LABEL = flat navy tag with a coloured border and a bare icon; `bg` plate, `color` border + icon; HUD = modern navy panel with item colours, icon, unit colour, zone bar and ring gauge, `HudItem.color` / `icon`). New `engine/comic.ts` (pure canvas 2D) + `engine/comicfont.ts` (Bangers, OFL, embedded; licence in `tools/fonts/OFL-Bangers.txt`); hooks in `engine/modes.ts` (`LabelFx`, `drawHud`, `prepareModes`) and `engine/main.js` (awaits `prepareModes`). Default looks are unchanged. Docs: `docs/visual-modes.md` "Comic style".
- **HDRI bug:** `engine/main.js` loaded only the `day` and `golden` HDRIs, so `indoor` (apartment) and `night` got no HDRI light. It now loads every preset's HDRI.
- **PBR-realistic room look** (`engine/real.ts`, presets `indoor` / `night`): near-neutral colour (sat 1.04-1.06), contrast 1.10-1.12, stronger AO (r 1.0, i 3.2), lower bloom, night cards brighter (cardGain .85), HDRI 0.5 / 0.12.
- **`engine/wardrobe.ts` + `engine/slug.ts`:** outfits by story theme (office, home, school, shop, cafe, hospital, street, workshop, pirate), seeded by the project folder name, so each video gets its own cast. `setup.sh` writes `src/slug.ts`.
- **Sprite cache key** now includes `outfitKey(outfit)` (bridge and room).
- **Automatic view** in `viewOf()` (bridge): front / threeQuarter / side / back + facing.
- Docs fixed (SKILL.md, README, outline, story-layer, look, interiors, characters); unused imports removed.
- Not done: photo PBR sets (Poly Haven is not reachable from the build sandbox; procedural PBR is used).
- **One torso shape:** the old bean torso and `Outfit.torsoShape` are removed; every character (front, 3/4, back and side view) uses the capsule (pill) torso. `build` only changes its width.

## Review fixes
- **CI captions:** `ci/encode_chunk.sh` now burns captions per chunk (`captions.py work/words.json ... --frames a-b`) before encoding; `render.yml` installs `python3-pil`; `docs/ci.md` and `.gitignore` updated. Without `work/words.json` the chunk is encoded uncaptioned with a warning.
- **`tools/setup.sh`:** the folder name is escaped before it is written to `src/slug.ts`, so names with `"` or `\` no longer break the build.

## Gloss pass (room example + presets)
- `stdFrom()` / `surf()` / `flat()` take `coat` (0..1): glossy lacquer / plastic as `MeshPhysicalMaterial` clearcoat (`coatRough` default 0.06). Example: `surf(tex, 2.4, { rough: 0.25, coat: 1 })`, `flat("#d8d9dc", 0.28, 0, 1)`.
- `example/room/build.ts` and the furniture in `room.ts`: lacquered parquet and desks (rough .25-.3 + coat), glossy plastic trim / monitors / keyboard / mug, polished metal legs and chair parts (metalness 1, rough .2).
- Presets: `indoor` envI .5 -> 1.0, bloom threshold 1.6 -> 1.2 / intensity .35, contrast 1.16; `night` envI .12 -> .3; grain 0 in all four presets (cleaner image, smaller MP4; set `grain` back to .012 for film grain).
- Cost: about +1-2 s/frame in the room example (measured 17 s vs 15 s on 1 CPU).

## Softbox pass
- `RealPreset.softbox` (new, optional): studio lights baked into the reflection environment. `EnvBank` builds the env with `PMREMGenerator.fromScene`: the HDRI (scaled by `hdriK`) plus emissive rectangles (`dir`, `w`, `h` in metres at 8 m, HDR `col` x `i`). Gives sharp rectangular highlights on glossy floors, plastic and metal, like Blender area lights. Set on the `indoor` preset (one key panel + two strip lights); add it to other presets the same way.
- Room example walls are satin (rough .5-.55) so the panels show faintly in them. Reflections still come only from the environment, not from other objects.
- A 2k HDRI (sharper reflections) needs internet: run `tools/fetch_polyhaven.mjs` on your own machine (blocked in the build sandbox).

## Idle rework
- **New `engine/idle.ts`** (copied by `setup.sh` with the other engine files): `idlePose()`, `withIdle()`, `withIdleSide()`, `warnIfFrozen()`, `TEMPER`.
- **Slower and a bit deeper:** default bounce 1.2 Hz / 1.2 % -> `calm` 0.4 Hz / 1.8 % (`IDLE_DIP` 0.012 -> 0.018). 1.2 Hz stays as `lively` (1.4 %) for excited characters only.
- **Second layer:** slow weight shift (`tilt`, +-1.5 deg, period ~8.3 s) and head tilt (`headTilt`, +-1.5 deg, ~6.6 s), periods = whole bounces + 0.30..0.65 so they never line up with the bounce or each other; phase per character. `SideOpts.sway` (new) does the same lean in the side view.
- **Actions:** `act` = `stand` | `listen` (head toward the speaker, nods via new `FrontOpts.nod` / `SideOpts.nod`, eyes on the speaker) | `wait` (bigger shifts, glances).
- **Uniform:** `stand` and `sit` are treated the same everywhere. Bridge example: the soldiers standing after the snap (lively), sitting in the water, the bank crowd (lively while cheering, kids always) and the officer now all go through `withIdle`; before, only `stand` had idle and the water sitters froze. Room example: mom listens, the kid is lively, the clerk and boss wait at night.
- **No silent freezing:** a `stand` / `sit` card without idle and without `still: true` prints a console warning from `person()`.
- Docs: SKILL.md (Idle and actions), docs/story-layer.md (Motion), docs/outline.md section 4 (temper + action per beat).
- Not in this kit: `motion.ts` / `act()` (80 actions list). Nothing here has them; the action layer is `cast.ts` per story plus `idle.ts`.

## Tone map
- All four presets (`day`, `golden`, `indoor`, `night`) now use `tone: "NEUTRAL"` instead of `"AGX"`. Measured on bridge and room stills: mean saturation 0.31 -> 0.48 (references 0.41-0.47), highlights p99 0.80 -> 0.94 (references 0.84-0.98). AgX desaturated the world and compressed the highlights; the characters (flat cards) were not affected, so the world looked matte next to them.
- `main.js` reads the tone map from the `day` preset only, so one tone map is used for the whole video (all presets are NEUTRAL now). `AGX` and `ACES` stay selectable in `RealPreset.tone`; AgX with `finish.sat` 1.4 gave 0.37 mean saturation (still low).
- Watch: golden is warm and strong (sat 0.75), bright lamps and windows in rooms can clip; lower `exposure`, `bloom.intensity` or `finish.sat` per preset if a shot needs it.

## three.js update (r174 -> r187)
- **Vendored:** three r187 (`three.module.js`, `three.core.js`), postprocessing 6.37.0 -> 6.39.6, n8ao stays 2.1.0 (already latest). `jsm/` loaders/utils refreshed from three r187: GLTFLoader, EXRLoader, Sky, Pass, BufferGeometryUtils, fflate.
- **New in `jsm/`:** `loaders/HDRLoader.js` (replaces `RGBELoader`, deprecated since r180; `engine/real.ts` now uses `HDRLoader` for the `.hdr` fallback) and `utils/SkeletonUtils.js` (GLTFLoader now imports it).
- **`engine/main.js`:** `PCFSoftShadowMap` was removed in r18x (warned and fell back to PCF); now `PCFShadowMap` explicitly.
- **Peer range:** postprocessing 6.39.6 supports three `>= 0.168 < 0.188`, so r187 is the newest it accepts. Do not go to r188+ until postprocessing raises that limit.
- **Sky fix (found after the first r187 build):** r18x `Sky.js` is a different shader (LUT based, own clouds, no `gl_FragColor = vec4( retColor, 1.0 )`). The `.replace()` patch in `makeSky()` (uSkyK / uSkyTint) silently matched nothing, so the day sky came out white-grey with no blue. Fix: the r174 Sky.js is kept as `vendor/jsm/objects/SkyPreetham.js` and `engine/real.ts` imports it; the r187 `Sky.js` was removed from `vendor/`. A r187 sky would need its own preset tuning (cloud uniforms, no k/tint).
- **Shader patch audit:** every `.replace("...")` string in `engine/` and `example/` (shade.ts, cardshade.ts, real.ts, bridge/world.ts) and every `#include <chunk>` was checked against the r187 sources: all match. Re-run this check after any future three.js bump, because a miss does not throw.
- **Checked:** `room` frame 100 (same wardrobe seed): mean pixel difference 1.8/255 vs r174. `bridge` frame 200: sky, clouds and colours match r174 again (mean difference 5.5/255, clouds drift differs slightly). Outfits depend on the project folder name, so compare renders from folders with the same name. Sky areas are not in the `room` shots: compare a `bridge` frame too.
- Not tested: full video render, `#toon` look, audio.

## Quaternius assets (nature + downtown city) -> v7
- **New assets:** `assets/quaternius/nature` (68 models) and `assets/quaternius/city` (153 pieces), CC0, textures downscaled to 1024 px (116 MB of textures -> 9 MB, whole kit +35 MB), and 9 photo PBR sets in `assets/pbr` (brick, concrete, asphalt, dirt, slate, metalconcrete, trim, marble, ornament). `tools/convert_quaternius.py` rebuilds them from the original zips (or the full PRO / SOURCE kits).
- **Bridge:** the procedural lollipop trees (`addVeg`) are replaced by Quaternius CommonTree / Pine models (cheap variants for the 170+ background trees), a pine and tree forest on the 8 hills (hill greens made natural), meadow undergrowth (grass, ferns, clover) on both banks, flowering bushes, a bush hedge, rocks, stepping stones and mushrooms in the park; `toLambert` keeps the normal maps (bark, rocks). Lanterns, stalls, cart, windmill, canoe and lilies stay Kenney (no free Quaternius equivalent).
- **New example `city`** (`bash tools/setup.sh <dir> city`): a downtown street (4-lane street + sidewalks, 3 complete buildings in two rows, bollards, planters, manholes, crosswalk, street trees), three shots: day wide, day close, golden hour, two characters from the `street` wardrobe. 9 s, ~24 s/frame.
- **Notes:** Quaternius vertex colours are masks (set `vertexColors = false`); the city asphalt albedo is lifted x1.9; `PBR` sets are available but no example requests a role yet.
- Not tested: full video render of the bridge / city, `#toon` look on the new props, audio. Missing in the free kits: vehicles, interior furniture, lamps / benches / signs, terrain textures.

## Kenney removed (v8)
- `assets/kenney/` (26 GLBs, colormap, licences) is deleted, `setup.sh` no longer copies `web/kenney/`, `world.ts` no longer loads it.
- **Built in code** (`example/bridge/props.ts`, one `PropDef` each): street lantern (iron post, lit glass, pyramid cap), market stalls red and green (posts, counter, striped awning with scalloped hem, fruit crates), bench, hand cart (wheels with spokes, canvas hood, tipped handles), windmill (tapered octagonal tower, brick foot, conical cap, four lattice sails), canoe (lofted hull, thwarts, paddle) and lily pads (some with a flower). Materials come from `lam()`, so the real look gives them PBR and the toon look the two-tone shading.
- The procedural cartoon trees / bushes / hedge code of `build.ts` (`addVeg` and helpers, 100+ lines, unused since the Quaternius trees) is removed; the painted banner stays.
- `prop()` keeps the sight-line filter: the windmill (98, 72) sits on a story camera's line and is not drawn in the story (it was filtered before too); `kitClone()` (FOREGROUND objects) builds hand-made props directly.
- Docs: `docs/assets.md`, `render.md`, `ci.md`, `README.md`, `SKILL.md`, `LICENSES.md`, `ci/unzip.yml` no longer mention the Kenney files.

## Review fixes (v8)
- **Room wall / ceiling mottling:** it came from the N8AO denoiser (gone with `#noao`), not from the textures. `engine/main.js`: `denoiseSamples` 4 -> 8, `denoiseRadius` 10 -> 12, `denoiseIterations` 1 -> 2. Walls are clean in room frame 100; cost is small (AO stays half resolution, 8 AO samples).
- **`tools/setup.sh`:** an unknown example name now stops before anything is copied and lists the examples (it used to fail halfway).
- **Docs:** `setup.sh` comment and `docs/interiors.md` list `city`; `docs/story-layer.md` no longer says only `day` and `golden` presets exist.
- Not changed: the hard dark facets on the room sofa stay with AO off, so they are not AO; most likely the sun's shadow through the window (not verified).

## City example: empty end of the street (v8 review)
- **Problem:** in shot 1 (camera looks along the street) the right part of the frame was bare sky and a flat ground horizon: the street stopped at x = +-81, the building rows at x = -52 / about +67, and the skyline behind them at -70..+98.
- **Fix** (`example/city/build.ts`): street 520 m long (x = -261..261); both building rows continue to +-250 m with a cycling Large / Medium / Small sequence (`fill()`, the original first buildings stay where they were); street trees out to +-143 m; skyline behind the rows from x = -150 to +270. The far end of the street now fades into the fog.
- **Cost kept low:** `put()` has a new `cast` argument; pieces beyond about 90 m (buildings) / 70 m (trees) and the skyline do not cast shadows (the sun's shadow box is only ~120 m wide). Measured 37 s/frame (frames 0 and 230) vs about 39 s before; without this the same scene took 64 s/frame.
- Note: the random street trees near the camera are picked in a different order than before (more trees are placed, so the sequence of `rng` calls changed).

## Visual modes (v9)
- **New `engine/modes.ts`** (copied by `setup.sh`) + **`docs/visual-modes.md`**: six optional per-shot modes declared as `export const MODES: ModeSpec[]` in `story.ts`: `CUTAWAY` (clipping plane + flat cap on closed meshes, `hide` for dollhouse rooms, characters are never cut), `MICRO_FLOW` (gas, dust, water, air, electric current, cracks: camera-facing quads / ribbons, pure functions of the frame), `HIGHLIGHT` (full-res MSAA mask pass, neon contour + glow, desaturated dimmed background, depth-correct occlusion, thin 3D arrows), `PERCEPTION_FX` (weak / panic / suffocate / dizzy / cold / faint, Indonesian aliases, heartbeat / breathing pulse), `SCALE` (silhouettes + `scaleCam()`), `HUD_TIMELAPSE` (top-corner HUD: clock, timer, bar, gauge, readout; `lapse()`, `lapseSun()`, `clockText()` helpers).
- **`engine/main.js`:** imports `modes.js`; per slot a `ModeRig` (only if `MODES` exists), screen pass added after the tail pass only when HIGHLIGHT / PERCEPTION_FX are used, `drawHud` before the flash, flag `#nomodes`. Stories without `MODES` render exactly as before (checked: room frame).
- **Docs:** SKILL.md (rule + file table + flow), README, outline.md (shot-plan column + trigger pass), story-layer.md, render.md, look.md.
- **Example:** `example/modes` (overlay on `room` via a `BASE` file; `setup.sh` copies the base example first) with a sampler list using all six modes; `example/room/build.ts` now names `sofa`, `mug`, `desk1`, `desk2`, `monitor1` (`nm()`).
- **Tested** (room frames 40 / 130 / 225 / 320, 1 CPU, 5-11 s/frame): HIGHLIGHT + arrow, dust, panic + gas, desk cutaway with sweep, HUD clock + bar, silhouettes, electric arc, water, air, crack, `#nomodes`.
- **Not tested:** the `#toon` look with modes, CUTAWAY on Quaternius GLB models and `hide`-only cutaways, HUD gauge / timer / readout, a full video render, SCALE on a tall building (only the silhouette and the `scaleCam` maths).

## Staging, camera jobs, mechanism beat; in-scene graphics removed
- **In-scene graphics removed** (`docs/in-scene-graphics.md` and every rule that pointed to it). The six visual modes are the only explainer layer.
- **Gestures and held items** (`engine/toon.ts`): `FrontOpts.gesture` (`point`, `reach`, `hold`, `type`, `cross`, `handsUp`, `shrug`), `gk`, `item` (`paper`, `phone`, `mug`, `box`), `reaction`, `act`. `bodySide` (walk, side view) is unchanged.
- **`engine/staging.ts`:** `turnToward()` (view + facing toward a target as seen from the camera) and `warnStaging()` (console warning for a card that faces the lens and does nothing). `idle.ts`: `withIdle` records the act in `FrontOpts.act`.
- **Docs:** new `docs/staging.md` (action vocabulary, turning rules, six camera jobs, mandatory mechanism beat, pre-render check); SKILL.md rules "Staging", "The camera has a job", "mechanism beat is mandatory"; outline shot plan gets "camera job" and "faces + gesture" columns; visual-modes allows 2-3 consecutive mode shots in the mechanism beat.
- **`example/room`:** every figure turns and acts (point / hold phone / reach + paper / type / cross / handsUp).
- **Camera kit `engine/camera.ts` + `docs/camera.md`:** free 3D moves (`orbit`, `path` on a Catmull-Rom spline, `move`, `crane`, `track`, `dollyZoom`), bezier / named easing, the reference grammar moved out of the bridge example (`pushK`, `dolly`, `zoom`, `rolled`, `runKeys`, `keyEnd`), `withKicks`, `keepInside` (lens stays in the room, warns once), and one preset per camera job (`establish`, `action`, `insert`, `reaction`, `mechanism`, `payoff`). `example/room` uses all of them (four shots, ten keys) and `world.ts` now applies `cam.rotateZ(roll)`.
- **Old camera code removed:** the bridge example's local `glide` / `mix` / `run` / `pushK` / `dolly` / `zoom` / `rolled` / `kickAt` are gone (imported from `engine/camera.ts`; the shots' `CAMS` data and `KICKS` stay), and the city and modes examples' hand-written `p0`/`p1` interpolation is now `move()`. Camera output was compared frame by frame against the previous code (bridge 2315, city 320, modes 430 frames): identical.
- **`turnToward()`** now decides by the angle between the gaze and the lens (front < 22 deg, otherwise 3/4 toward the target; `back` only with `allowBack: true`), so the view follows a moving camera. Not done: motion blur for whip pans.
- **Shot lengths follow the story:** new `tools/shots.py` turns the word timings into shot boundaries (cuts at sentence ends, commas, pivot phrases, picture words, long-phrase splits; 1.2-5.0 s, longer after the pivot, short hook, tail after the last word, varied rhythm, cut 2 frames before the word) and writes `work/shots.md` + `work/shots.json`; rules in `docs/staging.md` section 5 (hand adjustments per camera job, gaze direction across cuts, transitions).
- **Camera framing before cutting:** `shots.py` now proposes FEW shot cuts (`--cut-cost`, `--min 2.0 --max 8.0 --target 5.0`) and lists camera reframes inside each shot (`work/shots.md`: key frame, duration, the word it arrives before, job, move); `docs/camera.md` gains a framing vocabulary table and the rule that a reframe can be as large as the screen when the glide is slow enough (dur >= 0.075 x px, up to ~60 f); `engine/camera.ts` gains `pan()` and `reveal()`; `docs/staging.md` section 5 rewritten (cut only for place / time change, pivot, payoff, reaction).

## XRAY, LABEL, MOTION_BLUR (from the Segment-Zero style reference: hologram wagon, "PAID" tag, whip blur)
- **`XRAY` mode:** named objects turn into a translucent cyan Fresnel hologram (rim, edge lines, scan shimmer), generated glowing crates (`fill`, stacking up over `fillIn` frames) or your own named objects (`inside`, emissive boost) show through, optional scan gate (`scan`). Materials are swapped while the mode is on and restored after; characters are skipped.
- **`LABEL` mode:** a pill tag (icons coin / check / cross / warn / alert / bolt / drop / lock, text or a counting `value`) floating over a world point or the top of a named object, pops in with overshoot, scales with perspective, optional `occlude`.
- **`MOTION_BLUR` (camera effect):** depth-reprojection blur from the real camera motion: `ModeRig` re-evaluates story.ts `camAt` at `f - shutter / 2` and `f + shutter / 2` (clamped to the shot) and blurs per pixel; self-skips under 1.5 px of motion. `main.js` passes `STORY.camAt` and adds `rig.passes` (blur, then the HIGHLIGHT / PERCEPTION_FX pass). The rule "fast moves have no motion blur" is gone from `docs/camera.md`, which gets a "Whip" section.
- **`modes` sampler** has a fifth shot (hologram desk with crates and scan gate, two tags, a counting tag, a whip with blur) and a `LEAK` tag in shot 2. `tools/shots.py` prints a whip + `MOTION_BLUR` option under each pivot key.
- Docs: `docs/visual-modes.md` (table, rules, trigger rows, sections 7-9), `docs/camera.md`, SKILL.md, README.
- Limits: blur follows the camera only (self-moving objects are not blurred); XRAY on merged `Batch` meshes still swaps the whole batch; LABEL text uses the browser's sans font.

## timing.py: loud failures (two reported bugs, both reproduced)
- **Silent audio crashed `align()`** with `ZeroDivisionError` (`rate = tot_syl / tot_dur`, no speech segments). Now: `ERROR: no speech found ...`, exit 3.
- **More script phrases than the audio can hold failed silently:** the DP returned cost 1e9 with an empty plan, `words.json` was written EMPTY and the run reported success. Now `align()` raises when no plan exists (message: phrase count, segment count, the feasible range, how to tune), nothing is written, exit 3. A finite but poor fit (cost > 2 per phrase; clean reads measure < 0.1) prints `WARNING: poor fit`.
- Also fixed: a missing or unreadable audio file died with `ValueError: could not convert string to float: ''` (now `audio file not found` / `ffprobe could not read ...`); an empty `words.json` is never written; `shots.py` refuses an empty `words.json`; phrases with no syllables count as 1 so the rate never divides by zero.
- New flags `--db` (silence threshold) and `--gap` (shortest splitting pause) for `timing.py`.
- Not covered: the silence-align fallback is a heuristic (syllable counts vs pause lengths); with faster-whisper installed the words come from the speech itself and this path is not used.

## Quieter music bed
- `audio/mix.py`: new `MUSIC_OFFSET_DB = -4.0` added to every section target (`_MUSIC_BASE` -> `MUSIC_TARGET`): the bed is now -13.5..-16 LU under the voice instead of -9.5..-12. One number changes the whole bed. Ducking (-3 dB under speech) and rides are unchanged. Docs updated (`docs/audio.md`, SKILL.md, README, `audio/README.md`). Not re-rendered: needs a voice track.

## Reference study: camera + character style (v10)
Source: five short videos studied for camera language only (optical flow per frame, cut and whip detection, character sequences); no characters, marks or names are copied.
- **Finding:** the reference is chained continuous takes, not a cut sequence: slow glides inside a take, a 9-17 frame whip as the bridge to the next take, low worm's-eye angles for the strong beats, huge faces for reactions, depth of field with a blurred foreground object.
- **Camera (`engine/camera.ts`):** `whip()` (key + MOTION_BLUR spec), `whipBridge()` (a cut hidden inside a whip pan, with the two blur specs), `yawed()`, `low()`, `closeup()`, `WHIP_EASE`.
- **`tools/shots.py --style flow`:** longer takes, higher cut cost, more reframes, whip bridges printed at every shot boundary, a warning above one whip per 3 s. Explicit flags still override the style; the default style is unchanged.
- **Depth of field per shot:** `ShotDef.dof` (bokeh scale) in all four example stories; `engine/main.js` creates the pass when any shot asks for it and switches it off on the others. `#dof` still means every shot.
- **LABEL `style: "plain"`:** a glowing number or word with a dark outline, no pill.
- **Characters (`engine/toon.ts`):** expressions `smug`, `smug_grin`, `scheme`, `squint`, `deadpan`; hats `boater` and `peaked`; `Outfit.glasses`, `Outfit.stripe` (pinstripe); gestures `toFace` (hand at the mouth / chin, drawn after the head) and `lean`; hand items `pipe`, `cane`, `tool`.
- **Motion (`engine/idle.ts`):** acts `laugh` (3.4 Hz body bounce, leaning back, head rocking) and `think` (hand to the chin, head cocked); `warnStaging` counts both as actions.
- `example/modes` now builds its whip with `whip()` and uses `dof`, a plain LABEL.
- Limits: head pitch (nodding up / down) is not drawn (the card rig only rotates the head); the reference's narration timing was not measured; the camera numbers come from optical flow, not a measured lens.

## Reference study, the three open limits
- **Head pitch (new):** `FrontOpts.pitch` / `SideOpts.pitch` -1..1 (chin up .. chin down). The face (eyes, brows, mouth, moustache, glasses, nose tick, eyepatch) slides up to 12.5 units inside the head outline (`Pen.pitch`, same idea as `Pen.yaw`) and the hat rides 5.5 units with it. Works in front, 3/4 and side view. `idlePose()` returns `pitch` (0.25 steps) for the acts listen (chin dips with each nod), wait (glance up), laugh (chin up, shaking), think (up or down by character); the plain stand act stays 0, so nothing changes for existing stories.
- **Narration sync measured:** OCR of the word-by-word captions of the five references (about 700 words) against their cuts and whips. Result: in general NOT locked to words (54-60 % within 3 frames vs 55 % for random times); locked at the pivot word ("See,", about 5.8 s): the whip peak lands 0-8 frames after the word starts (median +2). `shots.py` now prints that timing in its pivot whip line (`whip({ f: onset - 4, dur: 12 })`).
- **Lens measured:** vertical fov from vanishing points, 38 consistent triplets: median 46 deg (90 % CI 41-51, quartiles 36-54, 13-62 overall). The presets are inside that range; `closeup()` default fov 30 -> 28.
- **New `tools/refstudy/`:** the scripts that produced these numbers (`analyze.py`, `cuts.py`, `moves.py`, `caps.py`, `sync.py`, `lens.py`) + a README, to study the next reference the same way.
- Limits left: the vanishing-point method qualified only 38 of about 800 sampled frames (most from two videos), so treat 46 as +-5 degrees; caption OCR text is noisy (only its timing is used); head pitch is a slide of the face, not a 3D turn (no chin or neck redraw).

## Figures no longer cut by props (v12)
Report: objects looked as if they went through each other; seated figures sat "inside" the bench; characters cut by walls, tables and chairs. Cause: a card is a flat plane, so anything that crosses its plane cuts it in the depth test, and the sit pose had no seat height, so on a bench of another height the pelvis sank into the seat.
- **Depth push (`engine/cardshade.ts`):** the card's depth moves toward the camera by `Place.push` metres (default 0.3 x scale standing, 0.5 x scale seated, `pushOf()`, `setPush()`); x, y and size are unchanged. City, room and bridge worlds set it per card. Verified on a test bench and bicycle: before, the plank cut the sitter and the frame cut the standing figure; after, both are drawn whole. In the room example the figure that used to sink behind the sofa cushion now sits in front of it.
- **`FrontOpts.seat` (`engine/toon.ts`):** world metres of the seat surface; the pelvis is drawn at that height and the legs reach the floor; card y on the floor; `withSeat(fo, scale)` in `person()` of all three examples. Unset = the old pose, so existing stories do not change.
- **Lint `engine/overlap.ts`:** URL hash `#overlap` prints `OVERLAP card "x" is inside <prop> ...` with the distance to slide the card, per card and prop once. `docs/staging.md` has the layout rules; `docs/render.md` the command.
- Limits: the lint sees ordinary meshes up to 6 m (not floors, walls, merged batches); the push hides props within its distance, so a prop that truly stands in front of a figure by less than 0.3 m must use `push: 0`; sideways clipping against a wall that crosses the plane at an angle is reported by the lint but not hidden.


Lint tuning (v12): slivers are ignored (under 4 cm in depth or 120 cm2 in the card plane); `mesh.userData.soft = true` marks props a figure may sink into on purpose. The built-in examples still print a few lines (city `tree026`, modes boxes and spheres): those are scenery placed by the examples, shown on purpose as a demonstration of the report, not errors in the render.

## v14 (replaces v13)
- 3/4 view heads (`view: "threeQuarter"`) had a teardrop chin (jaw exponent 1.9 plus the full egg taper). The first fix (v13) overshot to a wide, boxy jaw. Now the 3/4 jaw is the front jaw only slightly softer (exponent preset - 0.1) with 60 % of the egg taper: a natural rounded chin. Front, back and profile heads are unchanged (`cs/sheet.html?p=v` draws the 3/4 and profile heads for every head shape).


---

# v15: gaya karakter ilustratif 2D (studi video referensi)

File yang berubah: `engine/toon.ts`, `engine/wardrobe.ts`, `SKILL.md`, catatan ini, dan `tools/charsheet/` (uji gambar karakter).

## Gaya gambar (toon.ts)
- **Garis**: INK `#120c18`, tebal 6.4u (dulu 5u), rasio tebal/tipis 0.3. Semua knob ada di `V15`.
- **Bayangan cel**: `Pen.cel()` = bulan sabit bayangan bertepi tegas + rim light tipis; dipanggil otomatis oleh `shadedFill()` (kepala, topi, rambut) dan `celOver()` (badan).
- **Kepala**: preset baru `sz` (default), `szRound`, `szSquare`, `szOval`: hampir bulat, rahang penuh, kepala selebar torso. `ref/round/oval/wide/long` tetap ada.
- **Badan**: kepala lebih besar (`a` 126), torso pir (egg 0.16), torso 1.1 HH, kaki 1.14 HH, `LIMB_K` 1.1.
- **Detail**: bayangan dagu di dada, bayangan lidah topi/poni di dahi, goresan lipatan kain, lencana dada `Outfit.emblem` + `emblemTri`, alis lebih tebal, kantung mata tipis.

## Rambut pria vs wanita (`Outfit.gender`)
- `Outfit.gender` = `"f"` | `"m"`; `makeOutfit(theme, role, seed, salt, gender?)` dan `makeCast(theme, roles, seed, genders?)` menerima gender per peran. Dikosongkan = acak 50:50 dari seed.
- **Wanita** (`WOMEN_CUTS`): `long` (panjang jatuh ke bahu, poni miring), `bob` (sebahu-dagu, poni lurus), `ponytail` (kuncir kuda + ikat rambut), `bun` (sanggul di atas kepala), `pigtails` (kuncir dua). Anak perempuan: `pigtails`/`bob`/`ponytail`/`bun`. Wanita bertopi/helm tetap punya rambut di belakang kepala (tanpa `bun`).
- **Pria** (`CUTS`): `bowl fluffy swept crop tufts slick buzz curly sidebald`.
- `Outfit.hairTie` = warna ikat rambut / pita sanggul. Kumis hanya untuk pria.
- Gambar: `hairBack()` menggambar massa rambut di belakang kepala (depan, 3/4, belakang, samping); poni dan sanggul dari `hairCutDraw` / `hairCutSide`. Tepi rambut dihaluskan (`smoothClosed`).

## Rambut (`HairCut`, model dasar)
`slick` (disisir ke belakang, mengkilap), `buzz` (cepak dengan bintik), `curly` (keriting), `sidebald` (botak, rambut hanya di samping; dari belakang kepala polos). Lama: `bowl fluffy swept crop tufts`.

## Aksesori
- Topi: `helmet` (helm baja), `flatcap` (topi pet masinis), `headset` (topi kru tank + headphone). Warna dari `Outfit.cap`; pita/ear-cup dari `hatCol`.
- `Outfit.goggles` (kacamata pilot di dahi, warna bingkai), `Outfit.monocle`, `Outfit.mustacheCurl` (kumis melengkung; butuh `moustache`).

## Outfit (`Outfit.style`)
`uniform` (kerah tegak, dua saku berpenutup, tanda pangkat bahu, sabuk), `railway` (mantel dua baris kancing emas, rompi, dasi kupu-kupu, rantai jam), `flight` (jaket kulit, kerah bulu, ritsleting, saku miring).

## Wardrobe
Tema baru `military` dan `railway` (peran boss/worker/adult/elder/kid) di `LOOKS`. `makeOutfit` kini mengisi `cap` untuk semua topi non-rambut, plus `hatCol`, `goggles`, `emblem`, `moustache`, `monocle`. `SHAPES` dan `CUTS` memakai set baru, jadi tampilan cast video lama dengan seed yang sama akan berubah.

## Gaya jalan samping (`bodySide`, mode `march`)
- Masalah: langkah 370 unit lebih panjang dari kaki (±297 unit), jadi kaki terbuka ±38° ke tiap sisi. Sekarang `WALK_STEP = 0.55` (langkah 0.44 m, kaki ±20°).
- Dibuat lucu: lantunan badan ekstra di tengah tumpuan (`WALK_BOUNCE`), telapak kaki bergulir (tumit -> rata -> ujung jari), angkat kaki rendah dan ringan, ayunan lengan ±36°, condong ke depan 5° ± 2.5°, kepala mengangguk kecil tiap langkah. Pergantian fase tumpuan/ayun kontinu (tanpa lompatan).
- **Penting untuk cast.ts**: kaki hanya menempel di lantai jika kecepatan jalan = panjang langkah x frekuensi langkah. Dengan langkah 0.44 m: 2 langkah/dtk = 0.88 m/dtk, 2.5 langkah/dtk = 1.1 m/dtk (dulu 0.8 m x 2 = 1.6 m/dtk). Turunkan kecepatan jalan di cast.ts atau naikkan frekuensi `phase`; atau set `WALK_STEP = 1` untuk langkah lama.

## Kembali ke gaya lama
`V15.cel = 0`, `V15.rimA = 0`, `V15.ow = 5`, `V15.k = 0.45`, INK `#241726`, `LIMB_K` 1.25, `BUILD` adult `{ a: 118, torso: 1.1, legs: 1.4, tw: 0.8 }`, dan `SHAPES` / `CUTS` di wardrobe.ts ke daftar lama.


---

# v16: karakter aktif, kamera mengikuti dan berpindah sudut sesuai narasi

**Masalah (laporan: "kenapa masih ada karakter yang terlihat diam di depan kamera").** Di v15 setiap karakter adalah satu kartu dengan SATU pose (`gesture` / `item`) yang dipegang selama satu shot penuh, di satu titik tetap, ditambah idle napas 1,5 derajat. Itu terlihat seperti orang berpose. Kamera ditulis tangan per shot dan menunjuk titik dunia tetap, jadi tidak tahu ke mana karakter pergi. Aturan v15 ("setiap figur punya aksi") lolos dengan satu pose statis karena `warnStaging` hanya memeriksa ada tidaknya `gesture`, bukan apakah gerakannya berubah.

## Yang baru
| File | Isi |
|---|---|
| `engine/action.ts` | Koreografi: `actor(name, start, {seated, scale}).act(gesture, frames, opts).walk(to).run(to).sit().rise()`. Setiap frame menghasilkan `Pose` (posisi, arah jalan, fase langkah yang menempel ke lantai, tinggi lompat, tinggi kursi, gesture yang BERGERAK). Gesture punya gerak bawaan (`point` menusuk, `reach` keluar-tahan-kembali, `type` siklus, `handsUp` / `shrug` berdenyut, `clap`, `swing`). Fungsi murni tanpa THREE, jadi jalan juga di node. Berisi `audit()`. |
| `engine/figure.ts` | `figure(pose, camPos, t, i)` memilih gambar dari posisi kamera: jalan melintasi layar = tampak samping (`bodySide`, `Place.mirror`), mendekat = 3/4, menjauh = punggung, berdiri/duduk menghadap titik tujuan (`face`). Menghadap lensa hanya untuk `face: "cam"`. |
| `engine/coverage.ts` | Kamera yang mengikuti aktor: `wide`, `follow`, `profile`, `lead`, `over`, `two`, `close`, `pov`, `low`, `high`, `orbit`; `coverage(cues)` menjadi key kamera, `checkCoverage()` memperingatkan sudut kembar berurutan dan jalan yang diliput kamera statis. |
| `tools/acts.py` | Membaca narasi (`words.json`, `phrases.json`), mendeteksi kata kerja aksi (Indonesia dan Inggris), menulis `work/acts.md`: frame mulai, beat koreografi, sudut kamera yang cocok (tidak pernah sama dua kali berturut-turut), dan baris INVENT untuk kalimat tanpa kata kerja. |
| `tools/motion.mjs` | Pemeriksa "siapa yang diam": per karakter dan shot, persen frame di mana TUBUH bergerak, jeda diam terpanjang, jarak jalan; gagal (exit 1) bila ada yang diam > 1 detik, aktif < 80 %, atau jalan terlalu cepat (kaki meluncur) / terlalu lambat. Tanpa browser, satu detik. |
| `engine/toon.ts` | Gesture baru `clap`, `carry`, `swing`; benda `broom`, `bag`; gesture sekarang juga jalan saat `march` / `stroll` (bawa kotak sambil jalan); `SideOpts.carry` dan `SideOpts.armUp` (bawa barang / angkat tangan saat berjalan tampak samping). |
| `example/room/` | `choreo.ts` baru (4 scene: ibu masuk membawa belanjaan, anak melompat lalu berlari menyerahkan HP, ibu menyapu sementara anak mengangkut kotak, bos membawa kertas, juru tulis kaget dan berlari mengitari meja). `cast.ts` / `story.ts` / `world.ts` dipasang ke koreografi dan `coverage()`; 24 detik, 4 shot. `world.ts` menerapkan `Place.mirror`. |
| Dokumen | `docs/staging.md` bagian 6, `docs/camera.md` "Coverage", `docs/outline.md` (sel "aksi per beat" = 2-4 beat), `SKILL.md` (aturan baru + langkah `acts.py` dan `motion.mjs` dalam alur kerja). |

## Alur kerja baru
1. `timing.py` -> `python3 acts.py` -> baca `work/acts.md` (apa yang dilakukan tiap orang pada tiap kata kerja, dan sudut kameranya).
2. Tulis `src/choreo.ts` (frame lokal per shot, `SCENES` + `sceneOfShot`), pasang `figure()` di `cast.ts`, tulis kamera dengan `coverage()` (frame absolut, `track.shift(shot.a)`).
3. `node build.mjs .` -> `node motion.mjs .` (harus lolos) -> stills -> contact sheet.

## Catatan
- Contoh `bridge` dan `city` belum memakai koreografi (`motion.mjs` memberi tahu); untuk cerita baru salin `example/room/choreo.ts`.
- Pose duduk memakai `seat` dalam meter dunia (0,45 m untuk sofa / kursi kantor). Transisi duduk-berdiri adalah 12 frame lipatan lutut; periksa di still bila tinggi kursinya lain.
- Kamera `follow` / `profile` / `lead` bisa keluar ruangan; mesin menjepit dan memberi peringatan `left the room`: ubah `side`, `dist`, atau `pos`.


---

# v17: fast multi-angle & smooth cut (KINETIC CONTINUITY) + anti-static action

**Brief.** "PRESET KAMERA FAST MULTI-ANGLE & SMOOTH CUT (YOUTUBE SHORTS 9:16)" and "ATURAN AKSI & INTERAKSI KARAKTER (ANTI-STATIS)". v16 planned long takes with rare cuts (`shots.py` 2-8 s, reframes inside a shot) and checked only that bodies move. v17 makes the opposite rhythm the default: a new angle every 1.5-3 s, with every cut hidden in momentum, and a stricter definition of "the character is acting".

## What changed
| File | Change |
|---|---|
| `engine/cutcraft.ts` (new) | `microDrift` (2-5 % push + float, never a static lens), `driftShare` (measures it), `screenOf` / `lockEye` / `EYE_SPOT` (eye-trace lock at upper centre, x 0.5 y 0.38), `checkCut` / `checkCuts` (30-degree rule or >= 1.6x size, eye-trace), `bodySpeed` / `cutOnAction` / `cutOnStillness` (cut at the peak of an action), `whipMatch` (5 + 5 f whip with blur, wraps `whipBridge`), `parallaxForeground`, `rotationAngle` (Hook -> Escalation -> Climax). |
| `engine/ease.ts` (new) | `FAST_IN_SLOW_OUT` = `[0.12, 0.9, 0.22, 1]`, `SLOW_IN_FAST_OUT`. |
| `engine/coverage.ts` | Four new angles: `punch` (Snap Punch-In, 7 f, fast-in / slow-out), `lock` (Action Tracking, no lag), `slide` (Parallax Slide: truck sideways, `travel`, `dur`), `kinetic` (Kinetic Orbit 30-60 deg + 12 % push). Per-angle default `dur` / `ease`; `slide`, `lock`, `kinetic` open with a hard cut. `camFor()` exported; `checkCoverage` accepts the new tracking angles for walks. |
| `tools/shots.py` | New default `--style multi`: shots 1.5-3 s (hook <= 2 s, no pivot extension), one angle per shot (Hook -> Escalation -> Climax, no equal neighbours), a cut type per cut (cut on action / whip-match at most every 3rd cut / cut on action to the reaction after `lock`), audio glue frame (`whoosh_at` = cut - 3 f) in `work/shots.md` and `shots.json` (`cuts`). `--style classic` = v16 default, `--style flow` unchanged. |
| `tools/acts.py` | New verbs map to the new angles (`punch`, `lock`, `slide`); every verb prints its three phases (anticipation -> peak -> follow-through) and the world's reaction; lints banned static phrases in `work/PLAN.md`, `work/script.txt`, `src/*.ts` (EN + ID); fixes "bukan" matching "buka". |
| `tools/motion.mjs` | Defaults 0.7 s still / 85 % active (were 1.0 / 80). New checks: `LEN` (warning outside 1.5-3 s), `PROP` (nobody touches anything), `PHASES` (fewer than 3 phases), `CUT` (cut on a held pose). |
| `tools/selftest.mjs` (new) | `node selftest.mjs .` after `node build.mjs .`: checks the cutcraft maths (no browser). `setup.sh` copies it. |
| Docs | `docs/camera.md` (new top section "Multi-angle & smooth cut"), `docs/staging.md` (section 5 rhythm, section 6 v17 additions, new section 7 banned phrases), `docs/audio.md` (J-cut + soft whoosh from `shots.json`), `docs/outline.md` (shot-plan columns), `SKILL.md` (two new rules, flow steps 3.1 / 3.3 / 3.4, file table). |

## Verified here (node 22, no browser)
- `engine/*.ts` build with `tools/build.mjs`; `node selftest.mjs` 12 / 12 pass; `node motion.mjs .` on `example/room` passes the stricter thresholds (4 `LEN` warnings, see below).
- `shots.py` on a synthetic 15 s Indonesian narration: 8 shots of 1.3-3.3 s, rotation `wide punch over kinetic two pov follow high`, whip-match every 3rd cut, whoosh at cut - 3 f.
- `acts.py` prints the three phases and flags "berdiri di depan kamera dan menjelaskan ke penonton".

## Not done / judge on stills
- **Nothing was rendered** (no browser here): the new angles are checked as numbers, not as pictures. Look at the first and last frame of every cut (`node render.mjs stills ...`): same eye spot, different angle.
- `example/room` is still v16 (4 shots of 6 s, so `motion.mjs` prints `LEN`); `bridge` and `city` have no choreography. To see the new rhythm run `shots.py` on a real voice-over and write the cues with the new angles.
- `slide` needs a real foreground prop at `parallaxForeground(cue)` in `world.ts`; without it there is little parallax.
- Thresholds (0.7 s, 85 %, 30 deg / 1.6x, eye tolerance 0.14, drift 2 %) are starting values.
- Whip-match blur: add the `blur` specs returned by `whipMatch()` to `MODES` (docs/camera.md "Whip").
- The voice is never re-timed: J-cut applies to SFX / whooshes only, because the cut already lands 3 frames before its word.


---

# v17.1: fixes to the v17 fast multi-angle preset (bugs found by review, contradictory rules unified)

Nothing was rendered (no browser here). Everything below that is a number was measured by running the built modules in node: `node selftest.mjs .` now has **41 tests** (v17: 12), all PASS.

## Bugs fixed
| bug | cause | fix |
|---|---|---|
| `lock` never glided: its 10 f and `FAST_IN_SLOW_OUT` were documented but never played | `lock` was in `CUTS_IN`; `runKeys` plays a `cut: true` key at once and ignores `dur` / `ease` | `lock` removed from `CUTS_IN` (`cut: true` on a cue still gives a hard cut); `coverage()` warns when a cue has `cut: true` AND a `dur` / `ease`. **Related finding:** a `punch` / `lock` that is the FIRST cue of a shot has nothing to glide from (the first key is the opening framing), so the doc example `coverage([{ angle: "punch" }])` never punched either. `checkCoverage` now says so; the doc and `shots.py` tell you to write the shot as two cues (setup, then punch / lock). New `coverageBlur(cues)` returns the MOTION_BLUR specs for the snaps that really play. |
| `motion.mjs` CUT check missed a shot that is still from frame 0 | `cutOnStillness` labelled the first still side "A side"; the B check only looked for "(B side)" | new `cutSides(A, endA, B)` measures the last 5 frames of A and the first 5 of B each on its own and says which side is still. Reproduced first with the original code (a track with `act(null, 40)` was labelled "A side" and passed). It also fixed a second artefact found on the way: a pose that appears on frame 0 looked like movement (one-sided steps inside the shot now). |
| `docs/camera.md` example used `driftKey`, `FOCUS`, `A()` that do not exist | never run | replaced by `example/room/multi.ts`, a real 4-shot plan; the doc block is copied from it and `selftest.mjs` builds and runs it (no warnings, empty `cutPlan`, 2 snap blurs). Writing it found two API gaps, fixed: `lockEdges()` (eye lock on the first / last 4 frames of a shot; the doc told you to "wrap the last key" with nothing to do it), and `checkCuts` measuring B's focus on both sides, which failed every cut between two subjects (now each side on its own focus; the 30-degree rule only for the same subject). |
| PROP counted `handsUp` with no object as touching an object | `INTERACT` held `handsUp`, `clap`, `toFace`; a `hammer` beat counted as nothing | `interactions()` in `engine/action.ts`: touch = item / carry / `reach`, `point`, `type`, `swing` / hammer. `handsUp`, `clap`, `shrug`, `cross`, `toFace`, `wave` without an item are not a touch. A shot with only full-body business (walk, run, hop, sit, rise) is a PROP warning (right when nothing can be touched), a shot with neither fails. |
| `lockEye` set only the height | it aimed the yaw at the focus, so x was 0.5 whatever `spot[0]` said, and a rolled lens (kick, payoff) was off in x (measured with the v17 code: spot x 0.35 -> got 0.500; roll 0.06 -> got 0.507) | pans and tilts by iteration, honours `spot` and `roll`: worst error 5e-8 of the frame over 594 random cases. `axes: "y"` keeps the old behaviour. |

## Contradictory rules, one rule each
| topic | before | now (where) |
|---|---|---|
| Whips | `shots.py`: every 3rd cut (20 cuts -> 6 whips); `camera.md`: "one or two per short"; flow warned above 1 per 3 s | one budget per style, in code (`WHIP_RULE`, `check_whips`) and `docs/camera.md` "Whip budget": multi = 1 per 15 s and 8 s apart, the pivot first (it was excluded before, although the docs name the pivot as the place for a whip); classic = at most 2, 15 s apart; flow = bridges, never closer than 4 s. `--whip-gap` overrides. |
| Camera speed | 18-40 f / 25 px per frame vs Snap Punch 7 f | `docs/camera.md` "Camera speed classes": glide / snap / creep. A snap (punch 7, lock 10, whips) is allowed above the glide limit only with MOTION_BLUR, a non-linear ease and one per shot. Pointers added in `story-layer.md` and `look.md`. |
| Reframe gap | "1.4 s between reframes" vs 1.5-3 s shots (flow code used 1.1 s) | per style: multi none (the cut changes the picture), classic 1.4 s, flow 1.1 s. |
| Visual modes | "1 per 2 shots" (= 1 per 10 s at v16's 5 s shots) | "about 1 per 10 s of film, never in two neighbouring shots", mechanism beat exempt: `visual-modes.md` (canonical), `SKILL.md`, `outline.md`, `staging.md`. |
| Shot length | `staging.md`: REACTION under 1.5 s, MECHANISM 2-4 s vs 1.5-3 s | table "Shot length by job" for `multi` and `classic` in `staging.md` section 5 (REACTION 1.5 s, MECHANISM 2-3 s or 2-3 mode shots). |
| Walking | v16 "a walker in every shot of 3 s or more" vs the v17 prop rule | v16 walker rule replaced; the prop rule covers it (a walk is a full-body fallback). `staging.md` section 6. |
| Thresholds | `staging.md` / `SKILL.md` still said 1 s / 80 % | 0.7 s / 85 % (what `motion.mjs` does since v17). |

## The one thing that was unverified: figure view during a 7-frame angle change
`figure.ts` picks front / 3/4 / side / back from the camera position of each frame. Simulated in node over 144 scenarios (3 figures x 8 setup angles x punch / lock x 3 start frames): the view flips 0 / 1 / 2 / 3 times in 65 / 53 / 24 / 2 cases, and 36 flips land in the slow tail of the glide (frame >= 4) where the lens is at 1-21 % of its peak speed, i.e. on an almost still image. New `viewCam(keys, f)` (`engine/camera.ts`): during a snap glide the view is taken from the camera 4 frames ahead. Same number of flips (65 -> 61 / 53 -> 54 / 24 -> 28 / 2 -> 1), slow-tail flips 36 -> 0, camera at 97 % of peak speed at a flip (was 19 %). Holding the END view instead was tried and rejected: for a walker it paired an end camera with an earlier pose and added a flip. Wired in `example/room` (`viewAt` in `story.ts`, used by `world.ts`; `example/modes` exports it too).
**Still not seen as a picture.** Look at stills on frames 0, 3, 6 and 10 of every punch / lock.

## Not done
- `example/room` is still the v16 camera plan (4 shots of 6 s: `motion.mjs` prints `LEN`); `multi.ts` is the v17 pattern.
- Thresholds (0.14 eye tolerance, 4 f look-ahead, whip gaps 15 / 8 / 4 s, 1 whip per 15 s) are starting values: judge them on stills.
- `bridge` and `city` have no choreography and no `viewAt`.


---

# v17.2: Roman kit, ported from the roman-v2 study onto the v15 character engine

Verified by `tsc --strict` on `toon.ts`, `wardrobe.ts`, `roman.ts` (0 errors, same as v17.1) and by rendering four character sheets in Chromium (front, 3/4, back, side march, sit, gestures, pitch; no console errors). The full `node build.mjs` / `render.mjs` pipeline was not run here (no project folder).

## What was sent, and what was done with it
| file | finding | action |
|---|---|---|
| `toon.ts` (909 lines) | the **pre-v15** construction (coloured skin, plum ink, no `hairCut`, `headShape`, views, gestures, idle, `WALK_STEP`, `LIMB_K`). `engine/toon.ts` has 1723 lines and every other engine file imports from it | **not swapped in** (it would break `wardrobe.ts`, `figure.ts`, `idle.ts`, `action.ts`, all examples). Kept untouched in `references/roman-v2/` |
| `roman.js` (front-only `romanFront`, written against that old file) | needs `lidOf`, old `headBlob`, `faceFront`, coloured skins | ported into the v15 engine (below); original in `references/roman-v2/` |

## Added
- `engine/toon.ts`: `Outfit` fields `armor`, `cape`, `toga`, `apron`, `fur`, `skirt`, `locks`, `brows`, `beardScale`, style `"roman"`; hats `galea`, `galea_old`, `crown` (through `hatOn`, so 3/4 yaw, tilt, profile and back work); `romanTorso` / `romanSkirt` / `romanShoulders` / `romanCape` (+ profile cape); held items `spear`, `scepter`, `shield`; expressions `snore`, `stubborn`; beard length. Exported `galeaDraw` for props.
- `engine/wardrobe.ts`: theme `roman` (roles staff / elder / boss / worker / adult-teen / kid, seeded colours, heads and hair); `checkOutfit` both ways.
- `engine/roman.ts`: `ROMAN` (nine fixed designs), `helmetCard`, `cobweb`, `fxZ`, `fxLeaf`, `fxDust`, `fxDrip`, `fxWood`.
- `docs/roman.md`, SKILL.md / README / `docs/story-layer.md` mentions.

## Changed from the study (to fit the skill rules)
Skin white and limbs black (the study used six skin tones); characters are normal `Outfit`s, so they walk, sit, turn and idle (the study was front-only and facing the lens); white brows are angled strokes (ellipses read as glasses); `headCenter()` of the study was dropped (v15 figures have no fixed head height).

## Known limits
Held `spear` / `scepter` / `shield` are not drawn in the side view; `cobweb` is a helper, not wired to the spear; the Roman kit has no `docs` example story yet.


---

# v17.3: garis tepi karakter standar (tidak tebal) + gradasi bayangan kepala yang natural

Diuji dengan lembar karakter (`tools/charsheet`, depan / 3/4 / samping / belakang / duduk / rambut dan topi) dan dengan render asli `node render.mjs` di proyek `room` (cahaya `indoor` dan `night`, seed kostum sama untuk sebelum / sesudah). `node selftest.mjs .` lulus.

## 1. Garis tepi (outline)
- `V15.ow` **6.4 -> 4.2** (`engine/toon.ts`). Semua garis kepala, rambut, topi, torso dan baju ikut karena memakai `ow`. Rasio tebal/tipis `V15.k` tetap 0.3.
- Alasan: laporan referensi (`references/reports/characters.md`) mengukur garis karakter 3.7-5 u; v15 menaikkannya ke 6.4 u, itu yang terlihat terlalu tebal.
- Mau tipis/tebal lain: ubah satu angka `V15.ow` (3.6 = tipis, 4.2 = standar, 5 = gaya v14).

## 2. Gradasi bayangan kepala (natural)
Penyebab tampilan kaku sebelumnya: (a) bulan sabit bayangan `Pen.cel()` bertepi keras, (b) rampa radial dengan area datar lalu langsung bayangan penuh di tepi jauh, (c) `brimShadow` (bayangan poni / lidah topi di dahi) berupa elips dengan tepi bawah tegas, (d) di shader kartu rampa gelap hanya linear kiri-kanan.
- `engine/toon.ts`
  - `shadedFill()` (kepala, rambut, topi): rampa radial dengan 24 stop yang dihaluskan (smoothstep), pusat cahaya 0.3 R ke arah matahari, inti terang sampai 0.34, bayangan maksimal 62 % di tepi jauh, sedikit cahaya pantul di tepi paling jauh.
  - `Pen.cel()` (pemanggilan bawaan dari `shadedFill`): 48 lapis bulan sabit dengan alfa kecil = satu penumbra halus (tanpa `ctx.filter`, jadi sama di semua browser, tanpa pita / banding). Rim light dibuat tipis dan lebih lebar.
  - `brimShadow()`: 40 elips yang tumbuh ke bawah = memudar halus, tanpa tepi bawah.
  - Knob baru di `V15`: `soft` (1 = lembut, 0 = cel keras v15), `softDepth` (jangkauan penumbra, 0.5 R), `softA` (alfa puncak, 0.62).
  - Badan (`celOver`, `gradFill`) tidak diubah: tetap gaya cel.
- `engine/cardshade.ts` (shader kartu): sisi gelap kepala sekarang mengikuti bola yang disinari (normal dari posisi di kartu, lambert yang dilebarkan) bukan rampa lurus kiri-kanan; matahari frontal hanya memberi gelap tipis di tepi. Batas atas gradasi kepala `0.4 -> 0.32` karena bayangan lukisan sekarang lebih menyebar. `customProgramCacheKey` tetap `card10` (tidak perlu diubah: shader dibangun ulang tiap muat).

## Kembali ke gaya lama
`V15.ow = 6.4`, `V15.soft = 0`, dan di `cardshade.ts` hapus blok `v17.3 head` serta kembalikan `0.32 -> 0.4`.

## Belum / catatan
- Garis kaki-tangan (`LIMB_K`, 5.8 u) tidak diubah; sekarang sedikit lebih tebal dari garis torso. Bilang kalau mau ikut ditipiskan.
- Efek `#toon` (pass tinta dunia) tidak disentuh; yang diubah hanya gambar karakter di kartu.


---

# v17.4: story-driven outfit details (roman.js's way, for every story) + cleanup

Verified: `tsc --strict` on `toon.ts`, `wardrobe.ts`, `roman.ts`, `outfits.ts` (0 errors); `node selftest.mjs .` (0 FAIL); real `setup.sh room` + `build.mjs` + `render.mjs` of six frames, and a four-view sheet (front / 3/4 / back / side) of all four room characters, no console errors.

## Why
v17.2 ported roman.js's detailed outfit construction, but only for the Roman theme (fixed `Outfit` fields). For any other story the outfit was theme colours only, and the room example's mom / son / boss / clerk got rendered as if they were the answer. Now an outfit is designed from the story, in layers, and the example cast says so.

## Added
- `engine/toon.ts`: `Outfit.details?: string[]` + `registerDetail(name, { behind, torso, over, head })` (types `Detail`, `BodyCtx`, `TorsoCtx`, `HeadCtx`). Four slots, called in every view (`bodyFront`: front, 3/4, back; `bodySide`), through `Pen`, so yaw, tilt, pitch and clipping work. Exported helpers `ellPts`, `curve`, `rrect`. Unregistered names warn once. Names are part of `outfitKey`, so no stale card.
- `example/room/outfits.ts`: the details of the room story (son: `backpack`, clerk: `badge` + `headset`, boss: `pocketSquare`, mother: `necklace`); `example/room/cast.ts` registers and lists them, and prints a warning while `EXAMPLE_CAST = true`.
- `docs/outfit-design.md` (method: cast table, three layers, slots, roman.js rules, checklist), `tools/detailsheet.html` (four-view check sheet), SKILL.md / README pointers.

## Removed
- `references/roman-v2/` (the v17.2 originals; nothing imported them) and `references/characters/scripts/heads2.py`.
- `CHANGES_v15 ... v17.3`: folded into this file, same text, in order.
- No Roman theme in the room example (an earlier v17.4 draft switched it; that was wrong: the story is a home and an office).

## Skin colour: no purple on faces (v17.4)
Cause: the cel shadow on white skin was lilac (`SH_SKIN` [0.78, 0.75, 0.9] = `#c7bfe6`, v15), v17.3's wider soft shading spread it over more of the face, the forehead shadow under hair / hat was dark purple (`rgba(34,18,70)`), the shadow side of every card got a blue-violet `sideTint`, and the under-eye bag stroke was `#6f628f`.
- `engine/toon.ts`: `SH_SKIN` -> [0.82, 0.78, 0.78] (same darkness, warm neutral); forehead shadow `rgba(40,24,24)`; under-eye bag `#7d6762`.
- `engine/lights.ts` + `engine/shade.ts`: `sideTint` of the four presets -> [0.93, 0.91, 0.91], [0.88, 0.84, 0.84], [0.93, 0.91, 0.91], [0.86, 0.82, 0.82] (default in `shade.ts` [0.93, 0.91, 0.91]).
- Measured on the same room frames (same seed): shadow side of the face hue 275-314 deg (purple) -> 16-21 deg (warm grey), saturation 0.05-0.09.
- Back to the old look: restore those values (the old ones are in this list).

## Head shape: the roman.js head is the default (v17.4)
roman.js built every head with `headBlob(seed, 118, facing)` of `toon_v2_old.ts`: H/W 0.94, crown 1.75, jaw 2.3, chin taper -0.12, ~8 % bulge to the facing side. That is exactly the engine preset `headShape: "ref"` (same formula).
- `engine/toon.ts`: front and side default `o.headShape ?? "ref"` (was `"sz"`).
- `engine/wardrobe.ts`: `SHAPES = ["ref"]` (was `sz`, `szRound`, `szSquare`, `szOval`): `makeCast` gives every character the roman.js head; hair, colour and the per-seed jitter still tell them apart.
- `engine/roman.ts`: `senator`, `workA` and `helmetCard` use `ref` (were `sz`).
- Back to the old heads: `?? "sz"` in `toon.ts` (2 places) and `SHAPES = ["sz", "szRound", "szSquare", "szOval"]` in `wardrobe.ts`. Outfits with an explicit `headShape` (e.g. the pirate roles) are unchanged.

## The example cast can no longer end up in a video (v17.4)
The earlier warning in `cast.ts` only printed text. Now it stops the pipeline:
- `tools/build.mjs` and `tools/render.mjs` exit 1 with a message while `src/cast.ts` has `EXAMPLE_CAST = true`, and also when `cast.ts` is unchanged from the shipped example apart from that flag (a SHA-1 of the example, with the flag normalised, is written to `<project>/.example-cast.sha` by the first build, which `setup.sh` runs). Flipping the flag without writing the story's outfits is therefore caught too.
- `tools/setup.sh` builds the scaffold with `ALLOW_EXAMPLE_CAST=1` (it is the example by design) and prints a note. `ALLOW_EXAMPLE_CAST=1` is for kit tests only.
- `EXAMPLE_CAST` marker in `example/room`, `example/city` and `example/bridge` (`cast.ts`).
- Tested on fresh `setup.sh room` / `bridge` projects: example intact -> stop; only the flag flipped -> stop; cast rewritten -> build and render pass.

