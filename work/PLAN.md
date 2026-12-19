# PLAN: Fajar dan ikejime (voiceover 55,36 s, TOTAL 1682 frame, Whisper OK, 146 kata)

Bahasa: Indonesia. Gaya: SEMI ONE TAKE (default). Era: masa kini, Indonesia.
Tidak ada darah dan tidak ada adegan grafis: kawat dan ikan ditunjukkan kartun, dari jauh atau sebagai bayangan/INSERT pada kawat.

## Tokoh (cast table)
| tokoh | peran | wardrobe + wear | pengenal | warna |
|---|---|---|---|---|
| Fajar | tamu yang ikut melaut, penonton yang awalnya jijik | `adult`, wear: topi `cap` | topi merah + rompi pelampung | badan biru #2f7fb5, topi merah |
| Nelayan senior | ahli ikejime | `farmer` (topi caping) + `beard`, celemek karet | janggut putih + celemek oranye + kawat baja di tangan | badan kuning tua #c9a227 |
| Chef sushi | tempat akhir daging segar | `chef` | topi chef + pisau panjang | putih, celemek abu |
| Pedagang ikan | daging lembek dan amis di pasar | `worker` + `towel` di bahu | handuk di bahu | badan hijau pudar |

Aksi (`acts`) per tokoh: Fajar berpaling dan menutup mulut, menunjuk menegur; nelayan menahan tuna, menusuk dengan kawat, menjelaskan sambil menunjuk; chef mengiris; pedagang mengibas lalat dan menunjuk daging lembek.

## Lokasi (minimal 6 untuk 56 s)
| # | tempat | isi | waktu (detik) | cahaya | total di layar |
|---|---|---|---|---|---|
| 1 | dek-pagi: dek kapal kayu nelayan, subuh | Fajar berpaling, tuna naik ke dek, ikejime, Fajar menegur, nelayan menjelaskan | 0,3-15,1 dan 19,8-27,5 | golden | sekitar 23 s |
| 2 | lelang-ikan: balai lelang tuna | "daging ikan mahal" (tuna berjajar, palu lelang) | 16,3-19,5 | day | sekitar 3,2 s |
| 3 | dek-siang: dek kapal besi berkarat, terik | ikan dibiarkan menggelepar sampai kehabisan napas | 27,5-31,8 | day | sekitar 4,3 s |
| 4 | dalam-ikan: set abstrak penampang otot dan tulang belakang | otot panik membakar energi menjadi asam laktat; jalur saraf diputus; energi utuh berubah gurih | 31,8-36,1 dan 41,5-50,5 | indoor | sekitar 13 s |
| 5 | pasar-ikan: lapak ikan, lalat | daging lembek, asam, amis | 36,1-41,5 | day | sekitar 5,4 s |
| 6 | dapur-sushi: meja chef | daging kencang, manis, segar berhari-hari | 50,5-55,4 | golden | sekitar 4,9 s |

Perpindahan tempat (tersembunyi, tanpa dissolve): sky tilt dengan langit teranimasi (1 ke 2, 4 ke 5), whip pan (2 ke 3, 5 ke 4), trigger pillar wipe (4 ke 6). Satu set per tempat di `world.ts` (pulau per tempat).

Sumber set: dek-pagi dari `shipDeckSet` (sets2.ts, aslinya malam dan hujan, dipakai ulang dengan cahaya subuh tanpa hujan, perlu dicek di still); dek-siang varian dek besi; lainnya dibangun sendiri dengan PBR (`planks`, `metal_plate`, `plaster`, `cobble`).

## Beat (ringkas, dari work/match.md)
- f9-f134 Fajar berpaling (acts: berpaling, menutup mulut). Frame 0 sudah memperlihatkan Fajar di tengah gerak dengan tuna di dek.
- f144-f204 tuna naik ke dek (INSERT pada ikan).
- f209-f442 nelayan melumpuhkan dan memasukkan kawat (kamera mengikuti tangan nelayan; INSERT kawat).
- f450-f580 Fajar menegur: kamera ke depan wajah Fajar saat bicara (FACETALK), dan lelang-ikan untuk "ikan mahal".
- f588-f826 nelayan menjelaskan (depan wajah), timer pada "sepersekian detik" (f815).
- f826-f1070 dek-siang lalu dalam-ikan: otot panik, bar energi turun, asam laktat (mode MECHANISM).
- f1084-f1238 pasar-ikan: daging lembek, asam, amis (pedagang, lalat, hidung berkerut).
- f1247-f1630 dalam-ikan: saraf diputus, kejang berhenti, energi utuh berubah gurih (mode MECHANISM).
- f1630-f1682 dapur-sushi: potongan kencang, kamera diam di kata terakhir "berhari-hari" (PAYOFF).

## Hal yang perlu dicek
- Kalimat "ototnya panik dan membakar ... asam laktat" adalah penyederhanaan: tetap dipakai persis sesuai voiceover; gambar tidak menambah klaim baru.
- Teks dalam dunia (spanduk, papan) hanya hiasan: "TUNA" di peti, "SUSHI" di noren dapur; semua yang penting tetap diucapkan di suara.
- Kata asing "ikejime" dieja persis seperti di naskah di caption.
