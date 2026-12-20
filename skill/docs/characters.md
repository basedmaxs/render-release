# The cast (v24): cartoon people over a 3D skeleton

Every character is the same kind of person: a toon-drawn figure (thick-thin ink, superellipse head, bean torso, single-stroke limbs with ink-dot hands) drawn over a REAL 3D skeleton, so it can turn, walk, sit and act. It stands in the diorama as a flat card that always turns to the camera, takes the world's light and casts a person-shaped shadow. Never draw another kind of person. (The cast comes from the foziscribe character files; the old bean-head cast, `makeCast`, `Outfit`, `figure()`, `Track` choreography and the Roman kit are gone.)

| file (`engine/`) | what |
|---|---|
| `wardrobe.ts` | 53 named people dressed by era (`WARDROBE`); add a role or an era here |
| `person.ts` | `Wear` (everything a person wears), `drawPerson()`; add a hat, hair or hand item here |
| `skeleton.ts` | the 3D joints (two-bone IK), `solve()`, `view()` |
| `acting.ts` | the body acts out the face and the gesture (`emotion`, `gesture`, `talking`) |
| `face.ts`, `faces.ts` | eyes, mouths, brows; the 20 named faces |
| `poses.ts` | the 22 named poses (joint angles) |
| `timeline.ts` | `beat()`, `keyed()`, `faceAt()`, the style constants |
| `character.ts` | `CharSpec` (what a story says about one person) and `castAt(spec, frame, camera)` |
| `cardstage.ts` | the cards in the world: `stageScene()`, canvas pool, `Actor`, `HeldRig` |
| `toon.ts` | `Pen` and the drawing parts; `cardfx.ts` = effect stamps (burst, splash, puff, stars, ring, cloud, shadows) |

