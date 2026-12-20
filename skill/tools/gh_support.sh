#!/usr/bin/env bash
# GitHub support for the ricksmatch skill: push a project branch, run the support/render workflows, fetch results.
# Token: env GH_TOKEN only (fine-grained PAT, Contents + Actions + Workflows: read/write). Never written to a file or a remote URL.
# Repo:  env GH_REPO (default basedmaxs/render-release).   Reachable from the sandbox: api.github.com, github.com (git), release-assets.
# NOT reachable: uploads.github.com (no release upload from here), Actions artifact download (so small results go to the pre-release "support-out").
# FINISHED VIDEOS are never downloaded: publish.yml puts <short-title>.mp4 in the release "videos" and Claude only hands the user the link (command `link`).
#   gh_support.sh push <project_dir> <branch>                 project files -> branch (made from main, so it carries the workflows)
#   gh_support.sh dispatch <support|render> <branch> '<json inputs>'
#   gh_support.sh wait [run_id]                               poll the newest run of the last dispatched branch (or run_id) to the end, list failed steps
# Sharing one repo/token between two people: give every project its own branch name (proj-<who>-<slug>); push uses --force on that branch.
#   gh_support.sh get <name-substring> <outdir>               download SMALL assets of release support-out (stills, timing, qa sheets); .mp4 is refused on purpose
#   gh_support.sh setup                                       one-time: put support/publish/migrate workflows on main, create the release "videos"
#   (kit: tools/kit.sh city|world, see docs/kit.md)
#   gh_support.sh videos                                      list the finished videos with their direct download links
#   gh_support.sh link "<title>"                              the direct download link a video with that title gets
#   gh_support.sh delete-branch <branch>
set -euo pipefail
: "${GH_TOKEN:?set GH_TOKEN in the environment}"; R="${GH_REPO:-basedmaxs/render-release}"
[ -n "${GH_REPO:-}" ] || echo "NOTE: GH_REPO not set, using the default repo $R. Set GH_REPO=<owner>/<repo> to use your own render repository." >&2
api() { curl -sS -m 60 -X "$1" -K <(ghauth) -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" -H "X-GitHub-Api-Version: 2022-11-28" "https://api.github.com$2" ${3:+-d "$3"}; }
# The token never goes on a command line (it would show in `ps` to every user of the machine): curl reads its Authorization header from a pipe (-K <(...), printf is a builtin),
# git reads its extra header from the environment (GIT_CONFIG_*), not from `-c`.
ghauth() { printf 'header = "Authorization: Bearer %s"\n' "$GH_TOKEN"; }
git_() { GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.extraheader GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)" git "$@"; }
cmd="${1:?command}"; shift || true
case "$cmd" in
  push)  P="$(cd "${1:?project dir}" && pwd)"; BR="${2:?branch}"; T="$(mktemp -d)"
    git_ clone -q --depth 1 "https://github.com/$R.git" "$T/r"; cd "$T/r"; git config user.name ricksmatch-support; git config user.email ricksmatch-support@users.noreply.github.com
    git checkout -q -B "$BR"
    git ls-files -z | grep -zv '^\.github/' | xargs -0 -r git rm -q -f 2>/dev/null || true
    (cd "$P" && tar cf - --exclude=./node_modules --exclude=./frames --exclude=./frames_cap --exclude=./frames_clean --exclude=./stills --exclude=./stills_fill --exclude=./out --exclude=./.github --exclude=./.git --exclude=./music --exclude=./audio/_cache .) | tar xf -
    git add -A; git commit -q -m "project $BR" || echo "nothing to commit"
    git_ push -q --force origin "$BR"; echo "pushed $BR ($(git ls-files | wc -l) files, $(du -sh --exclude=.git . | cut -f1))";;
  dispatch) W="${1:?support|render}.yml"; BR="${2:?branch}"; IN="${3:-{\}}"
    api POST "/repos/$R/actions/workflows/$W/dispatches" "{\"ref\":\"$BR\",\"inputs\":$IN}"; echo "$BR" > "${TMPDIR:-/tmp}/last_branch"; date -u +%Y-%m-%dT%H:%M:%SZ > "${TMPDIR:-/tmp}/last_dispatch"; echo "dispatched $W on $BR";;
  wait)  sleep 12; BR="$(cat "${TMPDIR:-/tmp}/last_branch" 2>/dev/null || echo main)"   # only runs of OUR branch, so two people sharing one repo never follow each other's run
    TS="$(cat "${TMPDIR:-/tmp}/last_dispatch" 2>/dev/null || echo 1970-01-01T00:00:00Z)"
    RID="${1:-}"
    for _ in $(seq 1 12); do   # up to ~2 min for the new run to show up: never follow an older run of the same branch
      [ -n "$RID" ] && break
      RID="$(api GET "/repos/$R/actions/runs?branch=$BR&event=workflow_dispatch&per_page=5" | python3 -c 'import sys,json;ts=sys.argv[1];r=[x for x in json.load(sys.stdin).get("workflow_runs",[]) if x["created_at"]>=ts];print(r[0]["id"] if r else "")' "$TS")"
      [ -n "$RID" ] || sleep 10
    done
    [ -n "$RID" ] || { echo "no run of $BR started after $TS"; exit 1; }
    echo "run $RID"
    while :; do S=$(api GET "/repos/$R/actions/runs/$RID" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["status"],d["conclusion"])') || S="error unknown"; echo "$(date +%T) $S"; case "$S" in completed*) break;; esac; sleep 20; done
    api GET "/repos/$R/actions/runs/$RID/jobs" | python3 -c '
