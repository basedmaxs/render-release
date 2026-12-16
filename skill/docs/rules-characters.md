# Character rules (detail)

If a number here disagrees with `SKILL.md` or the code, they win. How to build the cast: `docs/characters.md`; how it acts, turns and is lint-checked: `docs/staging.md`.

- **One kind of person:** the foziscribe cast (`engine/person.ts` over `engine/skeleton.ts`), flat cards that turn to the camera in the lit diorama. No other drawing of people, no stickmen, no old bean-heads.
- **The cast follows the story and its era** and is decided by Claude, not asked: pick the names from `engine/wardrobe.ts` that fit the place, job and time, change pieces with `wear`, write them once in `src/outfits.ts` and spread them into every shot. A kit example cast never goes into a video (`EXAMPLE_CAST`, `build.mjs` / `render.mjs` stop).
- **Recognisable at a glance:** a different body colour and hat per character, one identifying accessory each (three at most), the same clothes in every shot.
- **Face visible whenever someone talks or reacts** (front or 3/4); `look` keeps the body within 0.9 rad of the camera. Side view for walking; back view only for a reveal or a walk away.
- **Nobody is frozen:** `alive` stays on, every character has a pose or a face change about every 1.2-2 s, a figure that goes somewhere WALKS there, gaze is on the thing or the person, never on the lens. `node motion.mjs .` checks it.
- **Gesture timing:** poses finish `beat(word)` = 4 frames before the word, faces land 2 frames before the stressed word; both are automatic from the frame numbers you give.
- **Scale in real metres:** adult 1.7 m, kid about 1.3 m; two cards never share a spot closer than 0.5 m, a standing figure stands clear of props (`docs/staging.md`, "nothing may cut a figure").
- **Held things:** drawn items through `wear.left` / `wear.right`, real 3D props through `hold`; never a prop floating at a guessed position.
