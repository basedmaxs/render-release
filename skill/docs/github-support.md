# GitHub support (when the user gives a GitHub token)

The sandbox has no Chromium and no Whisper. GitHub's runners have both, so with a token Claude runs those steps there and pulls the small results back. The finished video is never pulled back: it is published to one place in the repository and the user downloads it from there. Verified Dec 2026 on `basedmaxs/render-release` (stills, Whisper timing, render + publish).

| Problem in the sandbox | Solved by | Result comes back as |
|---|---|---|
| No look check (no Chromium) | `support` task `stills`: render stills, contact sheet, `fillcheck`, `#overlap` | `stills_<run>_sheet.jpg`, `_fill.txt`, `_overlap.txt`, `.zip` |
| No Whisper, cannot hear audio | `support` task `timing` (faster-whisper in a clean venv) | `timing_<run>.zip` (`work/words.json`, `match.md`, `shots.*`) + `_check.txt` |
| Captions silently missing | `tools/preflight.sh` before every push | stops with FAIL |
| Zip upload (GITHUB_TOKEN cannot push workflow files) | no zip: `tools/gh_support.sh push` puts the project on a branch | n/a |
| Worlds / props from the kit's scene tool need Chromium | `world` workflow (`ci/world.yml`, dispatched on `main`, scene inline): `tools/kit.sh world <scene.json>` | `world_<run>.zip` (PNG, GLB, preview MP4) + `world_<run>_sheet.jpg` in `support-out` |
| The user needs the finished MP4 | `publish.yml` puts it in the release **`videos`** as `<short-title>.mp4` (lowercase, letters, digits, hyphens) | a direct link `https://github.com/<repo>/releases/download/videos/<short-title>.mp4`; the video is NOT downloaded and NOT sent to the chat |
| Claude must still check the render | `stitch.sh` writes `qa_report.txt` (frame count, freeze / black spans, loudness) and `qa_sheet.jpg` | small files `qa_<run>_report.txt`, `qa_<run>_sheet.jpg` in `support-out` |

## Rules
- The token lives only in the environment (`export GH_TOKEN=...` inside the command). It is never on a command line either (it would show in `ps`): `kit.sh` and `gh_support.sh` hand it to curl through a pipe (`-K <(ghauth)`) and to git through `GIT_CONFIG_*` variables, and `repo_sync.py` uses urllib. Never write it to a file, a git remote URL, the kit or an output. Never ask for a password or 2FA code. Say at the end that the token should be revoked; recommend a fine-grained token limited to the one render repo (Contents, Actions, Workflows: read and write) with a short expiry.
- Repo: env `GH_REPO` (default `basedmaxs/render-release`). Add files only; never change the user's `render.yml` or their `v1.0` release. `support-out` must stay a **pre-release**: `render.yml` runs `gh release download` on the latest release.
- Reachable from the sandbox: api.github.com, github.com (git), release-assets. Not reachable: uploads.github.com (no release upload), Actions artifact download. Small results go through the `support-out` pre-release; finished videos go to the pre-release `videos` (never "latest" either).
- **No file-size rule.** Project zips and videos live in releases (up to 2 GiB per file), so there is no 90 MB check. Only a plain `git push` of one file over 100 MB is refused by GitHub itself; keep such files out of git (the `.gitignore` already does for frames, stems and caches).
- **Never download a finished video and never send it to the chat.** Give the direct link (`gh_support.sh link "<title>"`); `gh_support.sh get` refuses `.mp4`.
- Claude still cannot hear audio. Whisper is only as good as the recording: read `match.md` and `_check.txt`.

## The kit folder
`kit/` on `main` holds the user's own assets (scene tool `kit/diorama-world/`, city model `kit/models/`), see `docs/kit.md`. `push` builds a project branch from `main` and removes every file except `.github/`, so a project branch has no `kit/`: kit steps (`kit.sh`) always read `main`. Add files to `kit/` only; never change the user's `render.yml` or the release `v1.0`.

## Two people, one token / repo
Works, with rules: a different branch per project (`proj-<who>-<slug>`, `push` is a force push on that branch, so a shared name overwrites the other project); asset names carry the run id, so `get` with the full run id (`final_<run>`) never mixes videos; keep the `support-out` release in place (two jobs creating it at the same second can fail once: just re-run). Free accounts run 20 jobs at once in total, so two renders at the same time queue and each takes longer. A public repo makes branches (voice, script) and `support-out` files public.

