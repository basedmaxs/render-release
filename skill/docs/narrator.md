# The narrator camera (v26)

The camera is a **second narrator**. The voice says what happens; the camera decides where the viewer looks and what they feel, and it gets there a little **before** the voice does. Every sentence of the voiceover gets one camera beat with a **job** (what the camera does to the viewer's attention) and a **why** (what the viewer learns or feels). A camera without a reason is decoration.

It is built on the engine of the old camera: `landKeys` (`engine/landhold.ts`: the lens lands LEAD = 10 frames before the key word, eases out over 15+ frames, then creeps), rack focus, the presets of `engine/camera.ts` and the hand-held float. What is new is the layer above them, `engine/narrator.ts`: the jobs, `say()`, and a lint that checks the camera against the sentences of the voice. The ideas "every move is sealed", "a purpose for every shot" and "hold a beat before a reveal" are adapted from the shot-director skill of [cinematic-skills](https://github.com/AustinZ21/cinematic-skills) (AustinZ21, MIT).

## 1. The nine jobs

| job | the viewer sees | what the camera does | built from |
|---|---|---|---|
| `ESTABLISH` | where we are and who is there | wide, 3/4 angle, slow push-in | `establish()` |
| `POINT` | the thing the voice names | glides to a close shot and lands before the word; **the focus racks onto it** | `insert()` + `focus` |
| `FOLLOW` | the thing being done and what it is done to | stays with the doer (side, behind, ahead) | `follow(figure(...))`, `actBeats()` |
| `COMPARE` | two things set against each other | one lens position; the look point swings from A to B on the contrast word | `compare()` (two beats) |
| `REVEAL` | the turn: what was held back, now seen whole | a held tight or partial frame, then ONE long glide (45 frames) out to the whole picture on the pivot word | a static wide framing + long `dur` |
| `REACT` | what the person feels | close-up a few degrees off axis; **no hand-held** | `closeup()` |
| `EXPLAIN` | why it happens: the inside, the flow, the culprit | a slow arc round the mechanism; pair it with a visual mode (`docs/visual-modes.md`) | `mechanism()` |
| `ESCALATE` | pressure rising | each beat tighter (x0.8), lower and more tilted than the one before | `escalate()` |
| `PAYOFF` | the consequence, the last word | lands on the last word and pulls back slowly with a small roll; **no hand-held** | `payoff()` |

A place change is not a job: it is the `via` of the next `ShotDef` (dissolve, match cut, push-through, follow: `docs/camera.md`).

## 2. From the voice to the camera

1. `python3 timing.py voice.mp3 script.txt --out work` (word timings), then **`python3 narrate.py`**. It splits the voice into sentences and writes `work/narrator.json` (read by the lint) and `work/NARRATION.md`: one row per sentence with a **proposed job** (from cue words: *ternyata / you see* -> REVEAL, *tapi / but* -> COMPARE, *karena / because* -> EXPLAIN, a feeling -> REACT, an action verb -> FOLLOW, the first sentence -> ESTABLISH, the last -> PAYOFF, otherwise POINT), the **key word** and the frame the lens must land on, plus a `say(...)` line to paste.
2. **Read the plan as a director.** The proposal is a heuristic: change a job where the story wants something else, and put the pivot of the story on a REVEAL and the mechanism on an EXPLAIN (`docs/staging.md` section 3).
3. In `src/story.ts` write one `NBeat[]` per shot, and export what the lint reads (see `example/narrator/story.ts`):
```ts
const B1: NBeat[] = [
  say("ESTABLISH", { word: 0,   why: "where we are", subject: [0, 1.5, -2], dist: 14, fov: 62 }),
  say("POINT",     { word: 142, why: "the valve the voice names", object: VALVE }),                // the focus racks onto VALVE
  say("FOLLOW",    { word: 190, why: "Ben turns it", s: follow(figure(BEN, 150), { rel: 60, dist: 3 }) }),
];
const KEYS = { 1: landKeys(B1, SHOTS[0].a) };  const FOCUS = { 1: rackFocus(B1, SHOTS[0].a, KEYS[1]) };
export const NARRATION = [...describe(1, B1, SHOTS[0].a)];
```
4. `node build.mjs . && node motion.mjs .`, then stills at the key frames (`render.mjs stills`), and fix one note at a time.

## 3. `say(job, options)`

`word` (the frame of the key word) and `why` are required, plus a target: `subject` / `object` / `face` / `center` / `look`, or your own camera function `s` (for FOLLOW and anything the presets do not cover). Optional: `dist`, `az` (degrees round the target, 0 = from +z), `h` (lens height), `fov`, `dur` (the glide in frames, at least 15), `cut: true` (a hard cut instead of a glide), `focus` / `rack` (rack focus), `span` (EXPLAIN and PAYOFF: frames of the arc), `pull`, `roll`, `radius`, `sweep`, `pos` (COMPARE and REVEAL: the lens position).

**`tone`** is the camera's comment: `"awe"` puts the lens at the worm's-eye height (a boast, a threat, a hero), `"small"` puts it high looking down (a mistake, something minor). Use it on one or two beats, not on every one.

`compare(pos, a, b, wordA, wordB, why)` returns the two COMPARE beats; `escalate(subject, [w1, w2, w3], why)` returns tighter and tighter beats; `jobOf(beats)` gives the `job` of the `ShotDef` (a shot made only of REACT / PAYOFF beats is still); `describe(shot, beats, from)` builds the rows the lint reads (`from` = the first frame of the shot).

## 4. Rules

- **Sealed beats.** Every beat has a start (the framing before it), an end (where it lands), a speed and what stays still. One main move per beat; never two at once.
- **The camera serves the sentence, and arrives before the key word** (LEAD = 10; 8-15 is the range). Never after it.
- **Hold before a reveal.** The beat before a REVEAL holds for 20+ frames; then the REVEAL glides once, long. Hold a beat longer than is comfortable.
- **The arithmetic of a REVEAL.** The words of the beat before it and of the REVEAL must be at least `hold + dur + LEAD` apart: 20 + 45 + 10 = 75 frames (2.5 s) at the default glide. Sentences closer than that cannot hold a REVEAL in one shot: put the withheld frame in the shot before and let a cut bring the whole picture, or move the pivot to its own shot.
- **A big change of framing needs a long glide.** From a wide shot to a close-up (or back) give `dur: 45-70`; `SPEED` names the shots where a glide is too fast (normal push 8 %/s, a fast pull-out 25 %/s). Close beats of similar size (WS -> WS, MS -> MS) can use the default 30.
- **REACT** stands at 2.2-2.6 m with a 34 degree lens: the figures are flat cards, and closer than 2 m the face fills the frame and the cap is cut.
- **Vary the jobs.** Never the same job three times in a row (`JOBRUN`; ESCALATE and COMPARE are the exceptions). A good order for 45-60 s: ESTABLISH, FOLLOW, POINT, REACT, FOLLOW, POINT, EXPLAIN (1-3), ESCALATE, REVEAL on the pivot where there is one, REACT, PAYOFF.
- **Choose the job from what the viewer should feel**, not from what looks impressive: curiosity = POINT / REVEAL; tension = ESCALATE; warmth or doubt = REACT; awe = ESTABLISH or POINT with `tone: "awe"`; irony = `tone: "small"`; understanding = EXPLAIN.
- **The film ends on a PAYOFF** that lands on the last word and holds. Frame 0 is a composed hook (a character mid-act with the key object), never black.
- **Static first when unsure.** If the picture does not work still, no move will save it.
- **The vertical frame:** tilts, pedestals, arcs and depth carry it; pans and trucks read narrow (`docs/camera.md`).
- The grammar of the cuts still applies to every cut between shots: `OPEN`, `JUMP`, `AXIS`, `PUSH`, `RHYTHM`, `VIA`, `SPEED`, `MIX` (`docs/camera.md`).

## 5. What `node motion.mjs .` checks (needs `NARRATION`; the `NARRATE` check needs `work/narrator.json`)

| code | fails when |
|---|---|
| `NARRATE` | a sentence of the voice has no camera beat (a beat counts if its word is inside the sentence, 6 frames early at most). **Warning:** the only beat arrives 15+ frames after the key word |
| `JOB`, `WHY` | a beat has an unknown job, or no reason (fewer than 4 characters) |
| `JOBRUN` | the same job three beats in a row (ESCALATE and COMPARE excepted) |
| `PAYOFF` | the last beat is not a PAYOFF |
| `REVEALHOLD` | a REVEAL glide starts less than 20 frames after the beat before it landed in the same shot |
| `SPEED`, `JUMP`, `OPEN`... | the cut grammar of `docs/camera.md` (not a narrator code; it still checks every glide and every cut) |
| `FIRST` (warning) | the film opens with a job other than ESTABLISH |
| `STALE` (warning) | the camera says nothing for 4.5 s inside one shot |

`node selftest.mjs .` tests the maths (65 tests: jobs, `say()`, `describe()`, every lint code). `bash preflight.sh` FAILS a story that exports no `NARRATION` or has no `work/narrator.json`.

## 6. Known limits

- `narrate.py` knows Indonesian and English cue words and splits sentences on `. ! ?`: a voice without punctuation gives one huge sentence. Fix the script or edit `work/narrator.json`.
- The jobs are a proposal, and the lint counts and measures: it cannot tell whether the camera is the *right* one. Look at the stills.
- `ci/support.yml` (the GitHub `timing` task) still runs `shots.py`; run `narrate.py` locally after `timing.py`.
- Characters that act and talk keep their own checks (`FACETALK`, `ACTFRAME`, `ACTS`: `docs/acts.md`).
