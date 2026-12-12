#!/usr/bin/env python3
"""
fetch_cc0.py - unduh tekstur dan model CC0 (tanpa kredit) untuk kit.

Sumber utama : Poly Haven (semua aset CC0)
Cadangan     : ambientCG  (semua aset CC0), hanya untuk tekstur

Hasil (di --out, bawaan kit/assets/originals/cc0):
  tekstur/<nama>/{diffuse,normal,rough}.jpg     1K
  model/<nama>/<slug>.gltf (+ .bin dan tekstur) 1K, siap dibaca kit/tools/adapt.mjs
  manifest.json                                 slug, halaman sumber, lisensi, nama, tag

Hanya pustaka standar Python. Jalan di runner GitHub atau Google Colab.
Aset dipilih lewat kata kunci; baca daftar HASIL di akhir (OK / MISS) dan manifest.json.
"""
import argparse, io, json, os, re, sys, time, zipfile
import urllib.parse, urllib.request

UA = "render-release-kit-fetch/1.0 (personal animation project)"
PH_API = "https://api.polyhaven.com"
ACG_API = "https://ambientcg.com/api/v2/full_json"
MAX_MODEL_BYTES = 30 * 1024 * 1024

TEXTURES = [
    ("kayu_papan",      ["wood planks", "planks", "wood floor"]),
    ("kayu_kulit",      ["tree bark", "bark", "timber", "log"]),
    ("jerami_atap",     ["thatch", "straw", "hay", "dry grass"]),
    ("bambu",           ["bamboo", "cane", "reed"]),
    ("anyaman_tikar",   ["woven", "wicker", "rattan", "basket weave"]),
    ("tanah_sawah",     ["mud", "wet soil", "dirt"]),
    ("rumput",          ["grass", "meadow"]),
    ("kerikil_sungai",  ["pebbles", "gravel", "river rock"]),
    ("dinding_plester", ["plaster", "stucco", "painted wall"]),
    ("genteng_tanah",   ["roof tiles", "clay tiles", "terracotta"]),
    ("kain",            ["fabric", "cloth", "linen", "cotton"]),
    ("tali",            ["rope", "twine"]),
]

MODELS = [
    ("ember",      ["bucket", "pail"]),
    ("lentera",    ["lantern", "oil lamp"]),
    ("keranjang",  ["basket", "wicker basket"]),
    ("kendi_pot",  ["clay pot", "pot", "jug", "vase"]),
    ("bangku",     ["stool", "bench", "wooden chair"]),
    ("peti_kayu",  ["wooden crate", "crate"]),
    ("karung",     ["sack", "burlap"]),
    ("meja_kecil", ["wooden table", "table"]),
    ("tongkat",    ["walking stick", "cane"]),
    ("cangkir",    ["cup", "mug"]),
    ("tong",       ["barrel"]),
]


def http_json(url, retries=3):
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.loads(r.read().decode("utf-8"))
        except Exception as e:
            last = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(f"gagal ambil {url}: {last}")


def http_file(url, dest, retries=3):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    last = None
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r, open(dest, "wb") as f:
                while True:
                    chunk = r.read(1 << 16)
                    if not chunk:
                        break
                    f.write(chunk)
            return os.path.getsize(dest)
        except Exception as e:
            last = e
            time.sleep(1.5 * (i + 1))
    raise RuntimeError(f"gagal unduh {url}: {last}")


def words(s):
    return set(re.findall(r"[a-z0-9]+", s.lower()))


def score(slug, info, kw):
    kws = words(kw)
    if not kws:
        return 0
    text = words(slug.replace("_", " ")) | words(info.get("name", ""))
    tags, cats = set(), set()
    for t in info.get("tags", []) or []:
        tags |= words(str(t))
    for c in info.get("categories", []) or []:
        cats |= words(str(c))
    if not all((k in text or k in tags or k in cats) for k in kws):
        return 0
    return sum(3 * (k in text) + 2 * (k in tags) + (k in cats) for k in kws)


def pick(catalog, kws, used):
    for kw in kws:
        best, best_s = None, 0
        for slug, info in catalog.items():
            if slug in used:
                continue
            s = score(slug, info, kw)
            if s > best_s:
                best, best_s = slug, s
        if best:
            return best, kw
    return None, None


def first_url(node, res_pref=("1k", "2k")):
    if not isinstance(node, dict):
        return None
    for res in res_pref:
        if res in node:
            for fmt in ("jpg", "png"):
                if fmt in node[res] and "url" in node[res][fmt]:
                    return node[res][fmt]["url"], fmt
    return None


def ph_texture(slug, info, out, manifest, local):
    files = http_json(f"{PH_API}/files/{slug}")
    got = {}
    for label, keys in (("diffuse", ("Diffuse", "diff")), ("normal", ("nor_gl",)), ("rough", ("Rough", "rough"))):
        for k in keys:
            r = first_url(files.get(k))
            if r:
                url, fmt = r
                dest = os.path.join(out, "tekstur", local, f"{label}.{fmt}")
                http_file(url, dest)
                got[label] = os.path.relpath(dest, out)
                break
    if "diffuse" not in got:
        raise RuntimeError("tidak ada peta diffuse")
    manifest.append({"local": local, "type": "texture", "source": "polyhaven", "slug": slug,
                     "name": info.get("name"), "tags": info.get("tags"),
                     "page": f"https://polyhaven.com/a/{slug}", "license": "CC0", "files": got})


