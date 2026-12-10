# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f0-f81  (2.7 s)
> Raka membanting cangkulnya dengan mata berkaca -kaca.
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 2. f91-f128  (1.2 s)
> Utang pupuk masih menumpuk,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 3. f136-f241  (3.5 s)
> tetapi ayahnya justru mencabuti dua baris bibit cabai mahal di pinggir ladang.
- **no action verb** -> INVENT (needs about 2 beats): hold the object up and show it (reach + item), then walk away with it

## 4. f253-f280  (0.9 s)
> Sebagai gantinya,
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk + talk:true), stop and point

## 5. f290-f431  (4.7 s)
> sang ayah menanam bunga kuning berbau menyengat yang biasa disebut warga bunga tahi kotok.
- [f301] **menanam** -> SWING / WORK: `act('swing', 60, {item:'broom'?})`
  - 3 phases: **anticipate** grip, rock the weight -> **peak** full sweep -> **follow-through** turn with the swing, step; **world**: dust billows, water sloshes, paper flies. If the framing changes by a cut, cut at the peak.
- only 1 verb for 4.7 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 6. f443-f523  (2.7 s)
> Raka mengira ayahnya mulai pikun karena kelelahan.
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 7. f533-f562  (1.0 s)
> Tiga minggu kemudian,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 8. f569-f679  (3.7 s)
> wabah kutu daun dan cacing akar menghantam seluruh kebun cabai di desa itu.
- **no action verb** -> INVENT (needs about 3 beats): cross the room while talking (walk + talk:true), stop and point

## 9. f689-f814  (4.1 s)
> Tetangga merugi jutaan rupiah karena tanaman mereka mendadak layu dan mati.
- **no action verb** -> INVENT (needs about 3 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 10. f814-f841  (0.9 s)
> Anehnya,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 11. f847-f914  (2.2 s)
> ladang ayah Raka tetap hijau dan berbuah lebat.
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 12. f924-f1002  (2.6 s)
> Ketika Raka mencabut satu rumpun bunga kuning itu,
- [f921] **Ketika** -> TYPE / WRITE: `act('type', 60, {shape:'cycle'})`
  - 3 phases: **anticipate** pull the chair in, hands hover -> **peak** fast taps / strokes -> **follow-through** sit back, shoulders drop; **world**: screen flickers, paper scratches. If the framing changes by a cut, cut at the peak.
- only 1 verb for 2.6 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 13. f1010-f1039  (1.0 s)
> barulah ia mengerti.
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 14. f1048-f1193  (4.8 s)
> Akar bunga tersebut mengeluarkan zat alami yang melumpuhkan cacing parasit di dalam tanah,
- **no action verb** -> INVENT (needs about 4 beats): walk to the thing the sentence names and put a hand on it

## 15. f1204-f1377  (5.8 s)
> sementara baunya yang tajam mengacaukan arah terbang hama sekaligus mengundang serangga pemangsa kutu.
- **no action verb** -> INVENT (needs about 4 beats): hold the object up and show it (reach + item), then walk away with it

## 16. f1388-f1538  (5.0 s)
> Sang ayah diam -diam mengorbankan dua baris di pinggir agar seratus baris di tengah tetap hidup.
- **no action verb** -> INVENT (needs about 4 beats): cross the room while talking (walk + talk:true), stop and point

## Check
- 16 cues for 51 s of speech = one every 3.2 s (target <= 1.2 s).
- phrase 1 needs 2 beats, has 1: "Raka membanting cangkulnya dengan mata berkaca -kaca."
- phrase 3 needs 2 beats, has 1: "tetapi ayahnya justru mencabuti dua baris bibit cabai mahal di pinggir ladang."
- phrase 5 needs 3 beats, has 1: "sang ayah menanam bunga kuning berbau menyengat yang biasa disebut warga bunga tahi kotok."
- phrase 6 needs 2 beats, has 1: "Raka mengira ayahnya mulai pikun karena kelelahan."
- phrase 8 needs 3 beats, has 1: "wabah kutu daun dan cacing akar menghantam seluruh kebun cabai di desa itu."
- phrase 9 needs 3 beats, has 1: "Tetangga merugi jutaan rupiah karena tanaman mereka mendadak layu dan mati."
- phrase 12 needs 2 beats, has 1: "Ketika Raka mencabut satu rumpun bunga kuning itu,"
- phrase 14 needs 4 beats, has 1: "Akar bunga tersebut mengeluarkan zat alami yang melumpuhkan cacing parasit di dalam tanah,"
- phrase 15 needs 4 beats, has 1: "sementara baunya yang tajam mengacaukan arah terbang hama sekaligus mengundang serangga pemangsa kutu."
- phrase 16 needs 4 beats, has 1: "Sang ayah diam -diam mengorbankan dua baris di pinggir agar seratus baris di tengah tetap hidup."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
