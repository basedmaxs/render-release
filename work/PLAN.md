# PLAN: "Benih di Dalam Abu" (benih-abu-kayu)

Voice: 50.25 s, 1507 frames, Indonesian, 136 words (2.7 words/s). Picture TOTAL = 1528 (shots.py adds a 0.7 s tail).
Timing: faster-whisper `small` on GitHub (run 48308810843). Hand-fixed after the run: 9 invented words at the very start removed
(Whisper repeated part of the script prompt), "kutububuk" -> kutu bubuk, "Dinapas" -> Di napas, hyphen pairs merged. Raw files kept as `*.raw.json`.
The voice is not edited. This is shorter than the 55-75 s default because that is the length of the recording.

Pivot sentence: "Ternyata, abu kayu halus adalah penjaga benih..." (f793). Mechanism: f923-f1141 (abu bites the wax of the kutu).
Payoff: "...satu musim panen lagi untuk cucunya." lands on the last word (f1478).

## Cast (theme `home`, outfits seeded by the folder name)
| name | role | outfit | colours | temper | one identifying accessory |
|---|---|---|---|---|---|
| Ardi | grandson, about 25, cleans the kitchen | home: worn t-shirt + sarong tied at the waist, sleeves pushed up | faded blue shirt, brown sarong | calm (lively only on the lunge to throw) | blue kain lap over the shoulder |
| Tetangga tua (Pak Karto) | elderly neighbour, stops the throw | home: batik shirt, peci | dark green batik, black peci | calm | peci + walking stick |
| Nenek | not on screen: her presence is things (apron on a nail, shawl on the chair, the tin) | n/a | n/a | n/a | the tin of seeds (kaleng biskuit, red) |

Action per beat (faces + gesture; every cell is a list of moves):
- Ardi f0-120: walks in with a broom and sweeps the cold floor (swing + broom), wipes his forehead, stops at the stove.
- Ardi f130-330: crouches at the stove corner, reaches for the tin (reach + item), pulls it out, lifts the lid, looks in.
- Ardi f337-370: presses the tin to his chest, head down (toFace/hold, 1 s), then turns.
- Ardi f378-590: holds the tin up and tips it (reach), shakes his head, walks to the back door, winds up to throw (swing).
- Ardi f602-688: arm raised with the tin at the back door (anticipation), pak Karto's hand stops it (peak), Ardi freezes in surprise (follow-through).
- Pak Karto f688-913: grips his wrist, points at the ash (point + jab), explains (talk + nod), eyes wet.
- Ardi f923-1380: listens (nod, shrug), pokes a finger in the ash and rubs it, lifts a corn seed to the light, laughs softly.
- Ardi f1384-1528: holds the tin against his chest, looks at the nenek's shawl and apron, smiles (smile_closed).

## Places (6) and light (3 states)
1. **Dapur tua** (interior, `indoor`, cold grey light, a bluish haze): plank floor, clay-brick tungku, wooden table, shelf with jars, a nail with the nenek's apron, window with a view of the yard.
2. **Sudut tungku** (INSERT in the same room, `indoor`): the tungku mouth full of grey ash, the red tin half buried.
3. **Pintu belakang** (threshold between the kitchen and the yard, `indoor` -> `golden` light on the doorway).
4. **Halaman belakang** (outdoor, `golden`): earth yard, banana trees, a fence, a rubbish pit; the neighbour's house in the background.
5. **Dunia abu** (MECHANISM, macro, `indoor`): the inside of the tin as a cutaway: corn seeds like boulders, ash grains as sharp flakes, a kutu bubuk scratched and drying (CUTAWAY + MICRO_FLOW).
6. **Ladang kecil** (last two framings, `golden`): a row of fresh earth outside the door with the tin and a hoe waiting, a hint of green.

