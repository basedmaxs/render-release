# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f0-f83  (2.8 s)
> Setiap angin lembah bertiup lewat tengah malam,
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 2. f91-f183  (3.1 s)
> suara rintihan panjang selalu terdengar menggema dari arah persawahan.
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 3. f197-f348  (5.0 s)
> Rina yang baru pertama kali menginap di rumah pamannya langsung menarik selimut rapat-rapat,
- [f292] **menarik** -> CHEER / LAUGH: `act('handsUp'|'clap', 36, {hops:2, expr:'laugh'})`
  - 3 phases: **anticipate** crouch, fists tight -> **peak** jump, arms up -> **follow-through** land, bounce, clap; **world**: things on the table jump, chairs rock. If the framing changes by a cut, cut at the peak.
- only 1 verb for 5.0 s: add 3 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 4. f353-f445  (3.1 s)
> yakin ada sosok penunggu yang menangis di dekat sungai.
- **no action verb** -> INVENT (needs about 2 beats): cross the room while talking (walk + talk:true), stop and point

## 5. f449-f484  (1.1 s)
> Keesokan paginya,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f496-f632  (4.6 s)
> rasa penasaran mendorongnya berjalan mengikuti arah suara itu hingga ke ujung pematang.
- [f496] **penasaran** -> THINK / SHRUG: `act('toFace'|'shrug', 40)`
  - 3 phases: **anticipate** head tilts, hand to chin -> **peak** shrug, palms up -> **follow-through** weight shifts, glance away; **world**: (face-only is not enough: add a step or a hand). If the framing changes by a cut, cut at the peak.
- [f527] **berjalan** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.
- only 2 verbs for 4.6 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 7. f637-f685  (1.6 s)
> Di sana tidak ada makhluk halus,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 8. f690-f875  (6.2 s)
> melainkan sebatang bambu tinggi yang dipahat dengan beberapa celah sempit memanjang lalu diikat tegak di puncak pohon.
- **no action verb** -> INVENT (needs about 5 beats): cross the room while talking (walk + talk:true), stop and point

## 9. f875-f947  (2.4 s)
> Warga menyebutnya suling angin.
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 10. f956-f1029  (2.4 s)
> Bagi petani tua yang terbiasa mendengar alam,
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 11. f1037-f1129  (3.1 s)
> alat sederhana itu adalah radar cuaca paling akurat.
- **no action verb** -> INVENT (needs about 2 beats): hold the object up and show it (reach + item), then walk away with it

## 12. f1139-f1197  (1.9 s)
> Dari dalam kamar tanpa perlu keluar rumah,
- [f1174] **keluar** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.

## 13. f1209-f1300  (3.0 s)
> mereka bisa membaca kecepatan angin lewat tinggi rendahnya nada.
- [f1219] **membaca** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.0 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 14. f1330-f1423  (3.1 s)
> Dengungan pelan berarti cuaca aman untuk menjemur gabah esok hari,
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 15. f1432-f1515  (2.8 s)
> tetapi begitu suaranya melengking tinggi seperti tangisan,
- **no action verb** -> INVENT (needs about 2 beats): hold the object up and show it (reach + item), then walk away with it

## 16. f1529-f1647  (3.9 s)
> seluruh desa segera mengikat atap kandang sebelum badai turun menjelang subuh.
- [f1614] **turun** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.9 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## Check
- 17 cues for 55 s of speech = one every 3.2 s (target <= 1.2 s).
- phrase 1 needs 2 beats, has 1: "Setiap angin lembah bertiup lewat tengah malam,"
- phrase 2 needs 2 beats, has 1: "suara rintihan panjang selalu terdengar menggema dari arah persawahan."
- phrase 3 needs 4 beats, has 1: "Rina yang baru pertama kali menginap di rumah pamannya langsung menarik selimut rapat-rapat,"
- phrase 4 needs 2 beats, has 1: "yakin ada sosok penunggu yang menangis di dekat sungai."
- phrase 6 needs 3 beats, has 2: "rasa penasaran mendorongnya berjalan mengikuti arah suara itu hingga ke ujung pematang."
- phrase 8 needs 5 beats, has 1: "melainkan sebatang bambu tinggi yang dipahat dengan beberapa celah sempit memanjang lalu diikat tegak di puncak pohon."
- phrase 10 needs 2 beats, has 1: "Bagi petani tua yang terbiasa mendengar alam,"
- phrase 11 needs 2 beats, has 1: "alat sederhana itu adalah radar cuaca paling akurat."
- phrase 13 needs 2 beats, has 1: "mereka bisa membaca kecepatan angin lewat tinggi rendahnya nada."
- phrase 14 needs 2 beats, has 1: "Dengungan pelan berarti cuaca aman untuk menjemur gabah esok hari,"
- phrase 15 needs 2 beats, has 1: "tetapi begitu suaranya melengking tinggi seperti tangisan,"
- phrase 16 needs 3 beats, has 1: "seluruh desa segera mengikat atap kandang sebelum badai turun menjelang subuh."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
