#!/usr/bin/env bash
# The user's kit on GitHub (kit/ on main of GH_REPO): city objects as GLB and worlds / props from diorama-world.
#   kit.sh city list [filter]                    names in the city FBX with size (m) and triangles
#   kit.sh city get <outdir> <name>...           one GLB per name (exact mesh name or prefix) into <outdir> (e.g. web/props)
#   kit.sh world <scene.json | kit scene path>   render a scene on GitHub (world.yml), pull the sheet and the zip into kit_out/
#   kit.sh props list                            the kit's ready props with licence (CC0 | CC-BY-4.0 | belum dikonfirmasi)
#   kit.sh props get <outdir> <name>...|all      GLBs + manifest.json into <outdir> (e.g. web/props); then `node credits.mjs .` lists the CC BY credits
#   kit.sh tex <polyhaven_id>...                 CC0 PBR sets via textures.yml on GitHub; unzips into web/tex/<id>/ for loadPbr() (docs/pbr.md)
# Token: env GH_TOKEN only, never written anywhere. Repo: env GH_REPO (default basedmaxs/render-release).
# City: TEXTURE=<color_512x512.jpg> puts the palette on the GLBs (needs npm i sharp); SCALE (default 0.01 = cm -> m).
set -euo pipefail
: "${GH_TOKEN:?set GH_TOKEN in the environment}"; R="${GH_REPO:-basedmaxs/render-release}"
K="$(cd "$(dirname "$0")" && pwd)"
# The token never goes on a command line (it would show in `ps` to every user of the machine): curl reads its Authorization header from a pipe (-K <(...), printf is a builtin),
# git reads its extra header from the environment (GIT_CONFIG_*), not from `-c`.
ghauth() { printf 'header = "Authorization: Bearer %s"\n' "$GH_TOKEN"; }
git_() { GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.extraheader GIT_CONFIG_VALUE_0="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 -w0)" git "$@"; }
api() { curl -sS -m 60 -X "$1" -K <(ghauth) -H "Accept: application/vnd.github+json" -H "Content-Type: application/json" "https://api.github.com$2" ${3:+-d "$3"}; }
need_three() { W="${KIT_WORK:-/tmp/kitwork}"; mkdir -p "$W"; [ -d "$W/node_modules/three" ] || (cd "$W" && npm i --silent --no-audit --no-fund three@0.170.0 >/dev/null); cp "$K/fbx_split.mjs" "$W/"; echo "$W"; }
fbx() { # fetch the FBX (partial clone, only kit/models) once per session
  F="${KIT_FBX:-/tmp/kitwork/LowPoly_City_01fbx.fbx}"
  if [ ! -s "$F" ]; then T="$(mktemp -d)"; git_ clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$R.git" "$T/r"
    (cd "$T/r" && git sparse-checkout set kit/models >/dev/null && git checkout -q); mkdir -p "$(dirname "$F")"; cp "$T/r/kit/models/LowPoly_City_01fbx.fbx" "$F"
    [ -f "$T/r/kit/models/color_512x512.jpg" ] && cp "$T/r/kit/models/color_512x512.jpg" "$(dirname "$F")/" || true; fi
  echo "$F"; }
case "${1:?city|props|world|tex}" in
  city) sub="${2:?list|get}"; shift 2; F="$(fbx)"; W="$(need_three)"
    [ -z "${TEXTURE:-}" ] && [ -f "$(dirname "$F")/color_512x512.jpg" ] && export TEXTURE="$(dirname "$F")/color_512x512.jpg"
    [ -z "${TEXTURE:-}" ] && echo "NOTE: no palette texture (color_512x512.jpg is not in the kit): objects will be plain grey." >&2
    case "$sub" in
      list) (cd "$W" && node fbx_split.mjs "$F" list "${1:-}");;
      get)  OUT="$(realpath -m "${1:?outdir}")"; shift; (cd "$W" && node fbx_split.mjs "$F" out "$OUT" "$@");;
      *) echo "city list|get"; exit 2;; esac;;
  props) sub="${2:?list|get}"; shift 2; T="$(mktemp -d)"; git_ clone -q --depth 1 --filter=blob:none --sparse "https://github.com/$R.git" "$T/r"
    (cd "$T/r" && git sparse-checkout set kit/props >/dev/null && git checkout -q); PD="$T/r/kit/props"
    case "$sub" in
      list) python3 - "$PD/manifest.json" <<'PY'
import json,sys
m=json.load(open(sys.argv[1],encoding="utf-8"))
for k,v in m.items(): print(f"{k:<22} {str(v.get('license','?')):<20} {'CREDIT REQUIRED' if v.get('credit_required') else ''}")
PY
      ;;
      get) OUT="$(realpath -m "${1:?outdir}")"; shift; mkdir -p "$OUT"
        python3 - "$PD" "$OUT" "$@" <<'PY'