def ph_model(slug, info, out, manifest, local):
    files = http_json(f"{PH_API}/files/{slug}")
    gl = files.get("gltf", {})
    res = "1k" if "1k" in gl else (sorted(gl)[0] if gl else None)
    if not res or "gltf" not in gl[res]:
        raise RuntimeError("tidak ada file gltf")
    node = gl[res]["gltf"]
    inc = node.get("include") or {}
    total = node.get("size", 0) + sum(v.get("size", 0) for v in inc.values())
    if total > MAX_MODEL_BYTES:
        raise RuntimeError(f"terlalu besar ({total / 1e6:.0f} MB)")
    base = os.path.join(out, "model", local)
    main_f = os.path.join(base, f"{slug}.gltf")
    http_file(node["url"], main_f)
    saved = [os.path.relpath(main_f, out)]
    for rel, v in inc.items():
        dest = os.path.join(base, rel)
        http_file(v["url"], dest)
        saved.append(os.path.relpath(dest, out))
    manifest.append({"local": local, "type": "model", "source": "polyhaven", "slug": slug,
                     "name": info.get("name"), "tags": info.get("tags"),
                     "page": f"https://polyhaven.com/a/{slug}", "license": "CC0", "files": saved})


def acg_texture(kws, out, manifest, local):
    for kw in kws:
        q = urllib.parse.urlencode({"q": kw, "type": "Material", "sort": "Popular", "limit": 5, "include": "downloadData"})
        data = http_json(f"{ACG_API}?{q}")
        for a in data.get("foundAssets", []):
            dl = (a.get("downloadFolders", {}).get("default", {}).get("downloadFiletypeCategories", {})
                   .get("zip", {}).get("downloads", []))
            link = next((d["downloadLink"] for d in dl if d.get("attribute") == "1K-JPG"), None)
            if not link:
                continue
            dest_dir = os.path.join(out, "tekstur", local)
            os.makedirs(dest_dir, exist_ok=True)
            req = urllib.request.Request(link, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=180) as r:
                z = zipfile.ZipFile(io.BytesIO(r.read()))
            names = []
            for n in z.namelist():
                low = n.lower()
                if low.endswith(".jpg") and any(t in low for t in ("color", "normalgl", "roughness")):
                    z.extract(n, dest_dir)
                    names.append(os.path.relpath(os.path.join(dest_dir, n), out))
            if names:
                manifest.append({"local": local, "type": "texture", "source": "ambientcg", "slug": a["assetId"],
                                 "page": f"https://ambientcg.com/view?id={a['assetId']}", "license": "CC0", "files": names})
                return a["assetId"]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "originals", "cc0"))
    ap.add_argument("--no-models", action="store_true")
    ap.add_argument("--no-textures", action="store_true")
    args = ap.parse_args()
    out = os.path.normpath(args.out)
    os.makedirs(out, exist_ok=True)
    manifest, report = [], []

    print("Mengambil katalog Poly Haven ...", flush=True)
    tex_cat = {} if args.no_textures else http_json(f"{PH_API}/assets?t=textures")
    mod_cat = {} if args.no_models else http_json(f"{PH_API}/assets?t=models")

    used = set()
    for local, kws in ([] if args.no_textures else TEXTURES):
        slug, kw = pick(tex_cat, kws, used)
        try:
            if not slug:
                raise RuntimeError("tidak ada yang cocok di Poly Haven")
            ph_texture(slug, tex_cat[slug], out, manifest, local)
            used.add(slug)
            report.append(("OK  ", local, f"polyhaven:{slug} ('{kw}')"))
        except Exception as e:
            try:
                aid = acg_texture(kws, out, manifest, local)
                report.append(("OK  ", local, f"ambientcg:{aid}") if aid else ("MISS", local, str(e)))
            except Exception as e2:
                report.append(("MISS", local, f"{e}; ambientCG: {e2}"))

    used = set()
    for local, kws in ([] if args.no_models else MODELS):
        slug, kw = pick(mod_cat, kws, used)
        try:
            if not slug:
                raise RuntimeError("tidak ada yang cocok")
            ph_model(slug, mod_cat[slug], out, manifest, local)
            used.add(slug)
            report.append(("OK  ", local, f"polyhaven:{slug} ('{kw}')"))
        except Exception as e:
            report.append(("MISS", local, str(e)))

    with open(os.path.join(out, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump({"note": "Semua aset CC0: tidak perlu kredit.", "assets": manifest}, f, indent=1, ensure_ascii=False)

    print("\nHASIL")
    for st, local, msg in report:
        print(f"  {st} {local:16s} {msg}")
    miss = [r for r in report if r[0] == "MISS"]
    print(f"\n{len(report) - len(miss)} berhasil, {len(miss)} tidak ketemu. Manifest: {out}/manifest.json", flush=True)
    # gagal total (tidak ada satu pun aset) = job gagal
    return 0 if len(report) > len(miss) else 1


if __name__ == "__main__":
    sys.exit(main())
