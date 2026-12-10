# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f8-f154  (4.9 s)
> Bu Sari jatuh terduduk di pematang sambil memeluk sebatang tanaman kedelai dengan tangan gemetar.
- [f14] **jatuh** -> SIT / RISE / FALL: `sit(seat) / rise()`
  - 3 phases: **anticipate** hand on the seat, bend -> **peak** drop / push up -> **follow-through** bounce, settle, grab the table; **world**: chair rolls, cushion dents. If the framing changes by a cut, cut at the peak.
- [f65] **memeluk** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.
- [f135] **gemetar.** -> JUMP / STARTLE: `act('handsUp', 24, {hops:1, expr:'shock'})`
  - 3 phases: **anticipate** freeze one frame -> **peak** jump back, hands up -> **follow-through** shoulders rise, step back; **world**: dropped object, chair scrapes. If the framing changes by a cut, cut at the peak.
- only 3 verbs for 4.9 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 2. f170-f191  (0.7 s)
> Saat dicabut,
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 3. f198-f309  (3.7 s)
> seluruh bagian akarnya dipenuhi puluhan benjolan bulat aneh seperti bisul.
- **no action verb** -> INVENT (needs about 3 beats): hold the object up and show it (reach + item), then walk away with it

## 4. f320-f374  (1.8 s)
> Air matanya langsung pecah.
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk + talk:true), stop and point

## 5. f376-f472  (3.2 s)
> Biaya ujian sekolah anaknya bergantung penuh pada panen bulan depan,
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f478-f586  (3.6 s)
> dan ia yakin ladangnya baru saja terserang tumor tanaman mematikan.
- [f566] **mematikan.** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.6 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 7. f596-f638  (1.4 s)
> Melihat Bu Sari menangis,
- [f593] **Melihat** -> LOOK: `act(null|'hold', 36, {face: thing, glance})`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.

## 8. f650-f816  (5.5 s)
> seorang petugas penyuluh pertanian menghampiri lalu membelah satu benjolan itu menggunakan kuku jarinya.
- [f695] **menghampiri** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 5.5 s: add 3 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 9. f826-f847  (0.7 s)
> Bukannya busuk,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 10. f854-f996  (4.7 s)
> bagian dalam benjolan itu justru berwarna merah muda cerah seperti setetes darah segar.
- **no action verb** -> INVENT (needs about 3 beats): walk to the thing the sentence names and put a hand on it

## 11. f1011-f1053  (1.4 s)
> Sang petugas tersenyum lega.
- [f1027] **tersenyum** -> CHEER / LAUGH: `act('handsUp'|'clap', 36, {hops:2, expr:'laugh'})`
  - 3 phases: **anticipate** crouch, fists tight -> **peak** jump, arms up -> **follow-through** land, bounce, clap; **world**: things on the table jump, chairs rock. If the framing changes by a cut, cut at the peak.

## 12. f1063-f1235  (5.7 s)
> Warna merah itu adalah bukti bahwa jutaan bakteri baik bernama Rhizobium sedang bekerja aktif di sana.
- **no action verb** -> INVENT (needs about 4 beats): cross the room while talking (walk + talk:true), stop and point

## 13. f1250-f1429  (6.0 s)
> Mereka menyedot gas nitrogen gratis langsung dari udara lalu mengubahnya menjadi pupuk alami bagi tanaman kedelai.
- **no action verb** -> INVENT (needs about 4 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 14. f1440-f1666  (7.5 s)
> Benda menakutkan yang sempat membuat Bu Sari hampir pingsan ternyata adalah pabrik pupuk bawah tanah yang sedang menyelamatkan panennya.
- [f1589] **bawah** -> CARRY: `walk(to, {carry:'box'|'paper'|'bag'})`
  - 3 phases: **anticipate** bend, grip with both hands -> **peak** heave it up and go -> **follow-through** shift the load, shoulders drop; **world**: box scrapes, dust, things on top wobble. If the framing changes by a cut, cut at the peak.
- only 1 verb for 7.5 s: add 5 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## Check
- 16 cues for 55 s of speech = one every 3.5 s (target <= 1.2 s).
- phrase 1 needs 4 beats, has 3: "Bu Sari jatuh terduduk di pematang sambil memeluk sebatang tanaman kedelai dengan tangan gemetar."
- phrase 3 needs 3 beats, has 1: "seluruh bagian akarnya dipenuhi puluhan benjolan bulat aneh seperti bisul."
- phrase 5 needs 2 beats, has 1: "Biaya ujian sekolah anaknya bergantung penuh pada panen bulan depan,"
- phrase 6 needs 2 beats, has 1: "dan ia yakin ladangnya baru saja terserang tumor tanaman mematikan."
- phrase 8 needs 4 beats, has 1: "seorang petugas penyuluh pertanian menghampiri lalu membelah satu benjolan itu menggunakan kuku jarinya."
- phrase 10 needs 3 beats, has 1: "bagian dalam benjolan itu justru berwarna merah muda cerah seperti setetes darah segar."
- phrase 12 needs 4 beats, has 1: "Warna merah itu adalah bukti bahwa jutaan bakteri baik bernama Rhizobium sedang bekerja aktif di sana."
- phrase 13 needs 4 beats, has 1: "Mereka menyedot gas nitrogen gratis langsung dari udara lalu mengubahnya menjadi pupuk alami bagi tanaman kedelai."
- phrase 14 needs 6 beats, has 1: "Benda menakutkan yang sempat membuat Bu Sari hampir pingsan ternyata adalah pabrik pupuk bawah tanah yang sedang menyelamatkan panennya."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
