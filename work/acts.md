# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f0-f188  (6.3 s)
> Seharian penuh Bagas membelah puluhan batang kayu kuat sampai telapak tangannya melepuh demi membuat pagar kandang kambing.
- **no action verb** -> INVENT (needs about 5 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 2. f192-f427  (7.8 s)
> Namun sore itu dadanya langsung sesak saat melihat pamannya justru memasukkan semua ujung kayu yang masih baru ke dalam bara api.
- [f271] **melihat** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.
- only 1 verb for 7.8 s: add 5 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 3. f427-f547  (4.0 s)
> Asap mengepul pekat hingga pangkal kayu berubah hitam hangus seperti arang.
- **no action verb** -> INVENT (needs about 3 beats): hold the object up and show it (reach + item), then walk away with it

## 4. f552-f604  (1.7 s)
> Bagas hampir berteriak marah,
- [f574] **berteriak** -> CHEER / LAUGH: `act('handsUp'|'clap', 36, {hops:2, expr:'laugh'})`
  - 3 phases: **anticipate** crouch, fists tight -> **peak** jump, arms up -> **follow-through** land, bounce, clap; **world**: things on the table jump, chairs rock. If the framing changes by a cut, cut at the peak.

## 5. f608-f691  (2.8 s)
> merasa keringatnya seharian sengaja dirusak tanpa alasan.
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f706-f762  (1.9 s)
> Sang paman tidak membalas omelannya,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 7. f776-f865  (3.0 s)
> melainkan hanya mengikis sedikit lapisan hitam itu dengan kuku.
- **no action verb** -> INVENT (needs about 2 beats): hold the object up and show it (reach + item), then walk away with it

## 8. f865-f893  (0.9 s)
> Ternyata,
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk + talk:true), stop and point

## 9. f901-f1103  (6.8 s)
> bagian yang hangus tersebut sudah kehilangan hampir seluruh serat selulosa yang menjadi makanan utama rayap dan jamur tanah.
- **no action verb** -> INVENT (needs about 5 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 10. f1109-f1268  (5.3 s)
> Lapisan karbon murni itu juga menutup pori-pori kayu sehingga air hujan tidak mudah meresap ke dalam.
- **no action verb** -> INVENT (needs about 4 beats): walk to the thing the sentence names and put a hand on it

## 11. f1278-f1389  (3.7 s)
> Tanpa mengeluarkan sepeser pun uang untuk cairan antirayap beracun,
- **no action verb** -> INVENT (needs about 3 beats): hold the object up and show it (reach + item), then walk away with it

## 12. f1399-f1547  (4.9 s)
> tiang kayu yang dibakar ujungnya mampu berdiri kokoh di dalam tanah basah hingga dua puluh tahun.
- [f1459] **berdiri** -> SIT / RISE / FALL: `sit(seat) / rise()`
  - 3 phases: **anticipate** hand on the seat, bend -> **peak** drop / push up -> **follow-through** bounce, settle, grab the table; **world**: chair rolls, cushion dents. If the framing changes by a cut, cut at the peak.
- only 1 verb for 4.9 s: add 3 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## Check
- 12 cues for 52 s of speech = one every 4.3 s (target <= 1.2 s).
- phrase 1 needs 5 beats, has 1: "Seharian penuh Bagas membelah puluhan batang kayu kuat sampai telapak tangannya melepuh demi membuat pagar kandang kambing."
- phrase 2 needs 6 beats, has 1: "Namun sore itu dadanya langsung sesak saat melihat pamannya justru memasukkan semua ujung kayu yang masih baru ke dalam bara api."
- phrase 3 needs 3 beats, has 1: "Asap mengepul pekat hingga pangkal kayu berubah hitam hangus seperti arang."
- phrase 5 needs 2 beats, has 1: "merasa keringatnya seharian sengaja dirusak tanpa alasan."
- phrase 7 needs 2 beats, has 1: "melainkan hanya mengikis sedikit lapisan hitam itu dengan kuku."
- phrase 9 needs 5 beats, has 1: "bagian yang hangus tersebut sudah kehilangan hampir seluruh serat selulosa yang menjadi makanan utama rayap dan jamur tanah."
- phrase 10 needs 4 beats, has 1: "Lapisan karbon murni itu juga menutup pori-pori kayu sehingga air hujan tidak mudah meresap ke dalam."
- phrase 11 needs 3 beats, has 1: "Tanpa mengeluarkan sepeser pun uang untuk cairan antirayap beracun,"
- phrase 12 needs 4 beats, has 1: "tiang kayu yang dibakar ujungnya mampu berdiri kokoh di dalam tanah basah hingga dua puluh tahun."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
