import { drawPerson } from "./person.js";
import { emotion, gesture, still, talking } from "./acting.js";
import { FACES } from "./faces.js";
import { solve, view } from "./skeleton.js";
import { WARDROBE } from "./wardrobe.js";
import { POSES } from "./poses.js";
import { actAt, actFx, riseAt } from "./actions.js";
import { easeBack, easeOut, FACE_LEAD, faceAt, GESTURE_FRAMES, HEAD_TRAIL, keyed, lerpClamp } from "./timeline.js";
export const CAST = WARDROBE;
export const facingAt = (s, frame)=>{
    let f = s.facing ?? 0;
    for (const k of [
        ...s.turns ?? []
    ].sort((a, b)=>a.at - b.at)){
        const dur = k.dur ?? 10;
        if (frame >= k.at) f = k.facing;
        else if (frame > k.at - dur) {
            f += Math.atan2(Math.sin(k.facing - f), Math.cos(k.facing - f)) * easeOut((frame - (k.at - dur)) / dur);
            break;
        } else break;
    }
    return f;
};
export const turnTo = (from, to)=>Math.atan2(to[0] - from[0], to[1] - from[1]);
export const facingCam = turnTo;
export const resolveWear = (who)=>typeof who === "string" ? WARDROBE[who] : who;
export const UNIT = 1.7 / 777;
const K = UNIT / (2.6 / 777);
const ARMS = {
    idle: [
        "hang",
        "hang"
    ],
    wave: [
        "hang",
        "wave"
    ],
    point: [
        "hang",
        "point"
    ],
    pointUp: [
        "hang",
        "up"
    ],
    shrug: [
        "shrug",
        "shrug"
    ],
    armsUp: [
        "up",
        "up"
    ],
    jump: [
        "up",
        "up"
    ],
    clap: [
        "clap",
        "clap"
    ],
    explain: [
        "explain",
        "explain"
    ],
    bow: [
        "hang",
        "hang"
    ],
    think: [
        "hang",
        "cheek"
    ],
    facepalm: [
        "hang",
        "face"
    ],
    handsOnHips: [
        "hip",
        "hip"
    ],
    present: [
        "present",
        "hang"
    ],
    cower: [
        "cover",
        "cover"
    ],
    celebrate: [
        "up",
        "wave"
    ],
    lookUp: [
        "hang",
        "hang"
    ],
    lookDown: [
        "hang",
        "hang"
    ],
    offer: [
        "hang",
        "offer"
    ],
    water: [
        "hang",
        "present"
    ],
    holdUp: [
        "hang",
        "cheek"
    ],
    sit: [
        "knee",
        "knee"
    ]
};
const nameOf = (v)=>{
    if (typeof v === "string") return v;
    const keys = [
        "lShoulder",
        "rShoulder",
        "lSwing",
        "rSwing",
        "lElbow",
        "rElbow"
    ];
    const dist = (n)=>keys.reduce((d, k)=>d + (POSES[n][k] - v[k]) ** 2, 0);
    return Object.keys(ARMS).reduce((a, b)=>dist(b) < dist(a) ? b : a);
};
const handsAt = (frame, keys, easing)=>{
    let from = "idle", to = "idle", t = 1;
    for (const k of [
        ...keys
    ].sort((a, b)=>a.at - b.at)){
        const dur = k.dur ?? GESTURE_FRAMES;
        if (frame < k.at - dur) break;
        from = to;
        to = nameOf(k.value);
        t = easing(Math.min(1, Math.max(0, (frame - k.at + dur) / dur)));
    }
    return [
        0,
        1
    ].map((i)=>({
            from: ARMS[from][i],
            to: ARMS[to][i],
            t
        }));
};
export const handWorld = (who, position, facing, pose, side, scale = 1)=>{
    const name = nameOf(pose);
    const sk = solve({
        size: resolveWear(who).size ?? "adult",
        sit: name === "sit",
        hands: [
            0,
            1
        ].map((i)=>({
                from: ARMS[name][i],
                to: ARMS[name][i],
                t: 1
            }))
    });
    const [x, y, z] = view(sk.hands[side === 1 ? 1 : 0], facing);
    return [
        position[0] + x * UNIT * scale,
        position[1] + y * UNIT * scale,
        position[2] + z * UNIT * scale
    ];
};
const bump = (d, len)=>d >= 0 && d < len ? Math.sin(Math.PI * d / len) : 0;
const POSE_KEYS = Object.keys(POSES.idle);
const poseAt = (frame, keys, trail = 0, easing = easeOut)=>{
    const resolved = keys.map((k)=>({
            ...k,
            value: typeof k.value === "string" ? POSES[k.value] : k.value
        }));
    const out = {};
    for (const p of POSE_KEYS)out[p] = keyed(frame - trail, resolved.map((k)=>({
            at: k.at,
            dur: k.dur,
            value: k.value[p]
        })), POSES.idle[p], easing);
    return out;
};
const faceNow = (keys, start, frame)=>{
    let face = start ?? "neutral", since = 0;
    for (const k of [
        ...keys
    ].sort((x, y)=>x.word - y.word))if (frame >= k.word - FACE_LEAD) {
        face = k.face;
        since = k.word - FACE_LEAD;
    }
    return {
        name: typeof face === "string" ? face : "neutral",
        age: frame - since
    };
};
export const CARDBOX = {
    W: 760,
    H: 1100,
    PAD: 50,
    SOLE: 975
};
const qn = (v)=>Math.round(v * 400) / 400;
const keyOf = (o)=>JSON.stringify(o, (_k, v)=>typeof v === "number" ? qn(v) : v);
export const castAt = (s, frame, cam)=>{
    const { poses = [], faces = [], walk, nods = [], hold = [], talk = [], energy = 1 } = s, alive = s.alive ?? true, position = s.position, facing = s.facing ?? 0, scale = s.scale ?? 1;
    const o = {
        ...resolveWear(s.who),
        ...s.wear
    };
    const ease = alive ? easeBack : easeOut;
    const pose = {
        ...poseAt(frame, poses, 0, ease)
    }, headPose = {
        ...poseAt(frame, poses, HEAD_TRAIL, ease)
    };
    const { blink } = faceAt(frame, faces, s.startFace);
    let lift = 0, squash = 0;
    const seed = position[0] * 7.3 + position[2] * 3.1;
    if (alive) {
        const T = frame / 30 * Math.PI * 2, breathe = Math.sin(T / 2.6 + seed), sway = Math.sin(T / 4.1 + seed * 1.7);
        pose.tilt += sway * 0.035;
        pose.lShoulder += breathe * 0.04;
        pose.rShoulder += breathe * 0.04;
        pose.lElbow += Math.sin(T / 3.3 + seed) * 0.06;
        pose.rElbow += Math.sin(T / 2.9 + seed + 1) * 0.06;
        headPose.headZ += Math.sin(T / 4.1 + seed * 1.7 - 0.6) * 0.05;
        headPose.headY += Math.sin(T / 5.3 + seed) * 0.08;
        headPose.headX += Math.sin(T / 3.7 + seed) * 0.03;
        for (const k of poses){
            const d = frame - k.at, dur = k.dur ?? GESTURE_FRAMES, a = bump(frame - (k.at - dur - 2), 4);
            squash += bump(d + 5, 5) * 0.05 - bump(d, 7) * 0.04;
            pose.crouch += a * 0.03;
            pose.lShoulder -= a * 0.12;
            pose.rShoulder -= a * 0.12;
            headPose.headX += a * 0.06;
        }
        for (const n of nods){
            const d = frame - (n - 3);
            headPose.headX += bump(d, 9) * 0.22;
            lift -= bump(d, 9) * 0.025;
        }
    }
    const mood = faceNow(faces, s.startFace, frame), hands = handsAt(frame, poses, ease), motion = still();
    const speaking = talk.some(([a, b])=>frame >= a && frame < b), offset = frame + Math.abs(position[0] * 17 + position[2] * 11);
    const ah = actAt(s.acts, frame), fx = ah ? actFx(ah.key, frame, ah.w) : null;
    if (fx) for (const i of [
        0,
        1
    ]){
        const cur = hands[i];
        hands[i] = {
            from: cur.t > 0.5 ? cur.to : cur.from,
            to: fx.hands[i],
            t: fx.w
        };
    }
    if (alive) {
        emotion(motion, mood.name, mood.age, offset);
        let last;
        for (const k of [
            ...poses
        ].sort((x, y)=>x.at - y.at))if (frame >= k.at - (k.dur ?? GESTURE_FRAMES)) last = k;
        if (last && !fx) gesture(motion, nameOf(last.value), Math.max(0, frame - last.at), offset, hands[1].t);
        if (speaking) talking(motion, offset);
        motion.lift *= energy;
        motion.dx *= energy;
        motion.squash *= energy;
        for (const key of [
            "lean",
            "tilt",
            "crouch",
            "headX",
            "headY",
            "headZ"
        ])motion[key] *= energy;
        motion.hands = motion.hands.map((h)=>h.map((v)=>v * energy));
        motion.feet = motion.feet.map((v)=>v * energy);
        pose.lean += motion.lean;
        pose.tilt += motion.tilt;
        pose.crouch += motion.crouch;
        headPose.headX += motion.headX;
        headPose.headY += motion.headY;
        headPose.headZ += motion.headZ;
        lift += motion.lift;
        squash += motion.squash;
    }
    if (fx) {
        const w = fx.w, mix3 = (a, b)=>[
                a[0] * (1 - w) + b[0],
                a[1] * (1 - w) + b[1],
                a[2] * (1 - w) + b[2]
            ];
        motion.hands = [
            mix3(motion.hands[0], fx.handShift[0]),
            mix3(motion.hands[1], fx.handShift[1])
        ];
        motion.feet = [
            motion.feet[0] * (1 - w) + fx.feet[0],
            motion.feet[1] * (1 - w) + fx.feet[1]
        ];
        pose.lean += fx.lean;
        pose.tilt += fx.tilt;
        pose.crouch += fx.crouch;
        headPose.headX += fx.headX;
        headPose.headY += fx.headY;
        headPose.headZ += fx.headZ;
        lift += fx.lift;
        squash += fx.squash;
        motion.dx += fx.dx;
    }
    const wrap = (a)=>Math.atan2(Math.sin(a), Math.cos(a));
    const aimAt = (px, pz)=>{
        if (!s.look) return facingAt(s, frame);
        const yc = Math.atan2(cam.x - px, cam.z - pz), m = s.turn ?? 0.9, rel = wrap(Math.atan2(s.look[0] - px, s.look[1] - pz) - yc);
        return yc + Math.max(-m, Math.min(m, rel));
    };
    let x = position[0], z = position[2], face = aimAt(position[0], position[2]), walkPhase = 0, walking = false;
    const size = o.size ?? "adult";
    if (walk) {
        const t = Math.min(1, Math.max(0, (frame - walk.start) / (walk.end - walk.start)));
        x = walk.from[0] + (walk.to[0] - walk.from[0]) * t;
        z = walk.from[1] + (walk.to[1] - walk.from[1]) * t;
        const dist = Math.hypot(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]) * t, stride = (size === "kid" ? 0.62 : 0.9) * K * scale;
        walkPhase = dist / stride * Math.PI;
        walking = frame > walk.start && frame < walk.end;
        const heading = Math.atan2(walk.to[0] - walk.from[0], walk.to[1] - walk.from[1]);
        face = frame <= walk.end ? heading : lerpClamp(frame, walk.end, walk.end + 6, heading, heading + wrap(aimAt(walk.to[0], walk.to[1]) - heading), easeOut);
    }
    if (fx?.glide) {
        walking = false;
        walkPhase = 0;
    }
    if (fx && fx.stepRate > 0 && !walk) {
        walking = true;
        walkPhase = (frame - ah.key.from) * fx.stepRate;
    }
    const sit = pose.rHip < -1 || !!(fx?.sit && fx.w > 0.4);
    const named = FACES[mood.name] ?? FACES.neutral, resting = mood.name === "neutral" || mood.name === "smile";
    const shown = {
        ...named,
        ...resting ? o.face : {}
    };
    if (speaking) shown.mouth = [
        "O",
        "grin",
        "dash",
        "laugh",
        "o"
    ][Math.floor(offset / 3) % 5];
    const act = {
        size,
        sit,
        lean: pose.lean,
        tilt: pose.tilt,
        crouch: sit ? 0 : pose.crouch,
        walking,
        step: walkPhase,
        headX: headPose.headX,
        headZ: headPose.headZ,
        headY: headPose.headY,
        breathe: alive ? Math.sin(frame / 30 * Math.PI * 0.77 + seed) : 0,
        hands,
        handShift: motion.hands,
        footLift: motion.feet
    };
    const sk = solve(act);
    const gx = x, gz = z, px = x + motion.dx * K * scale, py = position[1] + Math.max(0, lift) * K * scale + riseAt(s.acts, frame);
    const yawCam = Math.atan2(cam.x - gx, cam.z - gz), yaw = Math.atan2(Math.sin(face - yawCam), Math.cos(face - yawCam));
    const look = {
        bones: s.bones,
        face: shown,
        blink,
        yaw,
        headYaw: headPose.headY,
        headPitch: headPose.headX,
        headRoll: headPose.headZ * 0.8,
        t: offset
    };
    const key = `C|${s.id}|${keyOf(o)}|${keyOf({
        act,
        look
    })}`;
    const held = [];
    for (const h of hold){
        if (frame < (h.from ?? -1e9) || frame >= (h.to ?? 1e9)) continue;
        const k = (h.from === undefined ? 1 : lerpClamp(frame, h.from, h.from + 3, 0, 1, easeBack)) * (h.scale ?? 1) * scale;
        const hand = view(sk.hands[(h.side ?? 1) === 1 ? 1 : 0], yaw), off = h.offset ?? [
            0,
            0,
            0
        ];
        const lx = hand[0] * UNIT * scale + off[0], ly = hand[1] * UNIT * scale + off[1], lz = Math.max(0.1 * K, hand[2] * UNIT * scale) + off[2];
        const c = Math.cos(yawCam), n = Math.sin(yawCam);
        held.push({
            id: `${s.id}/${h.id}`,
            make: h.make,
            x: px + lx * c + lz * n,
            y: py + ly,
            z: gz - lx * n + lz * c,
            yaw: h.body ? face : yawCam,
            rotation: h.rotation ?? [
                0,
                0,
                0
            ],
            scale: k
        });
    }
    return {
        id: s.id,
        x: px,
        y: py,
        z: gz,
        gx,
        gz,
        scale,
        squash: [
            1 + squash * 0.5,
            1 - squash
        ],
        sit,
        walking,
        act,
        key,
        held,
        face,
        yaw,
        acting: fx ? fx.kind : null,
        recoil: fx ? fx.recoil : 0,
        draw: (g)=>drawPerson(g, o, sk, look)
    };
};
