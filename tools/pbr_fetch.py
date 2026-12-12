#!/usr/bin/env python3
"""PBR texture sets for engine/pbr.ts (loadPbr). Two jobs:

  pack   python3 pbr_fetch.py pack <folder|zip> <id> [--out web/tex] [--size 1024]
         Takes the maps of one material (any common naming: diff / diffuse / albedo / color / basecolor, nor_gl / normal (+ nor_dx = DirectX, green is flipped),
         rough / roughness, ao / occlusion, arm, metal / metallic) and writes <out>/<id>/<id>_diff.jpg, <id>_nor.jpg (OpenGL), <id>_arm.jpg (R = AO, G = roughness, B = metal).
  get    python3 pbr_fetch.py get <polyhaven_id>... [--out tex_dl] [--res 1k]
         Downloads CC0 sets from Poly Haven (needs network: runs on the GitHub runner, ci/textures.yml; the sandbox has none) and packs them as above.
Poly Haven assets are CC0: free for commercial use, nothing to credit. Needs Pillow + numpy.
"""
import io, json, os, re, sys, zipfile, urllib.request
import numpy as np
from PIL import Image

# Poly Haven (behind Cloudflare) answers 403 to urllib's default User-Agent, so name ourselves; urlretrieve uses this opener too.
_op = urllib.request.build_opener(); _op.addheaders = [("User-Agent", "ricksmatch-pbr-fetch/1.0 (CC0 texture download)")]; urllib.request.install_opener(_op)

KEYS = {
    "diff": r"(diff|diffuse|albedo|basecolor|base_color|color)(?!.*(nor|rough|ao))",
    "nor_gl": r"(nor_gl|normal_gl|normal(?!_dx))", "nor_dx": r"(nor_dx|normal_dx)",
    "rough": r"(rough|roughness)", "ao": r"(_ao|occlusion|ambientocclusion|^ao)", "arm": r"(_arm|orm)", "metal": r"(metal|metallic)",
}

def find(names, key):
    for n in names:
        b = os.path.basename(n).lower()
        if b.rsplit(".", 1)[-1] in ("jpg", "jpeg", "png", "exr") and re.search(KEYS[key], b) and not b.endswith(".exr"):
            return n
    return None

def load(src, name):
    if isinstance(src, zipfile.ZipFile):
        return Image.open(io.BytesIO(src.read(name)))
    return Image.open(os.path.join(src, name))

def pack(src, mid, out="web/tex", size=1024):
    if isinstance(src, str) and src.lower().endswith(".zip"):
        src = zipfile.ZipFile(src)
    names = src.namelist() if isinstance(src, zipfile.ZipFile) else [os.path.relpath(os.path.join(d, f), src) for d, _, fs in os.walk(src) for f in fs]
    d = find(names, "diff")
    if not d:
        sys.exit("no albedo / diffuse map found in " + str(names[:8]))
    os.makedirs(os.path.join(out, mid), exist_ok=True)
    rs = lambda im, mode: im.convert(mode).resize((size, size), Image.LANCZOS)
    rs(load(src, d), "RGB").save(os.path.join(out, mid, f"{mid}_diff.jpg"), quality=92)
    n = find(names, "nor_gl"); dx = find(names, "nor_dx") if not n else None
    if n or dx:
        a = np.array(rs(load(src, n or dx), "RGB"))
        if dx:
            a[..., 1] = 255 - a[..., 1]
        Image.fromarray(a).save(os.path.join(out, mid, f"{mid}_nor.jpg"), quality=92)
    arm = find(names, "arm")
    if arm:
        rs(load(src, arm), "RGB").save(os.path.join(out, mid, f"{mid}_arm.jpg"), quality=92)
    else:
        planes = []
        for key, default in (("ao", 255), ("rough", 255), ("metal", 0)):
            f = find(names, key)
            planes.append(np.array(rs(load(src, f), "L")) if f else np.full((size, size), default, np.uint8))
        Image.fromarray(np.dstack(planes)).save(os.path.join(out, mid, f"{mid}_arm.jpg"), quality=92)
    print("packed", os.path.join(out, mid), "(diff, nor, arm)")

def get(ids, out="tex_dl", res="1k"):
    for pid in ids:
        files = json.load(urllib.request.urlopen(f"https://api.polyhaven.com/files/{pid}"))
        tmp = os.path.join(out, "_raw", pid); os.makedirs(tmp, exist_ok=True)
        for m in ("Diffuse", "nor_gl", "Rough", "AO", "arm", "Metal"):
            try:
                u = files[m][res].get("jpg") or files[m][res].get("png")
                u = u["url"]; urllib.request.urlretrieve(u, os.path.join(tmp, f"{pid}_{m.lower()}" + os.path.splitext(u)[1]))
            except Exception as e:
                print("skip", pid, m, "-", e)
        pack(tmp, pid, out, int(res.rstrip("k")) * 1024)

if __name__ == "__main__":
    a = sys.argv[1:]
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    if not a or a[0] not in ("pack", "get"):
        sys.exit(__doc__)
    pos = [x for i, x in enumerate(a[1:], 1) if not x.startswith("--") and not (i > 1 and a[i - 1].startswith("--"))]
    if a[0] == "pack":
        pack(pos[0], pos[1], opt("--out", "web/tex"), int(opt("--size", 1024)))
    else:
        get(pos, opt("--out", "tex_dl"), opt("--res", "1k"))
