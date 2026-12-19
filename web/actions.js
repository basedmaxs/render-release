const { sin, cos, abs, max, min, PI, exp } = Math;
const clamp01 = (x)=>max(0, min(1, x));
const sm = (x)=>{
    const t = clamp01(x);
    return t * t * (3 - 2 * t);
};
const v = (x = 0, y = 0, z = 0)=>[
        x,
        y,
        z
    ];
export const ACT_DEFAULTS = {
    sweep: {
        rate: 1.1,
        hands: [
            "low",
            "mid"
        ],
        verbs: "sweeps, mops, brushes"
    },
    climb: {
        rate: 0.9,
        hands: [
            "reachUp",
            "reachMid"
        ],
        verbs: "climbs a ladder, a rope, a wall"
    },
    drive: {
        rate: 0.6,
        hands: [
            "mid",
            "mid"
        ],
        verbs: "drives, steers, rides"
    },
    shoot: {
        rate: 1,
        hands: [
            "aimF",
            "aimB"
        ],
        verbs: "shoots, fires, aims"
    },
    run: {
        rate: 3,
        hands: [
            "hang",
            "hang"
        ],
        verbs: "runs, sprints, flees"
    },
    hammer: {
        rate: 0.9,
        hands: [
            "mid",
            "mid"
        ],
        verbs: "hammers, chops, smashes"
    },
    dig: {
        rate: 0.8,
        hands: [
            "low",
            "mid"
        ],
        verbs: "digs, shovels, plants"
    },
    push: {
        rate: 1,
        hands: [
            "thrust",
            "thrust"
        ],
        verbs: "pushes a cart, a door, a boat"
    },
    carry: {
        rate: 1,
        hands: [
            "carry",
            "carry"
        ],
        verbs: "carries a box, a sack, a child"
    },
    throw: {
        rate: 1,
        hands: [
            "windup",
            "hang"
        ],
        verbs: "throws, tosses, hurls"
    }
};
export const ACT_KINDS = Object.keys(ACT_DEFAULTS);
export const actAt = (keys, frame)=>{
    let best = null;
    for (const k of keys ?? [])if (frame >= k.from && frame < k.to && (!best || k.from >= best.from)) best = k;
    if (!best) return null;
    const r = max(1, best.ramp ?? 8), w = sm(min((frame - best.from + 1) / r, (best.to - frame) / r));
    return {
        key: best,
        w
    };
};
export const riseAt = (keys, frame)=>{
    let h = 0;
    for (const k of keys ?? [])if (k.kind === "climb" && k.rise && frame >= k.from) h += k.rise * (frame >= k.to ? 1 : sm((frame - k.from) / max(1, k.to - k.from)));
    return h;
};
const blank = (kind, w)=>({
        kind,
        w,
        hands: ACT_DEFAULTS[kind].hands,
        handShift: [
            v(),
            v()
        ],
        lean: 0,
        tilt: 0,
        crouch: 0,
        headX: 0,
        headY: 0,
        headZ: 0,
        feet: [
            0,
            0
        ],
        lift: 0,
        dx: 0,
        squash: 0,
        sit: false,
        glide: false,
        stepRate: 0,
        recoil: 0
    });