## One-time setup
`bash gh_support.sh setup` copies `ci/support.yml`, `ci/publish.yml`, `ci/migrate.yml` and `ci/world.yml` to `.github/workflows/` on `main` of the render repo (needs the Workflows permission) and creates the release `videos`. The user's own `render.yml` stays as it is. Old flow (v20 and earlier): videos were `final_<run>_<Title>.mp4` in `support-out` and Freesound libraries `sfx_<run>.zip`; run the `migrate` workflow once to move the videos to `videos` (`delete_old: true` afterwards removes the old `final_*` and `sfx_*` assets).

## Per video
```bash
export GH_TOKEN=...            # from the user, this command only
S=<skill>/tools/gh_support.sh
bash preflight.sh              # in the project folder
bash $S push . proj-<slug>     # project -> branch proj-<slug> (made from main)
bash $S dispatch support proj-<slug> '{"task":"stills","frames":"100,400,900","overlap":"true"}'
bash $S wait && bash $S get stills_$(cat /tmp/last_run) stills_gh     # view the sheet, read fill and overlap, fix, repeat
```
- **Timing:** commit the voice (`voice.mp3`) and the exact script (`work/script.txt`) into the project, push, `dispatch support ... '{"task":"timing","voice":"voice.mp3","script":"work/script.txt","lang":"id"}'`, unzip `timing_<run>.zip` into the project (`work/`). `"voice":"espeak"` is a self-test with a synthetic voice.
- **Render:** run `preflight.sh`, `push`, then `dispatch render proj-<slug> '{"title":"<short title>","chunk":"100","total":"60"}'` (trial first, then empty `total`). `publish.yml` runs after it. `gh_support.sh wait`, then `gh_support.sh get qa_<run> qa_gh` for the small QA report and sheet (read `qa_<run>_report.txt`: frame count, no freeze / black spans, -14 LUFS; look at the sheet: captions in the 62-74 % band). **Do not download the MP4.** Finish with the link: `gh_support.sh link "<short title>"` (or `gh_support.sh videos`). Report what passed, failed or was not run.
- **Clean up** when done: `bash $S delete-branch proj-<slug>` and, if the user wants, delete the old stills / timing assets of `support-out`.

## Known quirks (found while testing)
- `av` 14+ breaks faster-whisper 1.2.1 (`metadata_errors`), and `timing.py` then stops with the reason (estimates only with `--allow-estimate`). `support.yml` pins `av<14` in a venv and fails the job if Whisper does not run. Never accept timings that were not produced by Whisper without saying so.
- `render.yml` fails when `work/words.json` or `captions.py` is missing, so a video is never made without captions. `preflight.sh` catches it earlier.
- A test with the kit example cast needs `ALLOW_EXAMPLE_CAST=1` (`allow_example_cast: true` for the stills task); a real story must not.

## Keeping the repo in step with the skill
The workflows on the repo's `main` and `tools/pbr_fetch.py` are the same files as `ci/*.yml` and `tools/pbr_fetch.py` in the skill (`ci/repo_map.txt`). `tools/repo_sync.py` compares them by git blob hash and moves them:

```
export GH_TOKEN=...   # this command only
python3 tools/repo_sync.py status                     # same / DIFFERS / LOCAL ONLY / REPO ONLY; exit 1 if anything differs
python3 tools/repo_sync.py diff                       # what differs (- repo, + skill)
python3 tools/repo_sync.py pull                       # the repo is ahead: copy its version into the skill
python3 tools/repo_sync.py push -m "v23.7: <what>"    # dry run: lists what would be pushed
python3 tools/repo_sync.py push --yes -m "v23.7: <what>"   # one commit per file on main, then checks every file is identical
```
It never deletes in the repo, never prints the token (it is sent through urllib, not a command line), and `push` without `--yes` changes nothing. Read `diff` before `push --yes`: on 2026-12-14 the repo was ahead of the skill (newer actions, `--require-whisper`, a run-time patch of `stitch.sh`), so an old copy pushed blindly would have broken the live pipeline. The token needs Contents and Workflows write on this repo; without Workflows write the push of a `.github/workflows/` file is refused. Say at the end that the token should be revoked.

