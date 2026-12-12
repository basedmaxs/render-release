# kit

Bahan untuk pembuatan video dengan skill ricksmatch.

```
kit/
  diorama-world/            pembuat dunia dan prop 3D (PNG, GLB, MP4) dari scene JSON (lihat diorama-world/SKILL.md)
  models/                   LowPoly_City_01fbx.fbx (model kota low-poly, 40 MB, belum diolah)
  assets/
    originals/              aset mentah milik pengguna (FBX, GLB, zip), tidak diubah
      cc0/                  tekstur dan model CC0 dari Poly Haven / ambientCG (tanpa kredit), lihat bagian "Aset CC0"
    CREDITS.md              kredit CC-BY yang wajib dicantumkan + daftar lisensi yang belum dikonfirmasi
  props/                    29 prop siap pakai gaya diorama (GLB) + manifest.json (22 dari aset pengguna, 7 dari CC0)
  tools/                    skrip yang membuat props/ dari assets/originals/ (bisa diulang)
```

## Prop siap pakai (`props/`)

Semua prop sudah disesuaikan dengan aturan diorama ricksmatch: tanpa tekstur (warna cat polos yang diambil dari tekstur asli,
lalu didorong ke palet diorama), matte, dasar di y = 0, ukuran dalam meter, kendaraan menghadap +z.
Semuanya lolos `check.mjs` milik skill tanpa FAIL dan tanpa WARN.

| Kelompok | Prop |
|---|---|
| Mobil (4-5 m) | `car_police`, `car_sedan_blue`, `car_hatch_lightblue`, `car_suv_white`, `car_sports_orange`, `car_sports_white`, `car_gt_sedan` |
| Motor | `moto_jawa` |
| Set besar (13,5 x 14 m) | `set_fort_royale` |
| Prop desa (CC0) | `prop_ember`, `prop_lentera`, `prop_keranjang`, `prop_kendi`, `prop_bangku`, `prop_peti`, `prop_meja` |
| Prop jalan | `street_cone`, `street_crate`, `street_carton`, `street_trashbin`, `street_bin`, `street_roadblock_a`, `street_roadblock_b`, `street_barrier_a`, `street_barrier_b`, `street_bench`, `street_oiltank`, `street_cart`, `street_fence` |

Ukuran, jumlah segitiga, sumber, dan lisensi tiap prop ada di `props/manifest.json`.

### Memakai di proyek video

1. Salin prop yang dibutuhkan ke `web/props/` di folder proyek (atau salin semuanya).
2. Di `world.ts`: `loadKit = () => loadProps(["car_police", "street_cone", ...])` (hanya nama yang disebut yang dimuat).
3. Di `build.ts`: `putProp(root, props, "car_police", x, groundY(x, z) - 0.15, z, yaw, scale)`. Ikuti `docs/forma.md` langkah 4 dan 6, lalu periksa dengan still ukuran ponsel.
4. Prop `prop_*` berlisensi CC0: tidak perlu kredit. Ukurannya ukuran asli (meter), jadi kecil di samping tokoh diorama; skalakan lewat parameter `scale` di `putProp`.
5. Prop bertanda `credit_required` di manifest (`street_*`, `moto_jawa`, CC BY) boleh dipakai, tetapi wajib dikredit: jalankan `node credits.mjs .` di proyek, tempel isi `credits.txt` ke deskripsi video. Audio pihak ketiga tidak boleh; lihat `assets/CREDITS.md`.

Batasan: roda tidak berputar (satu mesh per bahan, bukan node roda terpisah), jadi mobil bergerak dengan memindahkan seluruh prop.
Prop belum diperiksa lewat still di renderer ricksmatch; yang sudah diperiksa: bentuk, ukuran, arah depan, dan aturan gaya (`check.mjs`).

### Membuat ulang

```bash
cd kit/tools
npm i
npm run build        # membaca assets/originals/, menulis props/ dan props/manifest.json
node <skill ricksmatch>/tools/forma/check.mjs ../props
```

Warna aksen tiap prop jalan, ukuran target, dan batas segitiga diatur di `tools/build_props.mjs`.

## Aset CC0 (`assets/originals/cc0/`)

Semua dari Poly Haven dan ambientCG, berlisensi CC0: bebas dipakai, **tanpa kredit**. Rinciannya (slug, halaman sumber, tag) ada di `assets/originals/cc0/manifest.json`.

- `tekstur/<nama>/{diffuse,normal,rough}.jpg` (1K): `kayu_papan`, `kayu_kulit`, `jerami_atap`, `bambu`, `anyaman_tikar`, `tanah_sawah`, `rumput`, `kerikil_sungai`, `dinding_plester`, `genteng_tanah`, `kain`, `tali`.
  Gaya diorama kit ini tanpa tekstur, jadi tekstur dipakai sebagai bahan untuk Blender atau materi prosedural, bukan di prop `props/`.
- `model/<nama>/*.gltf` (1K): ember, lentera, keranjang, kendi, bangku, peti, meja. Dari sini dibuat `props/prop_*.glb`.

Mengunduh ulang (butuh internet; sandbox Claude memblokirnya, jadi jalankan di komputer sendiri, Colab, atau runner GitHub):

```bash
cd kit/tools
python3 fetch_cc0.py          # menulis assets/originals/cc0/ dan manifest.json
npm i && npm run build:cc0    # model CC0 -> props/prop_*.glb, menggabung ke props/manifest.json
node $(realpath <skill ricksmatch>/tools/forma/check.mjs) ../props   # pakai realpath bila folder skill berupa symlink
```

Pemilihan aset memakai kata kunci, jadi periksa `manifest.json` setelah mengunduh. Pilihan yang pernah salah dan sudah dibuang: "karung" menjadi gerobak dorong, "tong" menjadi tong peledak, "cangkir" menjadi piala kuningan. Tongkat tidak ada di Poly Haven.

## Catatan

`render.yml` mengambil file `.zip` pertama di root repo sebagai zip proyek. Karena itu jangan menaruh zip aset di root: simpan di `kit/assets/originals/`.
