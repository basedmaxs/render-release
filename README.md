# render-release

Repo ini punya dua fungsi untuk skill **ricksmatch** (video pendek vertikal 1080×1920, 30 fps, 55-75 detik, dibuat dengan kode):

1. **Server render di GitHub Actions.** Runner GitHub punya Chromium dan Whisper, sandbox tidak. Dari sini dijalankan render per potongan, pengecekan gambar (`stills`), pencocokan suara ke naskah (`timing`), render dunia dan properti kit, serta penerbitan MP4 jadi.
2. **Rumah sumber skill.** Folder [`skill/`](skill/) berisi seluruh skill (v25.1), dan [`skill-releases/`](skill-releases/) berisi file `.skill` yang siap dipasang.

![contoh: delapan frame dari proyek contoh "kereta"](images/example_kereta.jpg)

*Delapan frame dari proyek contoh `kereta` (skill v24.2), dirender di dunia diorama. Karakter di gambar adalah cast contoh milik kit (`EXAMPLE_CAST`); cerita sungguhan harus memilih cast sendiri. Contoh `kereta` sudah tidak dibawa skill v25; gambar ini disimpan sebagai dokumentasi.*

## Isi repo

| Lokasi | Isi |
|---|---|
| `.github/workflows/` | enam workflow: `render`, `publish`, `support`, `textures`, `world`, `migrate` (tabel di bawah) |
| `tools/pbr_fetch.py` | pengunduh tekstur PBR (dipakai `textures.yml`) |
| `kit/` | aset milik sendiri: `kit/assets` (sekitar 74 MB), `kit/models` (model kota, sekitar 40 MB), `kit/props` (30 file), alat adegan `kit/diorama-world/`, dan `kit/tools` |
| `skill/` | sumber lengkap skill: `SKILL.md`, `README.md`, `CHANGES.md`, `engine/`, `tools/`, `docs/`, `example/`, `props/`, `ci/` |
| `skill-releases/ricksmatch_v25_1.skill` | skill terbaru sebagai satu file (zip) untuk dipasang; versi lama (`v24_2`, `v24_3`) tetap di folder yang sama |
| `images/` | gambar contoh untuk README ini |

`skill/ci/*.yml` dan `skill/tools/pbr_fetch.py` adalah salinan dari file yang aktif di `.github/workflows/` dan `tools/`. `python3 skill/tools/repo_sync.py status` membandingkan keduanya dengan hash blob git (lihat "Sinkronisasi").

## Terbaru: v25.1 (semi one take, instruksi diringkas)

Gaya default sekarang *semi one take*: karakter berakting (menyapu, memanjat, menyetir, berlari, memalu...), kamera mengikuti aksi dan pindah ke depan wajah siapa pun yang bicara, dan langit beranimasi saat lokasi berganti. v25.1 memangkas `SKILL.md` dari 15 KB menjadi 5,8 KB tanpa mengubah mesin, alat, audio, maupun workflow. Rincian ada di [`skill/CHANGES.md`](skill/CHANGES.md). Bagian di bawah ini menjelaskan dasar v24.

## Skill ricksmatch (v24.3)

Dunia 3D diorama yang digambar dengan three.js, kartu karakter kartun yang menghadap kamera, kamera "pindah, mendarat, tahan" yang mengikuti kata narasi, suara dan musik yang disintesis dengan kode (tidak ada audio berhak cipta). Skill dipakai lewat percakapan: beri ide atau naskah suara, skill membuat cast, rencana shot, render, dan MP4.

**Yang baru di v24:**

- **v24.0, cast foziscribe.** Orang kartun di atas kerangka 3D sungguhan (bisa menoleh, berjalan tanpa kaki meluncur, duduk, dan berakting mengikuti wajah dan kata): 53 nama pakaian menurut era, 33 topi, 20 wajah, 22 pose, properti 3D di tangan. Cast lama dihapus.
- **v24.1, tata bahasa kamera yang dicek.** `node motion.mjs .` memeriksa pembukaan lokasi baru (WS/EWS dengan sesuatu yang bergerak ke arah lensa), jump cut, lompatan sumbu 180°, batas 3 push-in berturut-turut dan ritme gerak. `tools/camera_compare.py` mengukur video hasil render dan membandingkannya dengan 20 video referensi.
- **v24.2, kamera lebih sinematik.** Rack focus ke benda yang disebut narasi, preset pergantian lokasi (match cut, push-through, follow, di samping dissolve), dan handheld sangat halus (diam pada shot payoff dan reaksi).
- **v24.3, enam lokasi dalam satu take.** `engine/places.ts` hanya membangun, menyinari, dan menggambar lokasi shot yang sedang tampil (boot contoh `sets` dari 12-18 detik jadi 0,3 detik). `engine/onetake.ts` berpindah lokasi tanpa cut, tanpa dissolve, dan dengan satu slot render: kamera sendiri menyembunyikan pergantian (`sky` tilt ke langit, `whip` pan dengan blur, `trigger` pilar yang menyapu lensa). Lint menggagalkan link yang sama dua kali berturut-turut dan tiga gerakan sejenis berturut-turut. Terukur: pulau yang tak tampil tidak memperlambat frame; yang mahal adalah slot render kedua (sekitar 2 kali waktu, +770 MB).