## Framing plan (from work/shots.md, with camera jobs)
| # | frames | words | size | job | what is on screen | cam move | mode | SFX |
|---|---|---|---|---|---|---|---|---|
| 1 | f0-48 | Tiga hari setelah neneknya meninggal, | MS | ESTABLISH | Ardi mid-sweep in the cold kitchen, the nenek's apron on the nail | slow push | none | broom swish, dull wind |
| 2 | f48-120 | Ardi membersihkan dapur tua yang sudah dingin. | MS | ACTION | sweeps toward the stove, dust in the window light | track, then land at the stove | none | broom, ash dust |
| 3 | f120-231 | Di sudut tungku, ia menemukan kaleng berisi benih jagung terbaik | INSERT | INSERT | his hand brushes ash, the red tin appears | glide to tin, land f150 | none | scrape, tin knock |
| 4 | f231-327 | milik sang nenek yang seluruhnya terkubur di dalam abu kayu kotor. | WS | ACTION | Ardi pulls the tin out, ash pours off the lid, seeds inside buried in grey | pull back, creep | none | ash pour |
| 5 | f327-368 | Hatinya terasa perih. | MS | REACTION | he presses the tin to his chest | lock + creep | none | soft low note |
| 6 | f368-492 | Ia mengira ingatan neneknya ... hilang di hari-hari terakhirnya, | MCU | REACTION | tips the tin, ash on the seeds, shakes his head, glances at the shawl on the chair | slow push | none | none |
| 7 | f492-592 | hingga tega membuang bibit pilihan ke tempat sampah. | WS | ACTION | walks to the back door, winds up | track | none | footsteps |
| 8 | f592-678 | Saat Ardi hendak melempar kaleng itu ke belakang rumah, | INSERT | INSERT | tin in the raised hand, the yard behind, pak Karto's hand enters from the left | cut on action | none | whoosh stop |
| 9 | f678-783 | seorang tetangga tua menahan tangannya dengan mata basah. | MS | REACTION | pak Karto grips Ardi's wrist, wet eyes, Ardi frozen | lock + creep | none | grip, held breath |
| 10 | f783-856 | Ternyata, abu kayu halus adalah penjaga benih | EWS | MECHANISM | the kitchen shrinks and the tin on the table glows | pull back, `golden` light | HIGHLIGHT on the tin | rising tone |
| 11 | f856-913 | paling ampuh sejak zaman dulu. | WS | ACTION | pak Karto points at the ash, Ardi leans in | push | none | none |
| 12 | f913-1017 | Partikel tajam pada abu menyerap kelembapan udara dan menggores | MS | MECHANISM | cutaway of the tin, ash flakes drinking drops of damp | orbit | CUTAWAY + MICRO_FLOW | tick, drip |
| 13 | f1017-1150 | lapisan lilin di tubuh kutu bubuk hingga hama itu mati kehabisan cairan. | INSERT | MECHANISM | a kutu bubuk gets scratched, its wax scraped, it shrivels | push | MICRO_FLOW | scratch, shrivel |
| 14 | f1150-1210 | Tanpa sebutir pun racun kimia, | WS | ACTION | Ardi rubs a pinch of ash between his fingers | lock + creep | none | none |
| 15 | f1210-1338 | ratusan benih jagung ... tetap utuh dan siap tumbuh. | MS | PAYOFF | Ardi lifts a clean golden seed to the light, a hundred more in the tin | slow push | none | soft chime |
| 16 | f1338-1374 | Di napas terakhirnya, | MCU | REACTION | he looks at the apron and shawl | lock + creep | none | none |
| 17 | f1374-1431 | sang nenek ternyata masih menyiapkan | WS | ACTION | he holds the tin to his chest; pak Karto rests a hand on his shoulder | pull back | none | none |
| 18 | f1431-1528 | satu musim panen lagi untuk cucunya. | INSERT | PAYOFF | the tin on the doorstep, a row of fresh earth, a sprout; lands on "cucunya" | reveal + creep | TIMELAPSE (seed -> sprout) | warm chime on the last word |