export const actFx = (key, frame, w)=>{
    const o = blank(key.kind, w), P = key.power ?? 1, rate = key.rate ?? ACT_DEFAULTS[key.kind].rate, age = frame - key.from;
    const ph = age * rate * 2 * PI / 30, u = (age * rate / 30 % 1 + 1) % 1, k = w * P;
    const shift = (i, x, y, z)=>{
        o.handShift[i] = [
            o.handShift[i][0] + x * k,
            o.handShift[i][1] + y * k,
            o.handShift[i][2] + z * k
        ];
    };
    const both = (x, y, z)=>{
        shift(0, x, y, z);
        shift(1, x, y, z);
    };
    switch(key.kind){
        case "sweep":
            {
                const s = sin(ph), a = cos(ph);
                both(s * 55, 0, a * 50);
                o.lean = (0.15 + 0.05 * a) * k;
                o.crouch = 0.05 * k;
                o.headX = 0.3 * k;
                o.tilt = s * 0.04 * k;
                o.feet = [
                    abs(sin(ph * 0.5)) * 9 * k,
                    0
                ];
                break;
            }
        case "climb":
            {
                const s = sin(ph);
                shift(0, 0, s * 85, 0);
                shift(1, 0, -s * 85, 0);
                o.lean = (0.1 + 0.03 * sin(2 * ph)) * k;
                o.headX = -0.25 * k;
                o.tilt = s * 0.05 * k;
                o.crouch = (0.02 + 0.02 * abs(s)) * k;
                o.feet = [
                    max(0, cos(ph)) * 65 * k,
                    max(0, -cos(ph)) * 65 * k
                ];
                break;
            }
        case "drive":
            {
                o.sit = true;
                o.glide = true;
                both(sin(ph * 0.9) * 14, cos(ph * 0.9) * 5, 0);
                o.headY = sin(ph * 0.55) * 0.08 * k;
                o.lean = -0.02 * k;
                o.lift = abs(sin(ph * 4.3)) * 0.006 * k;
                o.squash = sin(ph * 4.3) * 0.006 * k;
                break;
            }
        case "shoot":
            {
                both(sin(ph * 0.5) * 3, cos(ph * 0.7) * 3, 0);
                o.crouch = 0.04 * k;
                o.lean = 0.02 * k;
                let kick = 0;
                for (const t of key.shots ?? []){
                    const d = frame - t;
                    if (d >= 0 && d < 16) kick = max(kick, exp(-d / 3.5));
                }
                shift(0, 0, kick * 28, -kick * 55);
                shift(1, 0, kick * 20, -kick * 70);
                o.lean -= kick * 0.1 * k;
                o.headX -= kick * 0.07 * k;
                o.squash += kick * 0.03 * k;
                o.recoil = kick * w;
                break;
            }
        case "run":
            {
                const s = sin(ph);
                shift(0, 0, 0, -s * 45);
                shift(1, 0, 0, s * 45);
                o.lean = 0.22 * k;
                o.headX = -0.05 * k;
                o.tilt = s * 0.03 * k;
                o.feet = [
                    max(0, cos(ph)) * 25 * k,
                    max(0, -cos(ph)) * 25 * k
                ];
                o.lift = abs(s) * 0.03 * k;
                o.stepRate = PI * rate / 30;
                break;
            }
        case "hammer":
            {
                const raise = u < 0.55 ? sm(u / 0.55) : u < 0.7 ? 1 - (u - 0.55) / 0.15 : 0, hit = u >= 0.68 && u < 0.8 ? sin(PI * (u - 0.68) / 0.12) : 0;
                both(0, raise * 220, -raise * 60);
                o.lean = (0.05 - raise * 0.12 + hit * 0.25) * k;
                o.crouch = hit * 0.06 * k;
                o.squash = hit * 0.05 * k;
                o.headX = (-0.1 * raise + 0.2 * hit) * k;
                break;
            }
        case "dig":
            {
                const s = sin(ph);
                both(0, -35 * s + 45 * max(0, -s), 30 * s);
                o.lean = (0.16 + 0.18 * s) * k;
                o.crouch = (0.06 + 0.05 * s) * k;
                o.headX = 0.25 * k;
                o.tilt = cos(ph) * 0.05 * k;
                break;
            }
        case "push":
            {
                shift(0, 0, 0, sin(ph) * 8);
                shift(1, 0, 0, -sin(ph) * 8);
                o.lean = 0.3 * k;
                o.crouch = 0.04 * k;
                o.feet = [
                    abs(sin(ph)) * 16 * k,
                    abs(cos(ph)) * 16 * k
                ];
                o.headX = -0.08 * k;
                break;
            }
        case "carry":
            {
                both(0, sin(ph * 2) * 4, 0);
                o.lean = -0.1 * k;
                o.crouch = 0.02 * k;
                o.headX = 0.1 * k;
                break;
            }
        case "throw":
            {
                let d = -99;
                for (const t of key.shots ?? []){
                    const dd = frame - t;
                    if (dd >= -16 && (d === -99 || dd < d)) d = dd;
                }
                const hang = [
                    -65,
                    -300,
                    107
                ], fwd = [
                    -52,
                    -105,
                    283
                ];
                let back = 0, f = 0, r = 1;
                if (d >= -16 && d < 0) {
                    back = sm((d + 16) / 14);
                    r = 0;
                } else if (d >= 0) {
                    f = sm(d / 4);
                    r = sm((d - 6) / 16);
                }
                const hk = d < 0 ? 1 - back : r, fk = d >= 0 ? f * (1 - r) : 0;
                shift(1, hang[0] * hk + fwd[0] * fk, hang[1] * hk + fwd[1] * fk, hang[2] * hk + fwd[2] * fk);
                o.lean = (-0.12 * back + 0.25 * f * (1 - r)) * k;
                o.headX = -0.06 * back * k;
                o.squash = f * (1 - r) * 0.04 * k;
                o.tilt = -0.08 * back * k;
                break;
            }
    }
    return o;
};
