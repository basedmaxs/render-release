---
name: ricksmatch
description: Make a vertical (1080x1920, 30 fps) animated story short, in Indonesian (default) or English, from an idea or a voiceover to a finished MP4. Flat cartoon people (toon figures over a 3D skeleton, dressed by era) in a lit 3D toy-diorama world drawn by code (three.js), move-land-hold camera, word-timed captions, original synthesized music and sound effects (no licences to credit), measurable QA. Use whenever the user asks for an animated short, cartoon explainer, stickman or diorama video, a YouTube Shorts / TikTok / Reels story, ide cerita, naskah video, video animasi, or attaches a voiceover to be turned into a video.
---

# ricksmatch: idea -> script -> voiceover -> MP4

Output: 1080x1920, 30 fps, 55-75 s, captions burned in, -14 LUFS. Reply and write in the user's language (default Indonesian).

## Story (suggestions, not gates)
Read `docs/story.md`. What tends to work: a true event, one strange physical act with a hidden reason, mockery, "Ternyata...", payoff on the last word.
Pace for Indonesian: about 2.8 words/s (2.6-3.0), so 55 s is about 155 words and 75 s about 210. This is an estimate: check it against the real voice. If the person gives only a recording and a script, read `docs/audio-narration.md` first.
The user's idea or script wins over every suggestion.

