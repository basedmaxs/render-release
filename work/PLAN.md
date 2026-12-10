# Kutukan Beringin Pak Darso: rencana (id, 1506 frame = 50,2 s, 30 fps)

Timing: Whisper (faster-whisper small, tanpa initial_prompt), 128 kata, 0,00-48,96 s. Suara tidak diubah. Frame 0 = kata "Alat".
Pivot / mekanisme: f695 "melainkan kekeringan" sampai f1068 "kemarau". Kata terakhir "melanggarnya" mendarat di f1452.

## Tokoh (tema wardrobe: workshop untuk pekerja, street untuk warga; seed = nama folder)
| nama | peran | pakaian / aksesori pengenal | temper | aksi per beat |
|---|---|---|---|---|
| Pak Darso | elder | baju batik lengan panjang + sarung, **caping bambu**, rambut putih | calm | berdiri menghadang keruk besi (3/4 kiri, tangan terbuka), menunduk, mengusap batang, menatap tajuk |
| Mandor | boss | rompi proyek oranye, **helm kuning**, gulungan denah | lively | menunjuk pohon + denah (point + paper), menggeleng |
| Pekerja 1 | worker | kaus biru, helm putih | lively | tertawa, memegang perut, meniru hantu (handsUp) |
| Pekerja 2 | worker | rompi hijau, **sekop** di bahu | calm | bersedekap (cross), melirik pohon, melepas helm di akhir |
| Bu Wati | adult | kerudung ringan + kain, **jerigen biru** | calm | mengangkat jerigen kosong di sumur, menoleh ke bukit |
| Anak (Dimas) | kid | kaus oranye, topi merah | lively | menjulurkan tangan ke batang, ditarik mundur; menimba di sumur |

Mesin: 1 keruk besi (ekskavator kuning, lengan + bucket beranimasi), 1 buldoser (diam, mesin menyala di awal). Dibuat dari kotak + tekstur lukis, bernama "keruk" dan "buldoser".

## Tempat (8) dan cahaya
| tempat | cahaya | isi |
|---|---|---|
| P1 lereng bukit | day | beringin raksasa di puncak, ekskavator + buldoser, patok pita oranye garis jalan |
| P2 kaki pohon | day | akar gantung, tali + kain pudar, papan tua "JANGAN DITEBANG" (dilukis di papan) |
| P3 pagar proyek | day | pagar seng, papan "PROYEK PELEBARAN JALAN", denah di papan |
| P4 bukit gundul seberang | day | tanah retak, tunggul, debu |
| P5 bawah tajuk | day | cahaya terhalang tajuk, tanah teduh vs tanah terik di luar |
| P6 potongan tanah | day | lapisan tanah, jaring akar, mata air di kaki bukit |
| P7 desa bawah bukit | day lalu kering (lapse) | sumur warga (papan "SUMUR WARGA"), tali timba, rumput menguning |
| P8 puncak sore | golden | beringin, Pak Darso, mesin diam |
Legenda "kutukan mengerikan" (f352-440): preset `night` 3 detik, hantu kain di antara akar gantung, kilat; dibuka dari P2 dengan cut on action, ditutup keras ke P3 siang.

