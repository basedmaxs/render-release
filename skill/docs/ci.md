# Parallel render on GitHub Actions (optional)

A frame takes ~20-45 s in the real look (~10 s toon) on one CPU, so the render is always split into ranges. Frames are independent (every frame is a pure function of its number), so the range can be split across many GitHub Actions jobs. `tools/render.mjs` is used unchanged inside each job.

## What is in the project (copied by `setup.sh`)
- `.github/workflows/render.yml`: three jobs. `plan` splits `TOTAL` (read from `src/story.ts`) into chunks; `render` is a matrix, one job per chunk: install Playwright Chromium + ffmpeg, `node build.mjs .`, `node render.mjs frames "a-b"`, burn the captions into that range (`captions.py work/words.json frames --out frames_cap --frames a-b`; skipped with a warning if `work/words.json` is missing), encode the chunk to mp4 with the `finish.sh` video settings (x264 slow, CRF 17, yuv420p); `stitch` downloads the chunks, joins them without re-encoding, muxes `mix_final.wav` (AAC 192k), checks the frame count equals `TOTAL`, runs the same QA as `finish.sh` and uploads `out/<short-title>.mp4` + `qa_sheet.jpg` + `qa_report.txt` as the artifact `final-video`. `publish.yml` then puts the MP4 in the release `videos` (direct link, no artifact download).
- `ci/plan.mjs`, `ci/encode_chunk.sh`, `ci/stitch.sh`, and a `.gitignore` that keeps frames, stills, stems and caches out of the repo.

## Use
1. Finish everything locally except the render: story layer, `audio/mix.py` (so `mix_final.wav` exists). Stills checked.
2. Create a repository (public: standard runners are free and unlimited; private: 2-core runners and the monthly included minutes). Put `publish.yml` on `main` once (`tools/gh_support.sh setup`). In the project folder: `git init`, `git add -A` (this includes `src/`, `web/`, `mix_final.wav`, `work/words.json`, `fonts/`, `captions.py`, `build.mjs`, `render.mjs`, `ci/`, `.github/`), commit, push.
3. GitHub -> Actions -> **render** -> Run workflow: set `title`, `chunk` and optionally `total` (empty = whole story; `60` gives a quick trial run of the first 60 frames), `chunk` is the number of frames per job ( default 100 -> 21 jobs for 2025 frames; a Free account runs 20 jobs at once, a workflow holds at most 256 jobs).
4. Open Releases -> **Final videos** (`videos`): the finished video is there as `<short-title>.mp4` with a direct download link (the artifact `final-video` also holds it for 7 days). Estimated wall time for 2025 frames at 100 per job: about 20-30 minutes in the toon look (not measured on GitHub runners; public runners have 4 vCPU. Real look: budget 25-35 s/frame as measured on one CPU, so 100 frames per job is about 45-60 min; toon look ~10 s/frame).

## Limits and rules (checked against GitHub's docs, Nov 2026)
- Job limit 6 h; matrix 256 jobs per run; 20 concurrent jobs on Free (40 Pro, 60 Team). Artifact storage is 500 MB on Free: chunks are small mp4s (not frames) and kept 1 day.
- GitHub's Actions terms restrict use to developing and testing the repository's software project and bar "activity unrelated to the production, testing, deployment, or publication of the software project". Rendering a video from a repo is a grey area: tell the user, keep it to occasional renders, and let them decide.
- Verified locally: `plan.mjs`, `encode_chunk.sh`, `stitch.sh` on real frames (chunked + stitched output matched the `finish.sh` output at ~46 dB PSNR, 6/6 frames, correct order). The workflows were also run on GitHub in token mode (stills, SFX, Whisper timing, a 60-frame render + publish, Dec 2026: see `docs/github-support.md`).
- Same result locally without GitHub: render ranges in parallel processes (`node render.mjs frames "0-999"` and `"1000-2024"`), then `bash finish.sh "Title"`.

## Longer shorts (30-90 s) and run size
`TOTAL` = seconds x 30: 30 s = 900 frames, 60 s = 1800, 90 s = 2700. A Free account runs 20 jobs at once, so set `chunk` = ceil(TOTAL / 20) to finish in one wave (90 s: `chunk` 135 -> 20 jobs, about 25-35 min at ~10 s/frame in the toon look, roughly 2-3x that in the real look; estimates, not measured on runners). 2700 frames at 10 s/frame is about 7.5 h of total job time, which matters on a private repo (monthly minutes). Do the trial first: `total` = 60.

## Phone workflow and what Claude can and cannot reach
- The render runs on GitHub's servers: the phone only starts it and later downloads the MP4. It can be offline in between.
- The project repo is self-contained (no asset folder): the render job checks out only that repo.
- Artifacts need a login, so Claude cannot fetch `final-video`. It does not need to: the video is published to the release `videos`, and the user downloads it from the link. The video is never sent to the chat.
- Optional, only if the user offers it: a **fine-grained personal access token** limited to the one project repo (Contents: read and write, Actions: read and write), expiry about 7 days. Then Claude can push the project, dispatch `render`, poll and download the artifact (api.github.com and github.com are reachable from the sandbox). Never ask for a password or 2FA code. Use the token only inside sandbox commands (an env var), never write it into files, outputs or the kit, and remind the user to revoke it afterwards. A GitHub connector (OAuth) is safer when one is available.
- The render workflow ran once on GitHub (60-frame trial); expect a possible small fix on a different repo. GitHub's Actions terms are strict about use unrelated to the repository's software project: say so, keep to occasional renders, let the user decide.


## Token mode (verified)
With a token, `docs/github-support.md` replaces the unzip/phone steps above: project on a branch, `support` workflow for stills / SFX / timing, `publish.yml` puts the final MP4 in the release `videos` and the small QA files in `support-out`, and `tools/preflight.sh` stops missing captions before the render.