![53 nama pakaian dalam wardrobe.ts](images/wardrobe.jpg)

*Seluruh `WARDROBE` (53 nama). Satu cerita memilih nama dari satu era dan mengubah bagiannya dengan `wear`.*

![match cut dan push-through](images/transitions.jpg)

*Dua pergantian lokasi dari contoh: match cut (tangki menara air → boiler lokomotif, di tempat yang sama pada layar) dan push-through (masuk ke jendela kabin yang menyala, lalu keluar dari jendela yang sama di lokasi berikutnya).*

## Memakai skill

Pasang `skill-releases/ricksmatch_v24_3.skill` sebagai skill, atau pakai folder `skill/` langsung. Proyek baru disiapkan dengan:

```bash
bash skill/tools/setup.sh ./proyek            # proyek dari scaffold semitake (cast contoh, tulis cast sendiri)
bash skill/tools/setup.sh ./proyek sets       # kerangka pengembangan set/dunia, tanpa cast
bash skill/tools/setup.sh ./proyek onetake    # enam lokasi dalam satu take tanpa cut (node takecheck.mjs .)
cd proyek
node build.mjs . && node selftest.mjs .       # build + 38 tes
node motion.mjs .                             # cek koreografi dan kamera (satu detik, tanpa browser)
node render.mjs stills 100,400                # gambar uji (butuh Chromium)
python3 camera_compare.py out/short.mp4       # bandingkan kamera dengan referensi
```

Dokumen utama ada di `skill/docs/`: `characters.md` (cast), `staging.md` (akting dan koreografi), `camera.md` (kamera, rack focus, preset transisi, handheld, satu take), `story-layer.md` (berkas cerita), `github-support.md` (alur GitHub).

## Workflow

| Workflow | Pemicu | Fungsi |
|---|---|---|
| `render` | manual: `title`, `chunk` (frame per job), `total`, `release_tag`, `zip` | mengambil zip proyek dari release, merender per potongan secara paralel, lalu `stitch` menjadi MP4 dan laporan QA |
| `publish` | otomatis setelah `render` selesai | menaruh MP4 jadi di release **`videos`** sebagai `<judul-pendek>.mp4`; hanya file QA kecil yang ke `support-out` |
| `support` | manual: `task` = `stills` atau `timing` (+ `frames`, `overlap`, `voice`, `script`, `lang`, `model`) | gambar uji, lembar kontak, `fillcheck`, lint `#overlap`; atau Whisper untuk `work/words.json` |
| `textures` | manual: `ids`, `res` | mengunduh tekstur CC0 Poly Haven dan mengemasnya untuk `loadPbr()` |
| `world` | manual: `scene` atau `scene_json` | render dunia dan properti dari `kit/diorama-world` |
| `migrate` | manual, sekali | memindahkan video alur lama ke release `videos` (`delete_old` hanya setelah dicek) |

## Rilis

| Rilis | Jenis | Isi |
|---|---|---|
| `v1.0` | rilis biasa | zip proyek yang dibaca `render.yml` |
| `support-out` | pre-release | hasil kecil: lembar gambar, `timing_*.zip`, laporan QA, hasil `world` dan `textures` |
| `videos` | pre-release | MP4 jadi; belum ada sampai `gh_support.sh setup` dijalankan |
| `skill-v24.3` | pre-release | catatan rilis skill; file unduhannya ada di `skill-releases/` |

## Aturan penting

- **`render.yml` mengunduh rilis *terbaru* yang bukan pre-release.** Semua rilis selain zip proyek harus pre-release, kalau tidak render akan mencari zip di tempat yang salah. Karena itu `support-out`, `videos`, dan `skill-v24.2` pre-release.
- Token GitHub hanya dipakai di dalam satu perintah (`export GH_TOKEN=...`); tidak ditulis ke berkas, URL remote, atau kit. Cabut token setelah selesai.
- Video jadi tidak diunduh ke percakapan; berikan tautan langsung dari release `videos`.
- Cast contoh (`EXAMPLE_CAST = true` di `src/outfits.ts`) tidak boleh masuk video sungguhan; `build.mjs` dan `render.mjs` berhenti selama bendera itu aktif. `ALLOW_EXAMPLE_CAST=1` hanya untuk uji kit.
- Cabang proyek (`proj-<slug>`) dibuat oleh `gh_support.sh push` dari `main` dengan semua berkas dihapus kecuali `.github/`, jadi `skill/`, `kit/`, dan README ini tidak ikut ke cabang proyek.

## Sinkronisasi dengan skill

```bash
export GH_TOKEN=...                                  # hanya untuk perintah ini
python3 skill/tools/repo_sync.py status              # same / DIFFERS / LOCAL ONLY / REPO ONLY
python3 skill/tools/repo_sync.py diff
python3 skill/tools/repo_sync.py push --yes -m "pesan"
```

`repo_sync.py` hanya memindahkan tujuh berkas CI yang dibagi (`ci/*.yml` dan `tools/pbr_fetch.py`), bukan isi `skill/`.
