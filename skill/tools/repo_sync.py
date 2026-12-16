#!/usr/bin/env python3
"""Keep the skill and the GitHub repo in step (rule in SKILL.md: updating the skill means updating the repo).

  python3 tools/repo_sync.py status                 compare every file in ci/repo_map.txt with the repo's main (exit 1 if any differs)
  python3 tools/repo_sync.py diff   [paths...]      unified diff, skill vs repo
  python3 tools/repo_sync.py pull   [paths...]      copy the repo's version INTO the skill (when the repo is ahead)
  python3 tools/repo_sync.py push   [paths...] [-m "message"] [--yes]
                                                    copy the skill's version TO the repo's main, one commit per file;
                                                    without --yes it only lists what it would push (dry run)
Environment: GH_TOKEN (required; fine-grained, this repo only, Contents + Workflows write; never printed, never written),
GH_REPO (default basedmaxs/render-release), GH_BRANCH (main), GH_API (https://api.github.com), SKILL_DIR (default: the folder above tools/).
Never deletes anything in the repo. Compares git blob hashes, so "same" means byte-identical."""
import base64, difflib, hashlib, json, os, sys, urllib.error, urllib.request

SKILL = os.environ.get("SKILL_DIR") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.environ.get("GH_REPO", "basedmaxs/render-release")
BRANCH = os.environ.get("GH_BRANCH", "main")
API = os.environ.get("GH_API", "https://api.github.com").rstrip("/")
TOKEN = os.environ.get("GH_TOKEN", "")


def die(msg, code=2):
    print(msg.replace(TOKEN, "***") if TOKEN else msg, file=sys.stderr)
    sys.exit(code)


def call(method, path, body=None, raw=False):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, method=method, data=data)
    req.add_header("Authorization", "Bearer " + TOKEN)        # urllib: the token is not on any command line
    req.add_header("Accept", "application/vnd.github.raw+json" if raw else "application/vnd.github+json")
    req.add_header("X-GitHub-Api-Version", "2022-11-28")
    req.add_header("User-Agent", "ricksmatch-repo-sync")
    if data is not None: req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            out = r.read()
            return out if raw else json.loads(out or b"{}")
    except urllib.error.HTTPError as e:
        hint = " (the token needs Contents + Workflows write on this repo)" if e.code in (403, 404) and method == "PUT" else ""
        die(f"GitHub {method} {path} -> HTTP {e.code}: {e.read().decode('utf8', 'ignore')[:300]}{hint}")
    except urllib.error.URLError as e:
        die(f"GitHub unreachable: {e.reason}")


def blob_sha(b):
    return hashlib.sha1(b"blob %d\0" % len(b) + b).hexdigest()


def load_map():
    pairs = []
    for line in open(os.path.join(SKILL, "ci", "repo_map.txt"), encoding="utf8"):
        line = line.split("#", 1)[0].strip()
        if line:
            a, b = line.split()
            pairs.append((a, b))
    return pairs


def main():
    argv = sys.argv[1:]
    if not argv or argv[0] not in ("status", "diff", "pull", "push"): die(__doc__, 2)
    cmd, rest = argv[0], argv[1:]
    yes = "--yes" in rest
    msg = "skill update"
    if "-m" in rest:
        i = rest.index("-m"); msg = rest[i + 1] if i + 1 < len(rest) else die("-m needs a message")
        rest = rest[:i] + rest[i + 2:]
    want = [a for a in rest if not a.startswith("--")]
    if not TOKEN: die("GH_TOKEN is not set (export it inside the command; never write it to a file).")

    tree = call("GET", f"/repos/{REPO}/git/trees/{BRANCH}?recursive=1")
    if tree.get("truncated"): print("WARNING: the repo tree is truncated; results may be incomplete", file=sys.stderr)
    remote = {e["path"]: e["sha"] for e in tree.get("tree", []) if e["type"] == "blob"}

    rows = []
    for local, rpath in load_map():
        if want and local not in want and rpath not in want: continue
        lp = os.path.join(SKILL, local)
        lb = open(lp, "rb").read() if os.path.exists(lp) else None
        rs = remote.get(rpath)
        if lb is None and rs is None: state = "MISSING BOTH"
        elif lb is None: state = "REPO ONLY"
        elif rs is None: state = "LOCAL ONLY"
        else: state = "same" if blob_sha(lb) == rs else "DIFFERS"
        rows.append((local, rpath, lb, state))

    if cmd == "status" or cmd == "push" and not yes:
        for local, rpath, _, state in rows: print(f"{state:12s} {local}  ->  {REPO}:{BRANCH}/{rpath}")
        if cmd == "push":
            todo = [r for r in rows if r[3] in ("DIFFERS", "LOCAL ONLY")]
            print(f"\nDRY RUN: {len(todo)} file(s) would be pushed to {REPO}:{BRANCH}. Read `diff` first (the repo may be ahead), then add --yes.")
        sys.exit(0 if all(r[3] == "same" for r in rows) else 1)

    if cmd == "diff":
        for local, rpath, lb, state in rows:
            if state != "DIFFERS": print(f"== {local}: {state}"); continue
            rb = call("GET", f"/repos/{REPO}/contents/{rpath}?ref={BRANCH}", raw=True)
            d = list(difflib.unified_diff(rb.decode("utf8", "replace").splitlines(), lb.decode("utf8", "replace").splitlines(),
                                          f"repo:{rpath}", f"skill:{local}", lineterm="", n=1))
            print(f"== {local}: {len(d)} diff lines (- repo, + skill)"); print("\n".join(d[:200]))
        return

    if cmd == "pull":
        for local, rpath, lb, state in rows:
            if state in ("DIFFERS", "REPO ONLY"):
                rb = call("GET", f"/repos/{REPO}/contents/{rpath}?ref={BRANCH}", raw=True)
                lp = os.path.join(SKILL, local); os.makedirs(os.path.dirname(lp), exist_ok=True); open(lp, "wb").write(rb)
                print(f"pulled   {local}  <-  repo")
            else: print(f"{state:8s} {local}")
        return

    # push --yes
    failed = 0
    for local, rpath, lb, state in rows:
        if state not in ("DIFFERS", "LOCAL ONLY"): print(f"{state:12s} {local}"); continue
        body = {"message": f"{msg}: {rpath}", "content": base64.b64encode(lb).decode(), "branch": BRANCH}
        if rpath in remote: body["sha"] = remote[rpath]
        r = call("PUT", f"/repos/{REPO}/contents/{rpath}", body)
        print(f"pushed       {local}  ->  commit {r.get('commit', {}).get('sha', '?')[:7]}")
    fresh = {e["path"]: e["sha"] for e in call("GET", f"/repos/{REPO}/git/trees/{BRANCH}?recursive=1").get("tree", []) if e["type"] == "blob"}
    bad = [l for l, rp, b, s in rows if b is not None and fresh.get(rp) != blob_sha(b)]
    print("after push: " + ("every mapped file is identical to the repo" if not bad else "STILL DIFFERENT: " + ", ".join(bad)))
    sys.exit(1 if bad else 0)


main()
