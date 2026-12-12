# kit

Bahan untuk pembuatan video dengan skill ricksmatch.

```
kit/
  diorama-world/            pembuat dunia dan prop 3D (PNG, GLB, MP4) dari scene JSON (lihat diorama-world/SKILL.md)
  models/                   LowPoly_City_01fbx.fbx (model kota low-poly, 40 MB, belum diolah)
  assets/
    originals/              aset mentah milik pengguna (FBX, GLB, zip), tidak diubah
    CREDITS.md              kredit CC-BY yang wajib dicantumkan + daftar lisensi yang belum dikonfirmasi
  props/                    22 prop siap pakai gaya diorama (GLB) + manifest.json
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
| Prop jalan | `street_cone`, `street_crate`, `street_carton`, `street_trashbin`, `street_bin`, `street_roadblock_a`, `street_roadblock_b`, `street_barrier_a`, `street_barrier_b`, `street_bench`, `street_oiltank`, `street_cart`, `street_fence` |

Ukuran, jumlah segitiga, sumber, dan lisensi tiap prop ada di `props/manifest.json`.

### Memakai di proyek video

1. Salin prop yang dibutuhkan ke `web/props/` di folder proyek (atau salin semuanya).
2. Di `world.ts`: `loadKit = () => loadProps(["car_police", "street_cone", ...])` (hanya nama yang disebut yang dimuat).
3. Di `build.ts`: `putProp(root, props, "car_police", x, groundY(x, z) - 0.15, z, yaw, scale)`. Ikuti `docs/forma.md` langkah 4 dan 6, lalu periksa dengan still ukuran ponsel.
4. Prop bertanda `credit_required` di manifest (`street_*`, `moto_jawa`) wajib dikredit: lihat `assets/CREDITS.md`.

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

## Catatan

`render.yml` mengambil file `.zip` pertama di root repo sebagai zip proyek. Karena itu jangan menaruh zip aset di root: simpan di `kit/assets/originals/`.