## Rencana framing (satu baris per framing; job kamera, ukuran, mode)
| # | frame | kata | tempat | job / ukuran | gerak (mendarat sebelum kata) | mode | SFX |
|---|---|---|---|---|---|---|---|
| 1 | 0-62 | Alat berat sudah menyala di lereng bukit | P1 | ESTABLISH WS | buka tengah aksi: lengan ekskavator naik, asap knalpot; dorong pelan; mendarat f34 | - | diesel idle |
| 2 | 62-153 | siap merobohkan pohon beringin raksasa demi memperlebar jalan | P1 | INSERT lalu EWS | crane naik batang ke tajuk, mendarat f93 sebelum "beringin"; mundur ke garis patok di f124 | SCALE f95-135 | rev mesin |
| 3 | 153-218 | Namun Pak Darso berdiri sendirian di depan | P1 | ACTION MS | Pak Darso berjalan dari pohon, berdiri di antara bucket dan batang; mendarat f160 | - | langkah kerikil |
| 4 | 218-286 | keruk besi dengan air mata menetes | P1 | INSERT bucket lalu CLOSEUP wajah | cut on action ke wajah di f240, tetes air mata f257 | - | tetes, mesin pelan |
| 5 | 286-352 | Sejak dulu warga dilarang menyentuh | P2 | ACTION MS | Dimas menjulur tangan ke batang, Bu Wati menarik mundur di f322; papan "JANGAN DITEBANG" terbaca | - | angin, daun |
| 6 | 352-440 | pohon itu karena dipercaya membawa kutukan mengerikan | P2 night | MECHANISM-like WS | cut on action ke malam, orbit lambat akar gantung, hantu kain muncul f395, kilat f408 | - | drone rendah, guntur |
| 7 | 440-506 | Pekerja proyek mencibir dan | P3 | ACTION MS | cut keras siang; pekerja 1 tertawa, pekerja 2 meniru hantu; mendarat f448 | - | - |
| 8 | 506-580 | menyebutnya tahayul kuno yang menghambat kemajuan | P3 | INSERT denah lalu MS | mandor menunjuk garis jalan di denah, mendarat f508, mundur ke mandor di f545 | - | kertas |
| 9 | 580-662 | Mereka tidak tahu bahwa kutukan itu memang nyata | P2 | REACTION MCU | Pak Darso 3/4, dorong pelan, kamera diam saat "nyata" f637 | - | hening, angin |
| 10 | 662-722 | bukan hantu, melainkan kekeringan | P2 lalu P4 | INSERT lalu EWS | hantu kain meletup f668; dissolve 8 f ke bukit gundul f695, tanah retak, debu | - | pop, angin kering |
| 11 | 722-828 | Rimbun daun beringin menahan penguapan dari terik matahari | P5 | MECHANISM WS | crane turun dari tajuk ke teduh, mendarat f748; uap naik dari tanah terik di tepi bayangan | MICRO_FLOW gas f772-828 | jangkrik, desis |
| 12 | 828-940 | sementara jutaan akarnya bekerja seperti spons raksasa | P6 | MECHANISM WS | potongan tanah, orbit lambat 10 %, akar membengkak biru di f894 | CUTAWAY f826-1068 | gemericik |
| 13 | 940-1068 | yang menyimpan air hujan dan mengalirkannya ke mata air desa sepanjang kemarau | P6 | MECHANISM MS | ikuti aliran turun ke mata air, mendarat f1000 sebelum "mata air" f1010 | MICRO_FLOW water f950-1068 (di dalam CUTAWAY) | air mengalir ke palung |
| 14 | 1068-1130 | Jika pohon itu tumbang hari ini | P1 | INSERT low | ekskavator mengangkat lengan, daun bergetar, kamera rendah, kick di f1100; tanpa pohon tumbang | - | rev, derak |
| 15 | 1130-1250 | seluruh sumur warga di bawah bukit akan mengering menjadi debu dalam dua tahun | P7 | ACTION WS | Bu Wati menimba, timba naik kosong, anak melongok; rumput menguning, tanah retak | TIMELAPSE f1133-1245 | timba, angin kering |
| 16 | 1250-1316 | Cerita mistis itu bukan kebodohan | P8 golden | REACTION MCU | dissolve 8 f; Pak Darso mengusap batang, pekerja 2 melepas helm di belakang | - | burung sore |
| 17 | 1316-1400 | melainkan hukum alam yang diciptakan leluhur | P8 | REACTION MCU | menatap tajuk, dorong pelan, mendarat f1318 | - | sting musik |
| 18 | 1400-1506 | agar tidak ada satu pun manusia yang berani melanggarnya | P8 | PAYOFF EWS | mundur + crane naik, roll 4 derajat, mesin diam, desa di bawah; kata terakhir f1452, tahan sampai f1506 | - | angin lembut, nada akhir |

Mode: 5 dalam 50 s (SCALE, MICRO_FLOW gas, CUTAWAY + MICRO_FLOW water, TIMELAPSE). Beat mekanisme #11-#13 berurutan (boleh).
Catatan jujur: durasi 50,2 s di bawah patokan 55-75 s karena panjang suara; suara tidak boleh diubah, jadi tetap 50,2 s.