## 1. Choose the cast (decide yourself, never ask)
Before the shot plan, read the script and write the cast table in `work/PLAN.md`: character | role in the story | wardrobe name + what changes (`wear`) | one thing that makes them recognisable | pose / face per beat (`docs/staging.md`).
- **One era per story.** Pick every name from the story's era and place: a station story takes `worker`, `engineer`, `adult`; ancient Rome takes `legion`, `oldSoldier`, `senator`, `romanMan`, `romanWoman`; a pirate tale `pirate`, `sailor`. No hard hat in a Roman street, no tricorn in an office. If no name fits, build the person with a whole `Wear` or add an entry to `wardrobe.ts`.
- **Different at a glance:** each character gets their own colour of body and hat; two people in one frame never share a body colour. At most three distinctive items per person; one is enough.
- **Same clothes in every shot.** The wardrobe name and `wear` live once, in `src/outfits.ts`; `choreo.ts` spreads them into every scene (`{ id: "ana", ...ANA, ... }`).
- **Names by era:** present day `adult woman kid grandma scientist bigGuy worker engineer tourist farmer teacher doctor nurse chef police businessman` / Indonesia `ibuHijab bapakBakso siswaSD siswiSD` / kingdoms and fantasy `king queen knight viking wizard pirate ninja cowboy sultan pharaoh victorian` / trades `firefighter astronaut pilot judge detective postman lifeguard sailor royalGuard` / tales `jester princess witch monk mummy archer` / East Asia `samurai kimonoLady` / Rome `legion oldSoldier senator romanMan romanWoman`.
- `src/outfits.ts` carries `EXAMPLE_CAST = true` in the kit example; `build.mjs` / `render.mjs` stop while it is true or while the file is unchanged from the example (`ALLOW_EXAMPLE_CAST=1` is for kit tests only, never for a user's video). Rewrite it from the cast table, look at it on `web/castsheet.html`, set the flag to false.

## 2. Dress them: `Wear` (top of `person.ts` lists every value)
`size` (`adult` 1.7 m, `stout`, `kid` about 1.3 m), `body` (shirt / coat colour), `legs`, `skin`, `shoes`, `hair` (`short bob long bun pigtails curly spiky none`) + `hairColor`, `hat` + `hatColor` + `trim` (cap hardhat straw peci hijab crown chef nurse police cowboy pirate wizard turban pharaoh viking knight roman ninja beanie tophat bandana samurai firefighter astronaut pilot judge fedora jester cone hood bearskin sailor flower), `robe` (to the ankles), `skirt`, `cape`, `apron`, `tie`, `towel`, `sash`, `belt`, `buttons`, `armor`, `stripes`, `lapels`, `badge`, `beard`, `moustache`, `glasses`, `shades`, `wraps`, `face` (a resting face for this person), and the hand items `left` / `right` (`spear shield sword staff broom wrench book flask cane scepter ladle pitchfork fan magnifier gavel lantern buoy letter bow`).
Change pieces for a story with `wear`: `{ who: "adult", wear: { body: "#c0353a", hat: "peci" } }`. A new hat, hair or item = one more `case` in `drawHat()` / the item switch of `person.ts` (draw it through `Pen`, so it turns with the head); a new person = one more entry in `wardrobe.ts`. Render a still and check it reads in one second.

## 3. Faces (20) and what they say
`neutral happy smile smug shocked panic scared confused thinking dizzy starstruck sad crying angry annoyed proud embarrassed sleepy knockedOut determined`. A face is keyed to the STRESSED word: `faces: [{ word: frame, face: "shocked" }]`; it swaps through a blink and lands 2 frames before the word (automatic). A new face about every 1.2 s. The body acts the face out by itself (`emotion()`): shocked jumps back, proud puffs up, sad droops.

## 4. Poses (22), gestures and acting
`idle wave point pointUp shrug armsUp think facepalm handsOnHips present cower celebrate lookUp lookDown sit offer water holdUp` + the moving ones `jump clap explain bow`. `poses: [{ at, value }]`: `at` is the frame the gesture FINISHES (`beat(wordFrame)` = 4 frames before its word); it starts 5 frames earlier and the head trails the hand by 3 (automatic). A custom `Pose` object (joint angles, `poses.ts`) works too.
- `alive` (default true): breathing, weight shift, anticipation and follow-through on every gesture, expression-driven body motion. `alive: false` = dead-still holds: only for a statue or a frozen reaction (`node motion.mjs` warns).
- `energy` 0.6 (subtle) .. 1 .. 1.4 (very big): scales all of the acting. `nods: [wordFrames]`: the head dips on those words. `talk: [[from, to]]`: while the voice speaks, the mouth moves and the body follows the words.
- **Walks:** `walk: { from: [x, z], to: [x, z], start, end }` (frames, shot-local). The legs swing with the distance travelled (no foot slide); the figure faces its heading, then turns to `facing` / `look` over 6 frames after it arrives. Speed 0.9-1.6 m/s reads as walking, over 2 as running: it is `distance / ((end - start) / 30)`.
- **Sitting:** pose `sit`. The pelvis is 0.40 m (kid 0.28 m) above the card's feet, so put the card's `y` at `seat height - 0.40 x scale` (a 0.45 m bench: `y = 0.05`). Seated people turn and gesture like standing ones.

## 5. Turning: who faces whom
`facing` is radians around Y: `0` = facing +z, `turnTo(from, to)` = toward a ground point. Better: **`look: [x, z]`** turns the person toward that point but never further than `turn` (default 0.9 rad) off the camera, so the face stays readable in 3/4 (profiles hide faces; `turn: 1.2` is nearly a profile). Two people talking stand at least 1.6 m apart, `look` at each other, and are framed `medium` or `side`. Walkers turn to their heading, so a walker across the picture is a side view (feet glued). The back view is for ACTIONS (v25): a climber seen from behind, a shooter over the shoulder; give them `facing` (the body then keeps its own direction, not the camera's) and `acts` (`docs/semitake.md`). `turns: [{ at, facing, dur }]` turns a figure from its action to the lens before it talks.

## 6. Things in hands
- **Drawn items:** `wear.right: "wrench"` etc.: part of the drawing, in the hand through every pose.
- **Real 3D props:** `hold: [{ id, make: () => THREE.Object3D, side?: 1 | -1, from?, to?, offset?, rotation?, scale? }]` (see `mug()` in `example/starter/outfits.ts`). `side 1` = the screen-right hand. The prop rides the hand through every gesture and stays upright; `from` / `to` pop it in and out (`from` pops in over 3 frames). Metres, origin in the grip. Never float a held prop at a guessed position.
- **Handovers:** `handWorld(who, position, facing, pose, side, scale)` gives the world position of a hand in a pose; arc the prop from the giver's hand to the taker's, end the giver's `hold` on the arc's start and begin the taker's on its end.

## 7. Checking (do all of it before the long render)
1. `web/castsheet.html` (put your `who` / `wear` list in it): five views and four poses per person; the face reads in every 3/4, hats and hair turn with the head, nothing clips, the colours differ.
2. `node motion.mjs .`: nobody still, a pose answered by a face, cuts on action (`docs/staging.md`).
3. Stills at phone size of every shot, then the contact sheet (`docs/qa.md`).
4. `bones: true` on a spec draws the skeleton over the person when a pose looks wrong (remove it before the render).

## 8. Style numbers (measured, follow them)
Gesture 5 frames, finishing 4 before its word; head trails 3; face swap through a blink 2 frames before the stressed word; a new picture every ~2 s; a new pose or face about every 1.2-2 s; people ~1.7 m (adult) / ~1.3 m (kid), in real metres. Keep every face above the caption band (aim the camera's look at head height, y about 1.0-1.3 for a kid, 1.5 for an adult).
