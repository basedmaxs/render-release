# Suling Angin Lembah: rencana (bahasa Indonesia, 1080x1920, 30 fps, 1681 frame = 56,0 s)

Suara: voice.wav milik pengguna, tidak diubah. Timing: Whisper medium (work/words.json, 140 kata).
Satu kata tambahan "Kang," di 43,8 s tidak ada di naskah; dikeluarkan dari caption, suara tetap.

## Tokoh (tema `home`, benih = nama folder)
| nama | peran | pakaian | aksesori pengenal | warna |
|---|---|---|---|---|
| Rina | gadis tamu, menginap pertama kali | baju tidur longgar + (di kamar) selimut batik | kuncir dua pita merah | merah muda, merah |
| Pak Tani | petani tua, penjaga suling angin | kemeja lusuh + sarung kotak | caping + tongkat | krem, cokelat |
| Paman | tuan rumah | kaus + sarung kotak | peci hitam | biru tua |
| Bu Sri | warga | kebaya sederhana | kerudung | hijau |

Aksi per beat ada di src/choreo.ts (tiap framing satu daftar langkah, bukan satu pose).

## Tempat dan cahaya
kamar paman (malam, lampu minyak) | sawah malam bulan | tepi sungai malam | beranda pagi + pematang (day) | pohon di ujung pematang (day) | puncak pohon + bambu | kamar Pak Tani (malam) | halaman jemur gabah (day) | desa + kandang (golden, pra-subuh berangin)

## Framing (id: frame, kerja kamera, tempat, mode, kata)
| id | frame | job | tempat | mode | kata |
|---|---|---|---|---|---|
| 1 | 0-81 | ESTABLISH | kamar malam | - | Setiap angin lembah bertiup lewat tengah malam, |
| 2 | 81-187 | ESTABLISH | sawah malam | MICRO_FLOW air (suara dari bambu) | suara rintihan ... persawahan. |
| 3 | 187-276 | INSERT | kamar | - | Rina ... menginap di rumah pamannya |
| 4 | 276-343 | ACTION | kamar | - | langsung menarik selimut rapat-rapat, |
| 5 | 343-390 | REACTION | kamar | - | yakin ada sosok penunggu |
| 6 | 390-439 | INSERT | tepi sungai malam | PERCEPTION_FX panic | yang menangis di dekat sungai. |
| 7 | 439-486 | ESTABLISH | beranda pagi | - | Keesokan paginya, |
| 8 | 486-549 | ACTION | pematang | - | rasa penasaran ... berjalan mengikuti |
| 9 | 549-627 | ACTION | pematang, dari belakang | - | arah suara itu hingga ke ujung pematang. |
| 10 | 627-680 | REACTION | tepi sungai pagi | - | Di sana tidak ada makhluk halus, |
| 11 | 680-814 | INSERT | pohon + bambu (crane naik) | - | melainkan sebatang bambu tinggi ... celah sempit memanjang |
| 12 | 814-865 | INSERT | puncak pohon | - | lalu diikat tegak di puncak pohon. |
| 13 | 865-946 | ACTION | kaki pohon + papan "SULING ANGIN" | - | Warga menyebutnya suling angin. |
| 14 | 946-1027 | REACTION | Pak Tani mendengar | - | Bagi petani tua yang terbiasa mendengar alam, |
| 15 | 1027-1129 | MECHANISM | suling + angin lewat celah | MICRO_FLOW air | alat sederhana itu adalah radar cuaca paling akurat. |
| 16 | 1129-1199 | ESTABLISH | kamar Pak Tani | - | Dari dalam kamar tanpa perlu keluar rumah, |
| 17 | 1199-1320 | MECHANISM | suara menempuh lembah ke jendela | MICRO_FLOW air | mereka bisa membaca kecepatan angin lewat tinggi rendahnya nada. |
| 18 | 1320-1422 | ACTION | halaman jemur gabah (day) | - | Dengungan pelan ... esok hari, |
| 19 | 1422-1519 | INSERT | suling melengking, angin keras (golden) | MICRO_FLOW air | tetapi begitu suaranya melengking tinggi seperti tangisan, |
| 20 | 1519-1681 | PAYOFF | desa, kandang, tali atap (golden) | - | seluruh desa segera mengikat atap kandang sebelum badai turun menjelang subuh. |

Pivot (mekanisme): framing 15 dan 17. Kata terakhir "subuh" (f1635): tali atap ditarik kencang + hentakan kamera.
Teks dunia: papan kayu "SULING ANGIN" di batang pohon (framing 13).
Sinar: malam (1-6, 16-17), day (7-15, 18), golden (19-20). Tempat: 9.