## Flow
1. **Intake.** No audio attached: ask where they start (idea, script, voiceover). Then ideas, script, cast (`docs/outline.md`).
2. **Setup** after the voiceover arrives: `bash <skill>/tools/setup.sh ~/shorts/<slug>`. Every command below runs in that folder. The project starts from one technical scaffold (`src/story.ts`, `choreo.ts`, `outfits.ts`, `cast.ts`, `build.ts`, `world.ts`, from `example/kereta`): it only shows the file shapes, so replace all of it for your story; never copy its subject, shots, words or look choices.
3. **Timing and plan:** `timing.py`, then `acts.py` and `shots.py`; write `work/PLAN.md` (cast table, one row per framing, places; props line per place: code kit, shipped, Forma, or the user's kit on GitHub, `docs/kit.md`).
4. **Story layer** in `src/` (`docs/story-layer.md`, `docs/camera.md`, `docs/staging.md`). Ready places: `sets.ts` and `sets2.ts` (`docs/detail.md`); look at them first with `tools/setup.sh <dir> sets`. Surfaces: `pbr()` (`docs/pbr.md`). Kit objects (city buildings, trees, vehicles, scene-tool props) come in as GLB props: `tools/kit.sh city get web/props <names>`; worlds from the scene tool: `tools/kit.sh world <scene.json>` (GitHub, needs the token).
5. **Lint and stills:** write `src/outfits.ts` (the cast, `docs/characters.md`) and `src/choreo.ts` first (start from `work/choreo.template.ts`, `docs/staging.md` section 6), look at the cast on `web/castsheet.html`, then `node motion.mjs .`; stills at phone size, send a contact sheet.
6. **Full render**, then `python3 captions.py` (`docs/render.md`).
7. **Sound** (`docs/audio.md`): `python3 audio/cuegen.py`, then write `audio/score.json` (music by the mood of each part of the story) and `audio/cues.json` (a sound for what happens on screen, at its frame), a recipe in `audio/story_sfx.py` for anything the library lacks, `python3 audio/mix.py` -> `mix_final.wav`, `finish.sh`. Everything is built from code: no downloads, no Freesound, nothing to credit.
8. **QA** (`docs/qa.md`) and deliver, saying which checks passed, failed or were not run, and giving the credit lines from `credits.txt` (or "no credits required").

Fix one note at a time with the smallest change, then re-run the same checks.

## Hard rules
- **Voice is never edited or re-timed.** The picture is timed to its words.
- **Camera: move, land, hold** (`docs/camera.md`). Land 8-15 frames before the word, ease out over at least 15 frames, then creep. No fast move during a payoff.
- **Locations: at least 6 per 60 s** (1 per 10 s, rounded up: 55 s = 6, 70 s = 7, 75 s = 8). A location is a different place with its own set and background, not another angle in the same room. It counts only when it is on screen for 3 s or more in total. Every shot in `story.ts` carries `place: "<name>"`; `node motion.mjs .` and `tools/preflight.sh` FAIL when there are too few (`docs/locations.md`).
- **Framings:** about 2.1 s each (1.4-4 s), never over 6 s; show what the words name.
- **Transitions:** continuous move or cut on action; place change = 6-8 frame dissolve or a wipe; time change = locked frame or dissolve on the same composition. No other crossfades.
- **Characters:** the foziscribe cast only (cartoon people over a 3D skeleton, `engine/wardrobe.ts` names from ONE era, changed with `wear`); one identifying accessory each, a different body colour each, the same clothes in every shot. Face visible whenever someone talks or reacts (front or 3/4, `look` keeps it within 0.9 rad of the camera); side view for walking; back view only for a reveal. Detail: `docs/characters.md`, `docs/rules-characters.md`.
- **Camera grammar (checked by `node motion.mjs .`):** every new place opens on a WS / EWS with something moving toward the lens; two cuts in a row at one place change the size by a step or the angle by 30 degrees; the camera does not cross the line between two people at a cut; no more than 3 push-ins in a row, never the same move type twice in a row. `docs/camera.md`; after a draft render `python3 tools/camera_compare.py <mp4>` compares size mix and camera speed with the reference.
- **Six places, one take (v24.3):** `engine/places.ts` builds, lights and draws only the place of the current shot; `engine/onetake.ts` changes place with no cut, no dissolve and ONE render slot: the camera hides the swap (`sky` tilt, `whip` pan with blur, `trigger` pillar wipe), and the lint fails the same link twice or three of the same move in a row (`docs/camera.md` "One take", `docs/locations.md` "Performance", example `onetake`).
- **Cinematic camera (v24.2):** the focus racks to the object a beat names (`Beat.focus`); a place change is a preset (`ShotDef.via`: dissolve, match cut, push-through, follow; mix them, `TRANS` warns when they are all alike); every shot has a very small hand-held float except `job: "PAYOFF"` / `"REACTION"` (`#nohand` to compare). `docs/camera.md`.
- **Motion:** nobody is ever frozen (`alive` on, a pose or face about every 1.2-2 s, a figure that goes somewhere walks there, checked by `node motion.mjs .`); every action has anticipation and follow-through (`docs/animation.md`, automatic in the cast).
- **Look:** real PBR surfaces (`engine/pbr.ts`, `docs/pbr.md`) for the places that are looked at: ten procedural sets drawn by code (nothing to credit), or CC0 sets from the user's kit / Poly Haven via `tools/kit.sh tex` (say which you used); CC BY is allowed for visual assets (models, textures, images) if it is credited (see Credits below); no HDRIs, no photographs of people or places. One sun, haze, three background layers, never empty. Thin ink lines on buildings and props only (`inked(obj)`), none on nature. Places: see Locations below; 2 or more lighting states. Detail: `docs/rules-look.md`.
- **Depth of field** is automatic on close and medium framings. Set `dof: 0` on a shot where a second face must stay sharp.
- **World text is allowed, labels are not.** Words may live IN the world as set dressing (a hall banner, a station or shop sign, a newspaper, a plate, a stencil on a wagon): `engine/labels.ts`, rules in `docs/rules-look.md`. No floating tags, arrows, HUD or text that hangs in the air and points at things. The story must still work without reading any of it: what the viewer must know is said in the voice. Frame 0 shows the character mid-act with the key object.
- **Credits (visual assets only):** CC0 needs none; CC BY is allowed and MUST be credited. Kit props carry their licence in `props/manifest.json`: get them with `tools/kit.sh props get web/props <names>` (copies the manifest too), then `node credits.mjs .` writes `credits.txt` (preflight, `finish.sh` and `stitch.sh` run it and put the lines into `qa_report.txt`). Any other CC BY visual (a texture set, an image): one line in `work/credits_extra.txt`. Give the user the credit lines to paste into the video description, in the delivery message. Kit props are used freely whatever their licence field says: only CC BY needs a credit line. `docs/kit.md`.
- **Sound is original:** music and SFX are synthesized by `audio/` (recipes in `audio/sfxlib.py`, the story's own in `audio/story_sfx.py`). Never use recordings, samples, Freesound, or any CC0 / CC BY audio, and never fetch audio from the web: the audio of every video is free for commercial use with nothing to attribute. (CC BY is allowed for visual assets only, never for audio.)
- **Finished videos are not downloaded or sent to the chat.** On GitHub they are published to the release `videos` as `<short-title>.mp4`; Claude gives the direct link (`docs/github-support.md`).

## Updating this skill also updates the repo
The GitHub repo (`basedmaxs/render-release`, branch `main`) runs the workflows and `tools/pbr_fetch.py` that the skill carries in `ci/` (the pairs are listed in `ci/repo_map.txt`). Whenever the skill is changed (a new version, a new `.skill` file) the two move together:
1. **Before editing** a mapped file: `python3 <skill>/tools/repo_sync.py status`. If the repo's copy differs and you did not change it, the repo is ahead: read `diff`, `pull`, and only then edit. Never overwrite the repo with an older copy.
2. **After editing and testing:** write the version in `CHANGES.md`, then `python3 <skill>/tools/repo_sync.py push --yes -m "vX.Y: <what>"`. Its last line must say every mapped file is identical to the repo. A changed workflow gets one trial run (`render` with `total=60`) before a full video.
3. **It needs `GH_TOKEN`** (rules in `docs/github-support.md`: only inside the command, never in a file, never echoed; fine-grained, this repo only, Contents and Workflows write). With no token, do not skip this silently: end the reply with "The repo was NOT updated" and the files `status` lists, and offer to do it when a token is given.
4. The update is not finished until `status` exits 0 or the reply says the repo was not updated. The `.skill` delivered must hold the same `ci/` files that were pushed. Project branches (`proj-*`) are never touched: they keep the `ci/` they were pushed with.
5. A new file shared with the repo gets a line in `ci/repo_map.txt` in the same change.

## Files
| file | read it when |
|---|---|
| `docs/story.md` | ideas, script, title |
| `docs/outline.md` | intake, cast table, plan |
| `docs/locations.md` | planning places: at least 6 per 60 s, what counts, how to build them |
| `docs/story-layer.md` | writing `story.ts` |
| `docs/camera.md` | framings, moves, transitions |
| `docs/animation.md` | timing numbers at 30 fps |
| `docs/staging.md` | acting, turning, choreography (`CharSpec`), the motion lint |
| `docs/characters.md`, `docs/rules-characters.md` | choosing, dressing and checking the cast (wardrobe names, `Wear`, faces, poses, holding things) |
| `docs/rules-look.md`, `docs/diorama.md`, `docs/look.md`, `docs/interiors.md`, `docs/lighting-match.md`, `docs/rich.md`, `docs/realism.md`, `docs/blockout.md` | building the world |
| `docs/visual-modes.md` | cross-section, x-ray, time-lapse and other explainer views |
| `docs/forma.md` | a hard-surface prop the kit does not have |
| `docs/render.md`, `docs/ci.md` | rendering |
| `docs/pbr.md` | stone, cobble, planks, ground, cliffs or any surface that should look real; textured GLB models; CC0 texture sets |
| `docs/detail.md` | the story needs a canyon, a throne hall, a courtyard with an army, a glass station hall, a ship deck, a ship's galley, a stormy sea, or world text like the reference (banner, carved name, newspaper) |
| `docs/kit.md` | the plan names a piece of the user's kit (`kit/` on GitHub: city FBX, diorama-world scenes and props); licences and credits for kit props |
| `tools/repo_sync.py` | you changed `ci/*.yml` or `tools/pbr_fetch.py`, or any other part of the skill: compare and push to the repo (section above) |
| `docs/github-support.md` | the user gave a GitHub token: stills, Whisper timing, render and the final video link run on GitHub |
| `docs/audio.md` | music by mood, synthesized SFX, mix |
| `docs/qa.md` | checks before delivery |
| `references/rick/` | the user's own studies behind these rules |
