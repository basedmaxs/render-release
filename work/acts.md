# Actions from the narration (id)

Every verb below is something a figure DOES on screen, starting `--lead` frames before the word. The beat column is the choreography call that draws it (`engine/action.ts`, docs/staging.md section 6). Camera: shots.py and docs/camera.md.

## 1. f0-f59  (2.0 s)
> Alat berat sudah menyala di lereng bukit,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 2. f65-f148  (2.8 s)
> siap merobohkan pohon beringin raksasa demi memperlebar jalan.
- [f93] **beringin** -> HAND OVER: `act('reach', 36, {item, face})`
  - 3 phases: **anticipate** pull the object back, eyes on the other face -> **peak** thrust it out at arm's length -> **follow-through** other hand grabs, the giver steps back; **world**: paper bends, the object swings in the other's grip. If the framing changes by a cut, cut at the peak.
- [f134] **jalan.** -> WALK: `walk(to, {via?})`
  - 3 phases: **anticipate** shift weight, turn the shoulders -> **peak** stride toward the goal -> **follow-through** stop with a small step back, arms settle; **world**: door swings, floor creaks, light changes. If the framing changes by a cut, cut at the peak.

## 3. f157-f270  (3.8 s)
> Namun Pak Darso berdiri sendirian di depan keruk besi dengan air mata menetes.
- [f177] **berdiri** -> SIT / RISE / FALL: `sit(seat) / rise()`
  - 3 phases: **anticipate** hand on the seat, bend -> **peak** drop / push up -> **follow-through** bounce, settle, grab the table; **world**: chair rolls, cushion dents. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.8 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 4. f286-f438  (5.1 s)
> Sejak dulu warga dilarang menyentuh pohon itu karena dipercaya membawa kutukan mengerikan.
- [f330] **menyentuh** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.
- [f392] **membawa** -> CARRY: `walk(to, {carry:'box'|'paper'|'bag'})`
  - 3 phases: **anticipate** bend, grip with both hands -> **peak** heave it up and go -> **follow-through** shift the load, shoulders drop; **world**: box scrapes, dust, things on top wobble. If the framing changes by a cut, cut at the peak.
- only 2 verbs for 5.1 s: add 2 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 5. f450-f571  (4.0 s)
> Pekerja proyek mencibir dan menyebutnya tahayul kuno yang menghambat kemajuan.
- **no action verb** -> INVENT (needs about 3 beats): react to what was just said: turn to the speaker, handsUp / shrug / point

## 6. f586-f659  (2.5 s)
> Mereka tidak tahu bahwa kutukan itu memang nyata,
- **no action verb** -> INVENT (needs about 2 beats): walk to the thing the sentence names and put a hand on it

## 7. f668-f688  (0.6 s)
> bukan hantu,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 8. f695-f721  (0.9 s)
> melainkan kekeringan.
- **no action verb** -> INVENT (needs about 1 beat): cross the room while talking (walk + talk:true), stop and point

## 9. f733-f828  (3.2 s)
> Rimbun daun beringin menahan penguapan dari terik matahari,
- [f752] **beringin** -> HAND OVER: `act('reach', 36, {item, face})`
  - 3 phases: **anticipate** pull the object back, eyes on the other face -> **peak** thrust it out at arm's length -> **follow-through** other hand grabs, the giver steps back; **world**: paper bends, the object swings in the other's grip. If the framing changes by a cut, cut at the peak.
- [f765] **menahan** -> USE / TOUCH: `act('reach', 30, {item}) / walk to it`
  - 3 phases: **anticipate** reach out, eyes on the thing -> **peak** grab / push / pull -> **follow-through** the thing gives, hand recoils or holds; **world**: door swings, lever clicks, light changes. If the framing changes by a cut, cut at the peak.

## 10. f828-f1071  (8.1 s)
> sementara jutaan akarnya bekerja seperti spons raksasa yang menyimpan air hujan dan mengalirkannya ke mata air desa sepanjang kemarau.
- [f935] **menyimpan** -> PUT / THROW: `act('reach'|'swing', 24, {item})`
  - 3 phases: **anticipate** wind up, weight on the back foot -> **peak** release -> **follow-through** arm follows through, body turns after it; **world**: object lands, bounces, slides, something falls over. If the framing changes by a cut, cut at the peak.
- only 1 verb for 8.1 s: add 5 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 11. f1078-f1126  (1.6 s)
> Jika pohon itu tumbang hari ini,
- **no action verb** -> INVENT (needs about 1 beat): hold the object up and show it (reach + item), then walk away with it

## 12. f1133-f1241  (3.6 s)
> seluruh sumur warga di bawah bukit akan mengering menjadi debu dalam dua tahun.
- [f1160] **bawah** -> CARRY: `walk(to, {carry:'box'|'paper'|'bag'})`
  - 3 phases: **anticipate** bend, grip with both hands -> **peak** heave it up and go -> **follow-through** shift the load, shoulders drop; **world**: box scrapes, dust, things on top wobble. If the framing changes by a cut, cut at the peak.
- only 1 verb for 3.6 s: add 1 more beat(s) from context (a reaction, a step toward the thing, a hand on it)

## 13. f1255-f1311  (1.9 s)
> Cerita mistis itu bukan kebodohan,
- **no action verb** -> INVENT (needs about 1 beat): react to what was just said: turn to the speaker, handsUp / shrug / point

## 14. f1318-f1469  (5.0 s)
> melainkan hukum alam yang diciptakan leluhur agar tidak ada satu pun manusia yang berani melanggarnya.
- **no action verb** -> INVENT (needs about 4 beats): walk to the thing the sentence names and put a hand on it

## Check
- 17 cues for 49 s of speech = one every 2.9 s (target <= 1.2 s).
- phrase 3 needs 3 beats, has 1: "Namun Pak Darso berdiri sendirian di depan keruk besi dengan air mata menetes."
- phrase 4 needs 4 beats, has 2: "Sejak dulu warga dilarang menyentuh pohon itu karena dipercaya membawa kutukan mengerikan."
- phrase 5 needs 3 beats, has 1: "Pekerja proyek mencibir dan menyebutnya tahayul kuno yang menghambat kemajuan."
- phrase 6 needs 2 beats, has 1: "Mereka tidak tahu bahwa kutukan itu memang nyata,"
- phrase 10 needs 6 beats, has 1: "sementara jutaan akarnya bekerja seperti spons raksasa yang menyimpan air hujan dan mengalirkannya ke mata air desa sepanjang kemarau."
- phrase 12 needs 2 beats, has 1: "seluruh sumur warga di bawah bukit akan mengering menjadi debu dalam dua tahun."
- phrase 14 needs 4 beats, has 1: "melainkan hukum alam yang diciptakan leluhur agar tidak ada satu pun manusia yang berani melanggarnya."
- Every framing holds at least ONE touch of an object (grab, push, pull, open, point at, tap, hold, throw, check) and three phases: anticipation -> peak -> follow-through; the world answers (dust, door, water, paper, light).
- Nobody stands still for more than 0.7 s and the hands never hang at the sides (`node motion.mjs .` checks it); no cut on a held pose.

## Static phrases found (banned, docs/staging.md section 7): rewrite each as a kinetic verb with an object
- src/toon.ts:1366: /** STORY ACTIONS for stand / sit cards (front and 3/4 view), so nobody just stands facing the lens. `gk` 0..1 = progress (extension, or the
