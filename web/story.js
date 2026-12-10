
import { runKeys, establish, action, insert, reaction, mechanism, payoff, dolly, pushK } from "./camera.js";
export const FPS = 30;
export const TOTAL = 1569;
export const FLASH_AT = 523;
const DAY = [
    50,
    32
], GOLD = [
    35,
    12
], SAD = [
    -35,
    14
];
const S = (id, a, b, light, sun, dof)=>({
        id,
        a,
        b,
        light,
        sun,
        dof
    });
export const SHOTS = [
    S(1, 0, 81, "day", DAY),
    S(2, 81, 126, "day", DAY),
    S(3, 126, 168, "day", DAY),
    S(4, 168, 243, "day", DAY),
    S(5, 243, 280, "day", DAY),
    S(6, 280, 370, "day", DAY),
    S(7, 370, 433, "day", DAY),
    S(8, 433, 523, "day", DAY),
    S(9, 523, 559, "day", DAY),
    S(10, 559, 679, "golden", SAD),
    S(11, 679, 743, "golden", SAD),
    S(12, 743, 804, "golden", SAD),
    S(13, 804, 914, "day", DAY),
    S(14, 914, 1000, "day", DAY),
    S(15, 1000, 1038, "day", DAY),
    S(16, 1038, 1113, "day", DAY),
    S(17, 1113, 1194, "day", DAY),
    S(18, 1194, 1257, "day", DAY),
    S(19, 1257, 1296, "day", DAY),
    S(20, 1296, 1378, "day", DAY),
    S(21, 1378, 1435, "golden", GOLD),
    S(22, 1435, 1476, "golden", GOLD),
    S(23, 1476, TOTAL, "golden", GOLD)
];
export const XFADE = {
    2: 6,
    3: 6,
    10: 8,
    13: 8,
    16: 8,
    18: 8,
    21: 6
};
export const shotAt = (f)=>SHOTS.find((s)=>f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f)=>{
    for (const s of SHOTS){
        const x = XFADE[s.id];
        if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [
            {
                id: s.id - 1,
                alpha: 1
            },
            {
                id: s.id,
                alpha: (f - (s.a - x / 2) + 1) / (x + 1)
            }
        ];
    }
    return [
        {
            id: shotAt(f).id,
            alpha: 1
        }
    ];
};
export const clamp01 = (x)=>Math.max(0, Math.min(1, x));
const over = (o)=>{
    const dx = o.near[0] - o.far[0], dz = o.near[1] - o.far[1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, lat = o.lat ?? 0.3;
    const pos = [
        o.near[0] + ux * o.d - uz * lat * o.d,
        o.h,
        o.near[1] + uz * o.d + ux * lat * o.d
    ];
    const look = [
        o.near[0] + (o.far[0] - o.near[0]) * 0.45,
        o.ly ?? 1.0,
        o.near[1] + (o.far[1] - o.near[1]) * 0.45
    ];
    return (f)=>dolly(pos, look, pushK(f, o.f0, o.push ?? 0.002), {
            fov: o.fov,
            roll: 0
        });
};
const job = (s)=>{
    const a = s.a, b = s.b;
    switch(s.id){
        case 1:
            return over({
                near: [
                    -10.6,
                    -1.8
                ],
                far: [
                    -12.4,
                    -5.2
                ],
                d: 4.6,
                h: 1.35,
                fov: 42,
                lat: 0.35,
                ly: 1.0,
                f0: a
            });
        case 2:
            return insert({
                object: [
                    -18.2,
                    0.95,
                    -2.2
                ],
                dist: 2.8,
                az: 62,
                h: 1.2,
                fov: 40,
                f0: a
            });
        case 3:
            return insert({
                object: [
                    -13.0,
                    0.75,
                    -3.8
                ],
                dist: 3.0,
                az: 38,
                h: 1.1,
                fov: 40,
                f0: a
            });
        case 4:
            return establish({
                subject: [
                    -13.4,
                    0.8,
                    -6.5
                ],
                az: 38,
                dist: 9,
                h: 2.2,
                fov: 46,
                f0: a
            });
        case 5:
            return insert({
                object: [
                    -12.6,
                    1.0,
                    -8.6
                ],
                dist: 3.4,
                az: 50,
                h: 1.3,
                fov: 40,
                f0: a
            });
        case 6:
            return over({
                near: [
                    -10.4,
                    -6.0
                ],
                far: [
                    -12.4,
                    -9.4
                ],
                d: 4.2,
                h: 1.35,
                fov: 40,
                lat: 0.35,
                ly: 0.95,
                f0: a
            });
        case 7:
            return establish({
                subject: [
                    -13.2,
                    0.7,
                    -8.0
                ],
                az: 28,
                dist: 11,
                h: 2.6,
                fov: 46,
                f0: a
            });
        case 8:
            return reaction({
                face: [
                    -10.4,
                    1.1,
                    -5.0
                ],
                az: 22,
                dist: 2.4,
                fov: 36,
                f0: a
            });
        case 9:
            return over({
                near: [
                    -10.4,
                    -5.0
                ],
                far: [
                    -12.4,
                    -8.6
                ],
                d: 5.2,
                h: 1.6,
                fov: 44,
                lat: 0.4,
                ly: 0.9,
                f0: a
            });
        case 10:
            return establish({
                subject: [
                    -46,
                    0.6,
                    -12
                ],
                az: 20,
                dist: 22,
                h: 8,
                fov: 52,
                f0: a,
                push: 0.0015
            });
        case 11:
            return over({
                near: [
                    -47,
                    -6
                ],
                far: [
                    -42,
                    -12
                ],
                d: 6.5,
                h: 1.5,
                fov: 44,
                lat: 0.3,
                ly: 0.9,
                f0: a
            });
        case 12:
            return insert({
                object: [
                    -46.6,
                    0.5,
                    -10
                ],
                dist: 3.2,
                az: 30,
                h: 1.3,
                fov: 40,
                f0: a
            });
        case 13:
            return insert({
                object: [
                    4.8,
                    0.8,
                    3.6
                ],
                dist: 3.3,
                az: 60,
                h: 1.4,
                fov: 40,
                f0: a
            });
        case 14:
            return over({
                near: [
                    -12.3,
                    3.0
                ],
                far: [
                    -13.6,
                    3.0
                ],
                d: 3.6,
                h: 1.2,
                fov: 40,
                lat: 0.5,
                ly: 0.8,
                f0: a
            });
        case 15:
            return reaction({
                face: [
                    -12.3,
                    1.1,
                    3.0
                ],
                az: 15,
                dist: 1.7,
                fov: 34,
                f0: a
            });
        case 16:
            return mechanism({
                center: [
                    120,
                    0,
                    0
                ],
                radius: 9.5,
                h: 1.9,
                f0: a,
                f1: b,
                a0: -10,
                sweep: 16,
                lookH: 1.9,
                fov: 40
            });
        case 17:
            return mechanism({
                center: [
                    120,
                    0,
                    0
                ],
                radius: 9.0,
                h: 1.2,
                f0: a,
                f1: b,
                a0: 6,
                sweep: -14,
                lookH: 1.0,
                fov: 40
            });
        case 18:
            return mechanism({
                center: [
                    120,
                    0,
                    -30
                ],
                radius: 7.0,
                h: 2.4,
                f0: a,
                f1: b,
                a0: -20,
                sweep: 30,
                lookH: 2.3,
                fov: 42
            });
        case 19:
            return mechanism({
                center: [
                    120,
                    0,
                    -30
                ],
                radius: 7.0,
                h: 2.5,
                f0: a,
                f1: b,
                a0: 12,
                sweep: -26,
                lookH: 2.3,
                fov: 42
            });
        case 20:
            return mechanism({
                center: [
                    120.4,
                    0,
                    -30
                ],
                radius: 5.0,
                h: 1.8,
                f0: a,
                f1: b,
                a0: -8,
                sweep: 18,
                lookH: 1.8,
                fov: 40
            });
        case 21:
            return establish({
                subject: [
                    -12.5,
                    0.9,
                    -6.0
                ],
                az: 35,
                dist: 9,
                h: 2.0,
                fov: 44,
                f0: a
            });
        case 22:
            return insert({
                object: [
                    -14.2,
                    0.8,
                    -12.2
                ],
                dist: 5.0,
                az: 70,
                h: 1.7,
                fov: 44,
                f0: a
            });
        default:
            return payoff({
                subject: [
                    -9.5,
                    0.6,
                    -9.0
                ],
                az: 20,
                dist: 12,
                h: 3.2,
                f0: a,
                f1: b,
                pull: 1.7,
                roll: 0.07,
                fov: 50
            });
    }
};
export const camAt = (id, f)=>{
    const s = SHOTS[id - 1];
    return runKeys([
        {
            f: s.a,
            s: job(s)
        }
    ], f);
};
