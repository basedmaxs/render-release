# PLAN: "Aroma Daun, Teriakan Minta Tolong" (aroma-daun-tawon)
Suara 54,98 s, 1649 frame; TOTAL = 1670 (shots.json: suara selesai f1634, ekor 1,2 s untuk musik/sting). Bahasa: id. Timing: Whisper (diperbaiki, lihat catatan).

## Catatan timing
timing.py + initial_prompt membuat Whisper menambah 11 kata hantu di awal. words.json diperbaiki dengan waktu Whisper tanpa prompt
(Setiap 0,00 | kali 0,58 | melewati 0,80 | sawah 1,24 | yang 1,64 | baru 1,76 | dipangkas 1,94) lalu dicocokkan 100% dengan naskah (139 kata).
Mentah: work/words.raw.json. Kata di akhir: sendiri. = 54,46 s.

## Cast
| nama | peran | pakaian | warna | temper | aksi per beat |
|---|---|---|---|---|---|
| Dimas | cucu, baru pulang dari kota (teen) | tema street: kaos + jaket tipis, ransel | jaket teal, celana gelap | lively | berjalan di pematang, berhenti, menghirup dalam-dalam (mata terpejam, dada naik), tersenyum |
| Kakek | elder, duduk di saung | tema home: baju koko, sarung, caping (aksesori ciri) | krem + cokelat | calm | duduk, tertawa pelan, menunjuk ke daun, berkata (gesture point) |
| Ulat | hama (objek 3D dari kode, bukan kartu) | segmen bola hijau terang + titik hitam | hijau limau | - | menggigit tepi daun, merayap |
| Tawon parasit | pahlawan kecil (objek 3D, instancing) | badan hitam-oranye, sayap bening | - | - | berkelompok, menukik ke ulat |
| Jagung / padi | tanaman yang "berteriak" | daun lebar dari kode | hijau | - | daun bergoyang, gas keluar dari sobekan |

## Tempat dan cahaya
T1 kebun jagung + sawah (day) | T2 saung di pematang (day) | T3 mikro: permukaan daun (day, kamera dekat) | T4 langit + angin di atas sawah (day) | T5 daun jagung saat tawon mendarat (day) | T6 sawah tenang (golden: payoff).
Pergantian tempat: dissolve 6-8 frame; waktu berlalu: bingkai terkunci.

## Rencana framing (frame | kata | tempat | pekerjaan kamera | ukuran | mode visual)
| # | frame | kata | tempat | job | gambar |
|---|---|---|---|---|---|
| 1 | 0-65 | Setiap kali melewati sawah yang baru dipangkas | T1 | ESTABLISH (f0 sudah Dimas berjalan di pematang) | MS, Dimas jalan, daun padi bergoyang |
| 2 | 65-151 | atau kebun jagung yang daunnya habis digigit ulat | T1 | INSERT | daun jagung bolong digigit, ulat di tepi (kamera mendarat f122, "habis" f125) |
| 3 | 151-237 | aroma hijau segar selalu tercium lembut | T1 | INSERT | gumpalan hijau lembut naik dari daun (PERCEPTION_FX ringan, hanya dibaca penonton) |
| 4 | 237-336 | Dimas yang baru pulang dari kota menghirupnya dalam-dalam | T1 | ACTION | WS, Dimas berhenti, menghirup |
| 5 | 336-388 | menyebut bau itu sebagai aroma | T1 | REACTION | MS, wajah 3/4 tersenyum |
| 6 | 388-444 | paling menenangkan di dunia | T1 | REACTION | MCU, mata terpejam; label dunia "AROMA TENANG" pada papan sawah |
| 7 | 444-531 | Kakeknya yang duduk di saung hanya tertawa pelan | T2 | ESTABLISH | WS saung, kakek duduk tertawa (dissolve masuk) |
| 8 | 531-663 | lalu berkata bahwa ... teriakan minta tolong | T2 | ACTION/INSERT | kakek menunjuk daun; kamera mendarat di daun pada "teriakan" (f ~633) |
| 9 | 663-748 | Ketika sel daun sobek oleh gigitan ulat | T3 | MECHANISM | CUTAWAY penampang daun: sel hijau, rahang ulat merobek (PIVOT) |
| 10 | 748-838 | tanaman seketika melepaskan senyawa gas khusus | T3 | MECHANISM | MICRO_FLOW molekul gas keluar dari sobekan |
| 11 | 838-924 | Aroma segar ... bekerja seperti | T1 | WS | tanaman bergoyang, gelombang melingkar |
| 12 | 924-1024 | sirine darurat tak kasatmata di dunia serangga | T1 | MECHANISM | PERCEPTION_FX: cincin sirine merah muncul, serangga menoleh |
| 13 | 1024-1056 | Dalam hitungan menit | T4 | INSERT | penanda waktu (TIMELAPSE singkat: bayangan bergeser) |
| 14 | 1056-1146 | wangi tersebut menyebar terbawa angin | T4 | WS | EWS, pita hijau terbawa angin melintasi sawah |
| 15 | 1146-1271 | memanggil tawon parasit ... ratusan meter | T4 | MS | SCALE: tawon kecil vs. sawah luas; garis ukur "ratusan meter" |
| 16 | 1271-1339 | Kawanan tawon itu langsung menukik tepat ke | T5 | ACTION | MCU kawanan tawon menukik |
| 17 | 1339-1417 | arah ulat ... melumpuhkannya | T5 | PAYOFF fisik | tawon mendarat di ulat, ulat lunglai (kick di kata terakhir) |
| 18 | 1417-1518 | Di balik keheningan sawah yang terasa damai | T6 | ESTABLISH | golden, sawah tenang, Dimas dan kakek kecil di saung |
| 19 | 1518-1670 | tanaman ternyata bisa berteriak ... sendiri | T6 | PAYOFF | pull-back + roll 4 derajat; sting pada "sendiri." (f1634) |

Sorotan fakta: tanaman melepas senyawa volatil saat dimakan ulat dan menarik tawon parasitoid (HIPV) = fakta nyata; kata "teriakan" adalah kiasan, bukan suara.
Mode: maksimal ~1 per 10 s (kecuali beat mekanisme #9-#12).
SFX (Freesound, via task sfx): daun sobek, kunyahan, angin sawah, sirine lembut, dengung sayap, bisik gas; sting low hit di f1634.
