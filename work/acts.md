# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the CharSpec fields that draw it (`engine/character.ts` CharSpec, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f9-f134  (4.2 s)
> Fajar langsung memalingkan wajah dengan rasa mual saat melihat proses di atas kapal nelayan itu.
- [f75] **melihat** -> LOOK: `look: thing, poses: lookUp | lookDown | holdUp`
  - 3 phases: **anticipate** head snaps toward the sound -> **peak** eyes lock, lean in -> **follow-through** brow drops, step closer; **world**: what is looked at moves or lights up. If the framing changes by a cut, cut at the peak.
- only 1 verb for 4.2 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 2. f144-f204  (2.0 s)
> Baru saja seekor tuna besar naik ke dek,
- [f180] **naik** -> WALK: `walk {from,to,start,end} at 1-1.6 m/s`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.

## 3. f209-f442  (7.8 s)
> seorang nelayan senior segera melumpuhkan otaknya lalu memasukkan seutas kawat baja tipis memanjang tepat ke dalam tulang belakang ikan tersebut.
- **no action verb** -> INVENT (needs about 6 beats): hold the object up and show it (offer + hold), then walk away with it

## 4. f450-f482  (1.1 s)
> Fajar sempat menegur,
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk, then talk ranges), stop and point

## 5. f497-f580  (2.8 s)
> mengira cara itu kejam dan justru merusak daging ikan mahal.
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker (look), explain / shrug / point

## 6. f588-f633  (1.5 s)
> Namun sang nelayan menjelaskan,
- [f610] **menjelaskan,** -> SPEAK: `talk: [[from,to]] while the voice says it, poses: explain | point | shrug, look: listener`
  - 3 phases: **anticipate** breath, step toward the listener -> **peak** hand chops / points while the mouth moves -> **follow-through** other one nods or steps back; **world**: papers shift, listener reacts. If the framing changes by a cut, cut at the peak.

## 7. f638-f826  (6.3 s)
> bahwa yang ia lakukan adalah teknik ikejime yang justru menghentikan penderitaan ikan dalam sepersekian detik.
- **no action verb** -> INVENT (needs about 5 beats): hold the object up and show it (offer + hold), then walk away with it

## 8. f826-f946  (4.0 s)
> Saat ikan dibiarkan menggelepar hingga kehabisan napas di dek kapal,
- **no action verb** -> INVENT (needs about 3 beats): cross the room while talking (walk, then talk ranges), stop and point

## 9. f954-f1070  (3.9 s)
> ototnya panik dan membakar seluruh cadangan energi menjadi asam laktat.
- [f964] **panik** -> JUMP / STARTLE: `poses: jump | cower, faces: shocked | scared`
  - 3 phases: **anticipate** freeze one frame -> **peak** jump back, hands up -> **follow-through** shoulders rise, step back; **world**: dropped object, chair scrapes. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.9 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 10. f1084-f1160  (2.5 s)
> Asam inilah yang membuat daging ikan cepat lembek,
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 11. f1173-f1195  (0.7 s)
> terasa asam,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (offer + hold), then walk away with it

## 12. f1203-f1238  (1.2 s)
> dan berbau amis menyengat.
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk, then talk ranges), stop and point

## 13. f1247-f1327  (2.6 s)
> Dengan memutus jalur saraf di tulang belakang seketika,
- **no action verb** -> INVENT (needs about 2 beats): react to what was just said: turn to the speaker (look), explain / shrug / point

## 14. f1336-f1386  (1.7 s)
> sinyal kejang langsung berhenti total.
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## 15. f1399-f1457  (2.0 s)
> Cadangan energi di dalam otot tetap utuh,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (offer + hold), then walk away with it

## 16. f1464-f1594  (4.3 s)
> lalu perlahan berubah menjadi senyawa gurih alami yang menjaga daging ikan tetap kencang,
- **no action verb** -> INVENT (needs about 3 beats): cross the room while talking (walk, then talk ranges), stop and point

## 17. f1599-f1610  (0.4 s)
> manis,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker (look), explain / shrug / point

## 18. f1619-f1648  (1.0 s)
> dan segar berhari-hari.
- **no action verb** -> INVENT (needs about 1 beat): walk to the thing the sentence names and put a hand on it

## Check
- 18 cues for 55 s of speech = one every 3.0 s (target <= 1.2 s).
- phrase 1 needs 3 beats, has 1: "Fajar langsung memalingkan wajah dengan rasa mual saat melihat proses di atas kapal nelayan itu."
- phrase 3 needs 6 beats, has 1: "seorang nelayan senior segera melumpuhkan otaknya lalu memasukkan seutas kawat baja tipis memanjang tepat ke dalam tulang belakang ikan tersebut."
- phrase 5 needs 2 beats, has 1: "mengira cara itu kejam dan justru merusak daging ikan mahal."
- phrase 7 needs 5 beats, has 1: "bahwa yang ia lakukan adalah teknik ikejime yang justru menghentikan penderitaan ikan dalam sepersekian detik."
- phrase 8 needs 3 beats, has 1: "Saat ikan dibiarkan menggelepar hingga kehabisan napas di dek kapal,"
- phrase 9 needs 3 beats, has 1: "ototnya panik dan membakar seluruh cadangan energi menjadi asam laktat."
- phrase 10 needs 2 beats, has 1: "Asam inilah yang membuat daging ikan cepat lembek,"
- phrase 13 needs 2 beats, has 1: "Dengan memutus jalur saraf di tulang belakang seketika,"
- phrase 16 needs 3 beats, has 1: "lalu perlahan berubah menjadi senyawa gurih alami yang menjaga daging ikan tetap kencang,"
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/character.ts:59: /** facing that looks at the camera at [cx, cz]; +-0.55 off it reads as a 3/4 turn */
