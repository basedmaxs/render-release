# render-release

Repo ini punya dua fungsi untuk skill **ricksmatch** (video pendek vertikal 1080×1920, 30 fps, 55-75 detik, dibuat dengan kode):

1. **Server render di GitHub Actions.** Runner GitHub punya Chromium dan Whisper, sandbox tidak. Dari sini dijalankan render per potongan, pengecekan gambar (`stills`), pencocokan suara ke naskah (`timing`), render dunia dan properti kit, serta penerbitan MP4 jadi.
2. **Rumah sumber skill.** Folder [`skill/`](skill/) berisi seluruh skill (**v26**), dan [`skill-releases/`](skill-releases/) berisi file `.skill` yang siap dipasang.

## Isi repo

| Lokasi | Isi |
|---|---|
| `.github/workflows/` | enam workflow: `render`, `publish`, `support`, `textures`, `world`, `migrate` (tabel di bawah) |
| `tools/pbr_fetch.py` | pengunduh tekstur PBR (dipakai `textures.yml`) |
| `kit/` | aset milik sendiri: `kit/assets` (sekitar 74 MB), `kit/models` (model kota, sekitar 40 MB), `kit/props` (30 file), alat adegan `kit/diorama-world/`, dan `kit/tools` |
| `skill/` | sumber lengkap skill: `SKILL.md`, `README.md`, `CHANGES.md`, `audio/`, `ci/`, `docs/`, `engine/`, `example/`, `props/`, `tools/`, `vendor/`. Isinya sama persis dengan `ricksmatch_v26.skill`, ditambah `CHANGES.md` |
| `skill-releases/` | skill sebagai satu file (zip) untuk dipasang: `ricksmatch_v26.skill` (terbaru), `v25_1`, `v24_3`, `v24_2` |
| `images/` | gambar contoh untuk README ini (dari skill v24, gaya klasik) |

`skill/ci/*.yml` dan `skill/tools/pbr_fetch.py` adalah salinan dari file yang aktif di `.github/workflows/` dan `tools/`. `python3 skill/tools/repo_sync.py status` membandingkan keduanya dengan hash blob git (lihat "Sinkronisasi").

## Skill ricksmatch (v26)

Dari ide atau rekaman suara menjadi MP4 vertikal, lewat percakapan: skill menyusun naskah, cast, rencana kamera, render, musik, dan QA. Keluarannya 1080×1920, 30 fps, 55-75 detik, teks kata-demi-kata dibakar ke gambar, -14 LUFS, berbahasa Indonesia (bawaan) atau Inggris.

- **Kamera narator aktif (bawaan).** Kamera adalah narator kedua: suara mengatakan apa yang terjadi, kamera menentukan ke mana penonton melihat dan apa yang mereka rasakan, dan sudah tiba 8-15 frame sebelum kata kuncinya. Setiap kalimat narasi mendapat satu beat dengan **job** dan **alasan**: `ESTABLISH`, `POINT` (rack focus ke benda yang disebut), `FOLLOW`, `COMPARE`, `REVEAL`, `REACT`, `EXPLAIN`, `ESCALATE`, `PAYOFF`. Opsi `tone` ("awe" atau "small") membuat sudut lensa ikut berkomentar.
- **Dari suara ke kamera.** `narrate.py` memecah suara per kalimat dan mengusulkan job serta kata kuncinya (`work/NARRATION.md`); `node motion.mjs .` memeriksa kamera terhadap kalimat itu (`NARRATE`, `JOB`, `WHY`, `JOBRUN`, `PAYOFF`, `REVEALHOLD`).
- **Pergantian lokasi** lewat preset (`via`: dissolve, match cut, push-through, follow); tata bahasa cut (`OPEN`, `JUMP`, `AXIS`, `PUSH`, `RHYTHM`) tetap dicek. Minimal 6 lokasi per 60 detik.
- **Karakter berakting.** Orang kartun di atas kerangka 3D (cast foziscribe: 53 nama pakaian menurut era, 33 topi, 20 wajah, 22 pose). Mereka menyapu, memanjat, menyetir, berlari, memalu, menggali.
- **Dunia 3D dengan permukaan PBR** yang digambar kode (batu, kerikil, papan, tanah, plester, genteng, logam), tujuh tempat siap pakai (ngarai, aula singgasana, halaman istana, laut badai, aula stasiun, dek kapal, dapur kapal), dan teks di dalam dunia (spanduk, papan nama, koran).
- **Suara orisinal.** Musik dan efek suara disintesis kode: tanpa rekaman, tanpa unduhan, tanpa kredit.

