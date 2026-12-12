# Kredit dan lisensi aset

Berkas asli ada di `kit/assets/originals/`. Versi yang sudah disesuaikan dengan gaya diorama ada di `kit/props/`.
Video yang memakai prop bertanda **wajib kredit** harus menyertakan baris kreditnya (di deskripsi video atau berkas kredit yang dikirim bersama video).

## Aturan lisensi

- **Aset visual** (model 3D, tekstur, gambar): CC0 dan **CC BY boleh dipakai**. Prop CC BY wajib dikredit.
- **Audio: tidak boleh ada audio pihak ketiga**, apa pun lisensinya (termasuk CC0 dan CC BY). Semua suara dan musik dibuat dari kode oleh skill.
- Teks kredit tiap prop CC BY ada di `props/manifest.json` (kolom `credit`). Skill membuat daftarnya otomatis: `node credits.mjs .` menulis `credits.txt` (tempel ke deskripsi video) dan menambahkannya ke `qa_report.txt`. Aset CC BY lain (tekstur, gambar) ditulis satu baris per baris di `work/credits_extra.txt` di proyek.

## Wajib kredit (CC-BY-4.0)

Teks kredit di bawah disalin dari berkas `license.txt` yang ada di dalam masing-masing zip.

**Street Props** (prop: `street_*`, 13 benda)
This work is based on "Street Props" (https://sketchfab.com/3d-models/street-props-741e544242a9481fa54c1f7bca6e92b2) by syedraza (https://sketchfab.com/syedraza) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

**Motorcycle - Custom Bike "JAWA" (LOW-POLY)** (prop: `moto_jawa`)
This work is based on "Motorcycle - Custom Bike "JAWA" (LOW-POLY)" (https://sketchfab.com/3d-models/motorcycle-custom-bike-jawa-low-poly-13771fe558604aedae09b5157029e790) by kreems (https://sketchfab.com/kreems) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)

Perubahan yang dibuat pada model-model ini: tekstur diganti warna cat polos, material digabung, jumlah segitiga dikurangi, ukuran dan posisi disesuaikan, dan (untuk street props) dipecah menjadi benda terpisah. CC-BY mengizinkan perubahan selama dicantumkan.

## CC0 (tanpa kredit)

Semua isi `kit/assets/originals/cc0/` dan prop `props/prop_*` berlisensi CC0 (Poly Haven, ambientCG): tidak perlu kredit. Sumber tiap aset ada di `assets/originals/cc0/manifest.json`. Kredit sukarela tetap dihargai pembuatnya, tetapi tidak diwajibkan.

## Sumber dan lisensi belum dikonfirmasi

Tidak ada berkas lisensi di dalam berkas-berkas ini, jadi sumber dan lisensinya belum bisa dipastikan. Mohon diisi pemiliknya:

| Berkas asli | Prop hasil | Sumber / lisensi |
|---|---|---|
| `Cop.fbx`, `NormalCar1.fbx`, `NormalCar2.fbx`, `SUV.fbx`, `SportsCar.fbx`, `SportsCar2.fbx` (+ `SportCarTextures.rar`) | `car_police`, `car_sedan_blue`, `car_hatch_lightblue`, `car_suv_white`, `car_sports_orange`, `car_sports_white` | ... |
| `sedan.glb` | `car_gt_sedan` | ... |
| `fort_royale.glb` | `set_fort_royale` | ... |
| `kit/models/LowPoly_City_01fbx.fbx` | (belum diolah) | ... |

Repo ini publik. Berkas yang lisensinya tidak mengizinkan distribusi ulang sebaiknya tidak disimpan di repo publik (jadikan repo privat, atau hapus berkasnya).

## Sudah dipindahkan tapi belum dipakai

`vehicle-kit-real-interior.zip` berisi 67 model (21 mobil Rgsdev dan 46 perahu/pelabuhan Kenney) untuk skill varian lain (`real-interior`). Menurut `LICENSES.txt` di dalamnya, keduanya CC0 (kredit tidak wajib). Zip ini disimpan apa adanya dan belum dikonversi ke prop diorama.
