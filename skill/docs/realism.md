# Realism (v18.8): shiny metal and real-world physics

> Direction (v24.4): places that are looked at use real PBR surfaces (`docs/pbr.md`, `docs/detail.md`). This page describes the painted layer that props and the narrator scaffold still use.

The diorama stays a painted toy world (pushed colour, chunky shapes, stripe-mown hills). What this layer changes is how **metal looks** and how **things move**, so the world answers to the laws a viewer already knows. It is ON by default. `#nophys` = shiny metal, no physical effects. `#toy` = the old all-matte look.

Code: `engine/physics.ts` (three.js parts), `engine/physmath.ts` (pure maths, tested by `selftest.mjs`), `tools/physcheck.mjs` (numbers of the story). No scaffold uses it any more; `selftest.mjs` tests the maths, and `engine/diorama.ts` still has the rail and locomotive props it was shown on.

## 1. Materials: what is shiny and what stays matte

| thing | look | how |
|---|---|---|
| rail head | bright, worn by the wheels | `steel("rail")` metal 1, rough .2 |
| rail web + foot, sleepers' bolts | rust brown, not polished | `steel("railFoot")` metal .45, rough .78 |
| wheel tread, tyres | turned steel | `steel("tire")` rough .26 |
| coupling and connecting rods | brightest metal on the train | `steel("rod")` rough .3 (below .2 a flat rod blows out to a fire-coloured bar) |
| boiler bands, domes, hubs, bells, trim | brass | `steel("brass", hex)` rough .27 |
| smokebox, chimney, frame, lamp posts | black iron: dark but it glints | `steel("iron")` metal .85, rough .42 |
| boiler, cab, tender, painted wagons | glossy enamel (clear coat over paint) | `steel("lacquer", hex)` clearcoat .85 |
| chrome parts | mirror | `steel("chrome")` rough .1 |
| grass, soil, wood, cloth, plaster, stone | matte, as before | `paint()` / `lam()` |
| glass, water, wet ground | see section 3 | `stdFrom({ coat })`, `makeWater` |

Use `metalOr(toyMaterial, kind, hex)` so `#toy` still works. Metal reflects the procedural sky (blue top, pale horizon, green ground), and the sun adds a glint that slides along a rod or a boiler while the train rolls. A metal with no bright surroundings looks dull: keep `envI` >= .5 and check one still next to a matte object.

Forma props (`docs/diorama.md`): a material **named** `metal_*`, `steel_*`, `iron_*`, `brass_*` or `chrome_*` may be shiny (`tidy()` keeps metalness and lets roughness go down to .2, `check.mjs` accepts it). Every other material is still matte.

Hot-spot rule: a warm point light closer than about 1 m to green or red paint turns it bronze. Sparks use a weak, low light placed 0.9 m in front (`SparkRig`).

## 2. Physics: one law, one visible effect

Write every moving thing as a **formula in metres and seconds** (not an easing curve), then derive the effect from it. Then `node physcheck.mjs .` prints speed, acceleration and wheel rate per shot.

| law | what the viewer must see | in the kit |
|---|---|---|
| rolling without slipping | wheel angle = distance / radius, rotating the right way | `rollAngle(x, r)` on every `userData.spin` object |
| friction heats | sparks at a braking wheel, more with more deceleration, fading as the train stops (friction power ~ speed) | `brakePower(v, a)` -> `SparkRig` |
| gravity | sparks, pebbles, coins, drops fall on a parabola, bounce lower each time, never pass the floor | `ballistic(p, v, age, floorY)` |
| inertia | things speed up and slow down at believable rates; a steam train brakes at 0.5-1.5 m/s2 | `kin()`, `PHYS_LIMITS`, `physcheck` |
| a thrown thing keeps its place | sparks stay where they left the wheel while the train moves on | every spark is `x(ts)`, a function of its spawn time |
| cooling | white-yellow -> orange -> deep red -> out | `sparkColor(u)` (HDR so bloom picks it up) |
| light follows the source | warm glow on the ground and wheels only while sparks fly | `SparkRig.light` |
| smoke is carried by air | trails behind a moving chimney, rises when still (already in `world.ts` puffs) | keep wind direction the same for smoke, flags and cloth |
| shadows follow the sun | every shadow falls the same way in a shot | `ShotDef.sun` |
| reflections | metal shows sky above, ground below | `steel()` + procedural environment |

Other worlds, same recipe: a bazaar (coins falling, cloth moving with the wind, steam from a pot rising), a temple (candle flame flicker, incense smoke rising), a hall (pendulum clock: period = 2*pi*sqrt(L/g)). Write the formula first, then draw it.

## 3. Rules that keep it believable (and in budget)

1. Sparks only where there is friction and speed: braking, a flange grinding in a curve, an angle grinder. Never on a train that rolls free.
2. Deterministic: use `hash01()` for randomness, never `Math.random()`. Frame 200 must render the same twice.
3. Numbers on the page: the cast of speeds and decelerations goes in `work/PLAN.md`; a toy number (a train at 160 km/h, a stop at -2.4 m/s2) is allowed, but written down.
4. Wheels above about 10 turns per second alias at 30 fps (the spokes seem to stand still): `physcheck` warns.
5. Budget: `SparkRig` = two instanced meshes, ~34 slots per wheel, one point light. A story with 20 wheels costs well under 1 ms per frame; set `slots` lower for more wheels.
6. Tuning knobs: `SparkOpts.slots / cycle / thick / floorY`, `brakePower` thresholds, `sparkColor`. After any change render one still of the braking frame at phone size (`docs/diorama.md` tuning order) and look at the wheel area at full size.

## 4. Wiring a story (checklist)

1. `story.ts`: give every moving thing a formula `x(id, f, free = false)` (`free` = do not clamp to the shot, so sparks thrown just before the cut start where the wheel was) and export `PHYS = [{ name, x, wheelR }]`.
2. `build.ts`: after the vehicle, record each wheel's place (`wheelSpots`: x offset, side, radius) and create `new SparkRig(root, { floorY, seed })`.
3. `world.ts` `update()`: wheel angle with `rollAngle`; build one `SparkEmitter` per wheel (`x(ts)`, `v(ts)`, `power(ts) = brakePower(kin(...))`, `weight` from the wheel radius) and call `sparks.update(t, emitters)`.
4. `node build.mjs . && node selftest.mjs . && node physcheck.mjs .`, then stills of the braking frames. FAIL from `physcheck` must be fixed; WARN must be intended.