Riwayat lengkap ada di [`skill/CHANGES.md`](skill/CHANGES.md).

## Memakai skill

Pasang `skill-releases/ricksmatch_v26.skill` sebagai skill, atau pakai folder `skill/` langsung. Proyek baru disiapkan dengan:

```bash
bash skill/tools/setup.sh ./proyek            # scaffold narrator (bawaan; cast contoh, tulis cast sendiri)
bash skill/tools/setup.sh ./proyek sets       # kerangka pengembangan set/dunia, tanpa cast
cd proyek
python3 timing.py suara.mp3 naskah.txt --out work   # setelah rekaman suara siap
python3 narrate.py                            # rencana narator: satu job kamera per kalimat (work/NARRATION.md)
ALLOW_EXAMPLE_CAST=1 node build.mjs .         # build (cast contoh hanya boleh untuk uji kit)
node selftest.mjs .                           # 65 tes
node motion.mjs .                             # cek koreografi, kamera, dan narator (tanpa browser)
node render.mjs stills 30,200                 # gambar uji (butuh Chromium)
python3 camera_compare.py out/short.mp4       # bandingkan kamera dengan referensi
```

Untuk cerita sungguhan, tulis `src/outfits.ts` sendiri dan set `EXAMPLE_CAST = false`; tanpa itu `build.mjs` dan `render.mjs` berhenti. Butuh Node 22.13+, Python 3, ffmpeg, dan Chromium untuk Playwright.

Dokumen ada di `skill/docs/`, satu halaman per tahap. Mulai dari `narrator.md` (kamera narator aktif), lalu `story-layer.md` (berkas cerita), `characters.md` (cast), `acts.md` (karakter berakting), `staging.md` (koreografi), `camera.md` (preset kamera dan tata bahasa cut), dan `github-support.md` (alur GitHub).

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
| `videos` | pre-release | MP4 jadi, satu file per video |
| `skill-v24.2` | pre-release | catatan rilis skill v24.2. Skill terbaru tidak punya rilis GitHub; file unduhannya ada di `skill-releases/` |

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

`repo_sync.py` hanya memindahkan tujuh berkas CI yang dibagi (`ci/*.yml` dan `tools/pbr_fetch.py`), bukan isi `skill/`. Isi `skill/` dijaga sama dengan paket `.skill` terbaru: kalau skill berubah, perbarui `skill/` dalam satu commit, tambahkan paket baru ke `skill-releases/`, dan catat perubahannya di `skill/CHANGES.md`. Cabang `proj-*` tidak disentuh.

## Riwayat dan galeri

- **v26:** kamera narator aktif menggantikan gaya semi one take (`narrate.py`, job per kalimat, lint `NARRATE` dan kawan-kawannya).
- **v25.1:** `SKILL.md` diringkas dari 15 KB menjadi 5,8 KB tanpa mengubah mesin, alat, audio, maupun workflow.
- **v25:** gaya semi one take (dihapus di v26), karakter yang berakting, kamera yang mengikuti dan menghadap pembicara.
- **v24.3:** enam lokasi dalam satu take (`engine/places.ts`; `onetake.ts` dihapus di v26).
- **v24.2:** rack focus, preset pergantian lokasi, handheld halus.
- **v24.1:** tata bahasa kamera yang dicek (`motion.mjs`, `camera_compare.py`).
- **v24.0:** cast foziscribe.

Gambar di bawah berasal dari skill v24 (gaya klasik); contoh `kereta` sudah tidak dibawa skill v25 dan gambarnya disimpan sebagai dokumentasi.

![contoh: delapan frame dari proyek contoh "kereta"](images/example_kereta.jpg)

*Delapan frame dari proyek contoh `kereta` (skill v24.2), dirender di dunia diorama. Karakter di gambar adalah cast contoh milik kit (`EXAMPLE_CAST`); cerita sungguhan harus memilih cast sendiri.*

![53 nama pakaian dalam wardrobe.ts](images/wardrobe.jpg)

*Seluruh `WARDROBE` (53 nama). Satu cerita memilih nama dari satu era dan mengubah bagiannya dengan `wear`.*

![match cut dan push-through](images/transitions.jpg)

*Dua pergantian lokasi dari contoh: match cut (tangki menara air → boiler lokomotif, di tempat yang sama pada layar) dan push-through (masuk ke jendela kabin yang menyala, lalu keluar dari jendela yang sama di lokasi berikutnya).*