import sys,json
for j in json.load(sys.stdin)["jobs"]:
    if j["conclusion"]=="skipped": continue
    print(j["name"],j["conclusion"])
    for s in j["steps"]:
        if s["conclusion"] not in ("success","skipped"): print("   FAILED STEP:",s["name"])'
    echo "$RID" > "${TMPDIR:-/tmp}/last_run";;
  get)   case "${1:?text}" in *.mp4*|*final*) echo "refused: finished videos are not downloaded; use: gh_support.sh link \"<title>\" and give the user the link" >&2; exit 2;; esac
    mkdir -p "${2:?outdir}"; api GET "/repos/$R/releases/tags/support-out" | python3 -c "
import sys,json
for a in json.load(sys.stdin)['assets']:
    if '${1:?text}' in a['name'] and not a['name'].endswith('.mp4'): print(a['id'],a['name'])" | while read -r id name; do
      curl -sS -L -m 600 -o "$2/$name" -K <(ghauth) -H "Accept: application/octet-stream" "https://api.github.com/repos/$R/releases/assets/$id" && echo "got $2/$name"; done;;
  setup) K="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"
    git_ clone -q --depth 1 "https://github.com/$R.git" "$T/r"; cd "$T/r"; git config user.name ricksmatch-support; git config user.email ricksmatch-support@users.noreply.github.com
    mkdir -p .github/workflows; for w in support publish migrate world textures; do cp "$K/ci/$w.yml" ".github/workflows/$w.yml"; done
    mkdir -p tools; cp "$K/tools/pbr_fetch.py" tools/pbr_fetch.py   # textures.yml runs it from the repo root on main
    git add -A; git commit -q -m "workflows: finished videos go to the release videos, no Freesound task, textures + tools/pbr_fetch.py" || echo "workflows already up to date"
    git_ push -q origin HEAD:"$(git rev-parse --abbrev-ref HEAD)"; echo "workflows are on $(git rev-parse --abbrev-ref HEAD)"
    api GET "/repos/$R/releases/tags/videos" | python3 -c 'import sys,json;sys.exit(0 if json.load(sys.stdin).get("tag_name")=="videos" else 1)' && echo "release videos exists" || {
      api POST "/repos/$R/releases" '{"tag_name":"videos","name":"Final videos","body":"Finished videos, one file per video.","prerelease":true,"make_latest":"false"}' | python3 -c 'import sys,json;d=json.load(sys.stdin);print("created release videos" if d.get("tag_name") else d)'; };;
  videos) api GET "/repos/$R/releases/tags/videos" | python3 -c "
import sys,json
d=json.load(sys.stdin)
for a in sorted(d.get('assets',[]), key=lambda a:a['created_at'], reverse=True): print(f\"{a['name']:<40} {a['size']/1e6:7.1f} MB  {a['created_at'][:10]}  https://github.com/$R/releases/download/videos/{a['name']}\")
if not d.get('assets'): print('(no videos yet)', d.get('message',''))";;
  link)  S="$(python3 -c 'import re,sys,unicodedata; s=unicodedata.normalize("NFKD",sys.argv[1]).encode("ascii","ignore").decode().lower(); print(re.sub(r"[^a-z0-9]+","-",s).strip("-")[:60] or "video")' "${1:?title}")"
    echo "https://github.com/$R/releases/download/videos/$S.mp4";;
  delete-branch) api DELETE "/repos/$R/git/refs/heads/${1:?branch}"; echo "deleted ${1}";;
  *) sed -n 2,19p "$0"; exit 2;;
esac
