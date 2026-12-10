# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f0-f50  (1.7 s)
> Tiga hari setelah neneknya meninggal,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 2. f58-f118  (2.0 s)
> Ardi membersihkan dapur tua yang sudah dingin.
- [f60] **membersihkan** -> SWING / WORK: `act('swing', 60, {item:'broom'?})`
  - 3 phases: **anticipate** grip, rock the weight -> **peak** full sweep -> **follow-through** turn with the swing, step; **world**: dust billows, water sloshes, paper flies. If the framing changes by a cut, cut at the peak.

## 3. f130-f155  (0.8 s)
> Di sudut tungku,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 4. f162-f328  (5.5 s)
> ia menemukan kaleng berisi benih jagung terbaik milik sang nenek yang seluruhnya terkubur di dalam abu kayu kotor.
- [f188] **berisi** -> HAND OVER: `act('reach', 36, {item, face})`
  - 3 phases: **anticipate** pull the object back, eyes on the other face -> **peak** thrust it out at arm's length -> **follow-through** other hand grabs, the giver steps back; **world**: paper bends, the object swings in the other's grip. If the framing changes by a cut, cut at the peak.
- only 1 verb for 5.5 s: add 3 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 5. f337-f370  (1.1 s)
> Hatinya terasa perih.
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f378-f493  (3.8 s)
> Ia mengira ingatan neneknya sudah benar-benar hilang di hari-hari terakhirnya,
- **no action verb** -> INVENT (needs about 3 beats): walk to the thing the sentence names and put a hand on it

## 7. f502-f589  (2.9 s)
> hingga tega membuang bibit pilihan ke tempat sampah.
- [f523] **membuang** -> PUT / THROW: `act('reach'|'swing', 24, {item})`
  - 3 phases: **anticipate** wind up, weight on the back foot -> **peak** release -> **follow-through** arm follows through, body turns after it; **world**: object lands, bounces, slides, something falls over. If the framing changes by a cut, cut at the peak.
- only 1 verb for 2.9 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 8. f602-f688  (2.9 s)
> Saat Ardi hendak melempar kaleng itu ke belakang rumah,
- [f638] **melempar** -> PUT / THROW: `act('reach'|'swing', 24, {item})`
  - 3 phases: **anticipate** wind up, weight on the back foot -> **peak** release -> **follow-through** arm follows through, body turns after it; **world**: object lands, bounces, slides, something falls over. If the framing changes by a cut, cut at the peak.
- only 1 verb for 2.9 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 9. f688-f786  (3.3 s)
> seorang tetangga tua menahan tangannya dengan mata basah.
- [f727] **menahan** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.3 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 10. f793-f808  (0.5 s)
> Ternyata,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 11. f808-f913  (3.5 s)
> abu kayu halus adalah penjaga benih paling ampuh sejak zaman dulu.
- **no action verb** -> INVENT (needs about 2 beats): hold the object up and show it (reach + item), then walk away with it

## 12. f923-f1141  (7.2 s)
> Partikel tajam pada abu menyerap kelembapan udara dan menggores lapisan lilin di tubuh kutu bubuk hingga hama itu mati kehabisan cairan.
- **no action verb** -> INVENT (needs about 6 beats): cross the room while talking (walk + talk:true), stop and point

## 13. f1160-f1211  (1.7 s)
> Tanpa sebutir pun racun kimia,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 14. f1220-f1338  (3.9 s)
> ratusan benih jagung di dalam kaleng kotor itu tetap utuh dan siap tumbuh.
- **no action verb** -> INVENT (needs about 3 beats): walk to the thing the sentence names and put a hand on it

## 15. f1348-f1378  (1.0 s)
> Di napas terakhirnya,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 16. f1384-f1492  (3.6 s)
> sang nenek ternyata masih menyiapkan satu musim panen lagi untuk cucunya.
- **no action verb** -> INVENT (needs about 2 beats): cross the room while talking (walk + talk:true), stop and point

## Check
- 16 cues for 50 s of speech = one every 3.1 s (target <= 1.2 s).
- phrase 4 needs 4 beats, has 1: "ia menemukan kaleng berisi benih jagung terbaik milik sang nenek yang seluruhnya terkubur di dalam abu kayu kotor."
- phrase 6 needs 3 beats, has 1: "Ia mengira ingatan neneknya sudah benar-benar hilang di hari-hari terakhirnya,"
- phrase 7 needs 2 beats, has 1: "hingga tega membuang bibit pilihan ke tempat sampah."
- phrase 8 needs 2 beats, has 1: "Saat Ardi hendak melempar kaleng itu ke belakang rumah,"
- phrase 9 needs 2 beats, has 1: "seorang tetangga tua menahan tangannya dengan mata basah."
- phrase 11 needs 2 beats, has 1: "abu kayu halus adalah penjaga benih paling ampuh sejak zaman dulu."
- phrase 12 needs 6 beats, has 1: "Partikel tajam pada abu menyerap kelembapan udara dan menggores lapisan lilin di tubuh kutu bubuk hingga hama itu mati kehabisan cairan."
- phrase 14 needs 3 beats, has 1: "ratusan benih jagung di dalam kaleng kotor itu tetap utuh dan siap tumbuh."
- phrase 16 needs 2 beats, has 1: "sang nenek ternyata masih menyiapkan satu musim panen lagi untuk cucunya."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the

-> work/acts.md, acts.json
