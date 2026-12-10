# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f8-f106  (3.3 s)
> Damar tertawa kecil saat memeriksa kolong rumah panggung milik kakeknya.
- [f15] **tertawa** -> CHEER / LAUGH: `act('handsUp'|'clap', 36, {hops:2, expr:'laugh'})`
  - 3 phases: **anticipate** crouch, fists tight -> **peak** jump, arms up -> **follow-through** land, bounce, clap; **world**: things on the table jump, chairs rock. If the framing changes by a cut, cut at the peak.
- [f40] **memeriksa** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.

## 2. f116-f162  (1.5 s)
> Sebagai lulusan teknik bangunan,
- [f143] **bangunan,** -> SIT / RISE / FALL: `sit(seat) / rise()`
  - 3 phases: **anticipate** hand on the seat, bend -> **peak** drop / push up -> **follow-through** bounce, settle, grab the table; **world**: chair rolls, cushion dents. If the framing changes by a cut, cut at the peak.

## 3. f169-f290  (4.0 s)
> ia tidak habis pikir melihat tiang kayu raksasa itu sama sekali tidak ditanam ke tanah.
- [f196] **melihat** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.
- only 1 verb for 4.0 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 4. f299-f425  (4.2 s)
> Semuanya hanya menumpang lepas di atas batu sungai pipih tanpa semen dan tanpa paku.
- **no action verb** -> INVENT (needs about 3 beats): cross the room while talking (walk + talk:true), stop and point

## 5. f437-f518  (2.7 s)
> Damar menyebut cara lama itu ceroboh dan berbahaya.
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f531-f561  (1.0 s)
> Dua malam kemudian,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 7. f570-f659  (3.0 s)
> gempa besar mengguncang desa tepat pukul dua dini hari.
- [f584] **mengguncang** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.0 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 8. f659-f761  (3.4 s)
> Dinding tembok rumah tetangga retak memanjang dalam hitungan detik.
- **no action verb** -> INVENT (needs about 2 beats): cross the room while talking (walk + talk:true), stop and point

## 9. f769-f988  (7.3 s)
> Namun rumah kayu sang kakek hanya berderit pelan lalu bergeser beberapa sentimeter di atas batunya tanpa satu pun tiang yang patah.
- **no action verb** -> INVENT (needs about 6 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 10. f997-f1016  (0.6 s)
> Pagi harinya,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 11. f1016-f1079  (2.1 s)
> Damar terdiam memandangi batu pipih itu.
- [f1036] **memandangi** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.

## 12. f1091-f1293  (6.7 s)
> Batu umpak tersebut bekerja sebagai peredam guncangan alami yang memutus getaran tanah agar tidak langsung mematahkan rangka rumah,
- **no action verb** -> INVENT (needs about 5 beats): cross the room while talking (walk + talk:true), stop and point

## 13. f1305-f1406  (3.4 s)
> sekaligus menghalangi air tanah dan rayap naik ke kayu.
- [f1380] **naik** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.4 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 14. f1406-f1496  (3.0 s)
> Ilmu modern baru menamainya isolator seismik,
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 15. f1502-f1596  (3.1 s)
> sementara kakeknya sudah tidur tenang di atasnya selama lima puluh tahun.
- [f1530] **tidur** -> SIT / RISE / FALL: `sit(seat) / rise()`
  - 3 phases: **anticipate** hand on the seat, bend -> **peak** drop / push up -> **follow-through** bounce, settle, grab the table; **world**: chair rolls, cushion dents. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.1 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## Check
- 16 cues for 53 s of speech = one every 3.3 s (target <= 1.2 s).
- phrase 3 needs 3 beats, has 1: "ia tidak habis pikir melihat tiang kayu raksasa itu sama sekali tidak ditanam ke tanah."
- phrase 4 needs 3 beats, has 1: "Semuanya hanya menumpang lepas di atas batu sungai pipih tanpa semen dan tanpa paku."
- phrase 5 needs 2 beats, has 1: "Damar menyebut cara lama itu ceroboh dan berbahaya."
- phrase 7 needs 2 beats, has 1: "gempa besar mengguncang desa tepat pukul dua dini hari."
- phrase 8 needs 2 beats, has 1: "Dinding tembok rumah tetangga retak memanjang dalam hitungan detik."
- phrase 9 needs 6 beats, has 1: "Namun rumah kayu sang kakek hanya berderit pelan lalu bergeser beberapa sentimeter di atas batunya tanpa satu pun tiang yang patah."
- phrase 12 needs 5 beats, has 1: "Batu umpak tersebut bekerja sebagai peredam guncangan alami yang memutus getaran tanah agar tidak langsung mematahkan rangka rumah,"
- phrase 13 needs 2 beats, has 1: "sekaligus menghalangi air tanah dan rayap naik ke kayu."
- phrase 14 needs 2 beats, has 1: "Ilmu modern baru menamainya isolator seismik,"
- phrase 15 needs 2 beats, has 1: "sementara kakeknya sudah tidur tenang di atasnya selama lima puluh tahun."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