import json,os,shutil,sys
pd,out,names=sys.argv[1],sys.argv[2],sys.argv[3:]
m=json.load(open(os.path.join(pd,"manifest.json"),encoding="utf-8"))
if names==["all"]: names=list(m)
bad=[n for n in names if n not in m]
if bad: sys.exit("unknown prop(s): "+", ".join(bad)+" (kit.sh props list)")
mp=os.path.join(out,"manifest.json"); have=json.load(open(mp,encoding="utf-8")) if os.path.exists(mp) else {}
for n in names: shutil.copy(os.path.join(pd,m[n]["file"]),out); have[n]=m[n]
json.dump(have,open(mp,"w",encoding="utf-8"),ensure_ascii=False,indent=1)
for n in names: print(f"{n:<22} {m[n].get('license','?')}"+("  CREDIT REQUIRED: run node credits.mjs ." if m[n].get("credit_required") else ""))
PY
      ;;
      *) echo "props list|get"; exit 2;; esac;;
  world) S="${2:?scene file}"; TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    if [ -f "$S" ]; then IN="$(python3 -c 'import json,sys; print(json.dumps({"scene_json": json.dumps(json.load(open(sys.argv[1])))}))' "$S")"; else IN="{\"scene\":\"$S\"}"; fi
    api POST "/repos/$R/actions/workflows/world.yml/dispatches" "{\"ref\":\"main\",\"inputs\":$IN}" >/dev/null; echo "dispatched world.yml on main"
    for _ in $(seq 1 12); do sleep 10; RID="$(api GET "/repos/$R/actions/workflows/world.yml/runs?event=workflow_dispatch&per_page=5" | python3 -c 'import sys,json;ts=sys.argv[1];r=[x for x in json.load(sys.stdin).get("workflow_runs",[]) if x["created_at"]>=ts];print(r[0]["id"] if r else "")' "$TS")"; [ -n "$RID" ] && break; done
    [ -n "${RID:-}" ] || { echo "no world run started"; exit 1; }; echo "run $RID"
    while :; do ST="$(api GET "/repos/$R/actions/runs/$RID" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["status"],d["conclusion"])')" || ST="error unknown"; echo "$(date +%T) $ST"; case "$ST" in completed*) break;; esac; sleep 20; done
    case "$ST" in *success) ;; *) api GET "/repos/$R/actions/runs/$RID/jobs" | python3 -c 'import sys,json
for j in json.load(sys.stdin)["jobs"]:
    for s in j["steps"]:
        if s["conclusion"] not in ("success","skipped"): print("FAILED STEP:",s["name"])'; exit 1;; esac
    mkdir -p kit_out; GH_TOKEN="$GH_TOKEN" GH_REPO="$R" bash "$K/gh_support.sh" get "world_$RID" kit_out; echo "$RID" > "${TMPDIR:-/tmp}/last_world_run";;
  tex) shift; IDS="$*"; [ -n "$IDS" ] || { echo "kit.sh tex <polyhaven_id>..."; exit 2; }; TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    api POST "/repos/$R/actions/workflows/textures.yml/dispatches" "{\"ref\":\"main\",\"inputs\":{\"ids\":\"$IDS\"}}" >/dev/null; echo "dispatched textures.yml on main"
    for _ in $(seq 1 12); do sleep 10; RID="$(api GET "/repos/$R/actions/workflows/textures.yml/runs?event=workflow_dispatch&per_page=5" | python3 -c 'import sys,json;ts=sys.argv[1];r=[x for x in json.load(sys.stdin).get("workflow_runs",[]) if x["created_at"]>=ts];print(r[0]["id"] if r else "")' "$TS")"; [ -n "$RID" ] && break; done
    [ -n "${RID:-}" ] || { echo "no textures run started"; exit 1; }
    while :; do ST="$(api GET "/repos/$R/actions/runs/$RID" | python3 -c 'import sys,json;d=json.load(sys.stdin);print(d["status"],d["conclusion"])')" || ST="error unknown"; echo "$(date +%T) $ST"; case "$ST" in completed*) break;; esac; sleep 15; done
    case "$ST" in *success) ;; *) echo "textures run failed"; exit 1;; esac
    mkdir -p kit_out web; GH_TOKEN="$GH_TOKEN" GH_REPO="$R" bash "$K/gh_support.sh" get "tex_$RID" kit_out; unzip -qo "kit_out/tex_$RID.zip" -d kit_out/_tex && mkdir -p web/tex && cp -r kit_out/_tex/tex/* web/tex/; ls web/tex;;
  *) sed -n 2,9p "$0"; exit 2;;
esac
