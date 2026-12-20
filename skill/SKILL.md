---
name: ricksmatch
description: Make a vertical (1080x1920, 30 fps) animated story short, 55-75 s, in Indonesian (default) or English, from an idea or a voiceover to a finished MP4. Flat cartoon people in a realistic PBR 3D world drawn by code (three.js), one continuous camera that follows the action, word-timed captions, original synthesized music and sound effects, measurable QA. Use whenever the user asks for an animated short, cartoon explainer, stickman or diorama video, a YouTube Shorts / TikTok / Reels story, ide cerita, naskah video, video animasi, or attaches a voiceover to be turned into a video.
---

# ricksmatch: idea -> script -> voiceover -> MP4

Output: 1080x1920, 30 fps, 55-75 s, captions burned in, -14 LUFS. Reply and write in the user's language (default Indonesian). The user's idea or script always wins over any suggestion here.

## Flow
1. **Intake.** No audio attached: ask where they start (idea, script, voiceover). Then ideas, script, cast: `docs/story.md`, `docs/outline.md`. Only a recording and a script: `docs/audio-narration.md`. Indonesian pace is about 2.8 words/s (55 s ~ 155 words, 75 s ~ 210); check it against the real voice.
2. **Setup** once the voiceover is in: `bash <skill>/tools/setup.sh ~/shorts/<slug>`; run every later command in that folder. It copies the `semitake` scaffold, which only shows file shapes: replace all of it, never reuse its subject, shots or words. `setup.sh <dir> starter` (classic cuts and dissolves) only if the person asks for that style.
3. **Timing and plan:** `timing.py`, `acts.py`, `shots.py`, then write `work/PLAN.md` (cast table, one row per place, the beats under it: what the camera follows, who talks when, each character's action, the link to the next place). `docs/outline.md`.
4. **Story layer** in `src/`: `docs/semitake.md` first, then `docs/story-layer.md`. Ready places: `tools/setup.sh <dir> sets` (`docs/detail.md`). Surfaces: `docs/pbr.md`. Kit props and worlds from GitHub: `docs/kit.md`.
5. **Lint and stills:** write `src/outfits.ts` (`docs/characters.md`) and `src/choreo.ts` (`docs/staging.md`), look at `web/castsheet.html`, run `node motion.mjs .`, then stills at phone size as a contact sheet. The `sets` and `onetake` scaffolds have no cast (`NO_CAST = true`); a real story deletes that line.
6. **Render**, then `python3 captions.py` (`docs/render.md`).
7. **Sound** (`docs/audio.md`): `audio/cuegen.py`, write `audio/score.json` and `audio/cues.json`, `audio/mix.py`, `finish.sh`.
8. **QA and delivery** (`docs/qa.md`): say which checks passed, failed or were not run, and give the credit lines from `credits.txt` (or "no credits required").

Fix one note at a time with the smallest change, then re-run the same checks.

## Hard rules
- **Voice is never edited or re-timed.** The picture is timed to its words.
- **Style: semi one take.** The film is a list of legs, one place each, filmed as one take: no dissolves or crossfades. A place change is hidden by the camera (`sky` tilt with an animated sky, `whip` pan, `trigger` wipe). A hard cut inside a leg only on action, at most 1 per 10 s.
- **Camera: move, land, hold.** Land 8-15 frames before the word, ease out over at least 15 frames, then creep; no fast move during a payoff. When somebody talks the camera goes to the front of the speaker. `docs/camera.md`, `docs/semitake.md`.
- **Locations: at least 6 per 60 s** (55 s = 6, 70 s = 7, 75 s = 8). A different place with its own set and background, on screen 3 s or more in total. Every shot carries `place: "<name>"`; `motion.mjs` and `tools/preflight.sh` fail otherwise. `docs/locations.md`.
- **Characters:** the foziscribe cast only, clothes from one era, one identifying accessory and a different body colour each, the same clothes in every shot. Nobody is ever frozen: they act (sweep, climb, drive, run, hammer...). `docs/characters.md`, `docs/rules-characters.md`.
- **Look:** real PBR surfaces by code, one sun, haze, three background layers, never empty, 2 or more lighting states; ink lines only on buildings and props. No HDRIs, no photos of people or places. `docs/rules-look.md`.
- **Text:** words may live in the world (signs, banners, newspapers); no floating labels, arrows or HUD. The story must work without reading them. Frame 0 shows a character mid-act with the key object.
- **Sound is original:** synthesized by `audio/` only. No recordings, samples, Freesound, or any audio fetched from the web.
- **Credits (visual assets):** CC0 needs none; CC BY must be credited (`credits.txt`, `work/credits_extra.txt`, `docs/kit.md`). Put the credit lines in the delivery message.
- **Finished videos are not sent to the chat.** They are published to the GitHub release `videos` and Claude gives the direct link (`docs/github-support.md`).
- **Do not edit** `tools/render.mjs` or `tools/finish.sh`.

## Other docs, read only when needed
- Camera and staging details: `docs/animation.md`, `docs/staging.md`.
- Building the world: `docs/look.md`, `docs/diorama.md`, `docs/lighting-match.md`, `docs/rich.md`, `docs/realism.md`.
- Explainer views (cross-section, x-ray, time-lapse): `docs/visual-modes.md`. A hard-surface prop the kit lacks: `docs/forma.md`.
- GitHub rendering and the user's token: `docs/ci.md`, `docs/github-support.md`.

## Updating this skill also updates the repo
`ci/*.yml` and `tools/pbr_fetch.py` are copies of files in the GitHub repo `basedmaxs/render-release` (list: `ci/repo_map.txt`). If you change any of them: run `python3 <skill>/tools/repo_sync.py status` first (if the repo is ahead, `pull` before editing), and push only after testing. Full procedure and token rules: `docs/github-support.md`. With no token, end the reply with "The repo was NOT updated" and list the files `status` reports. If only docs, `SKILL.md` or `README.md` changed, the repo needs nothing.
