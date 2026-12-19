

import { buildTake } from "./onetake.js";
import { mergeBeats, figure, follow, profile } from "./followcam.js";
import { DERMAGA_A, DERMAGA_B, PERAHU, WARUNG, LAUT, PASAR } from "./choreo.js";
import { LEG, octoE, jarFy } from "./gurita.js";
export const FPS = 30;
export const FLASH_AT = 100000;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
const view = (pos, look, fov)=>()=>({
            pos,
            look,
            fov
        });
const b = (word, s, extra = {})=>({
        word,
        s,
        dur: 20,
        ...extra
    });
const octoFig = (a)=>(f)=>{
        const o = octoE(f - a), p = octoE(f - a + 8).pos, q = octoE(f - a - 8).pos, dx = p[0] - q[0], dz = p[2] - q[2], moving = Math.hypot(dx, dz) > 0.02;
        const h = moving ? Math.atan2(dx, dz) : 1.2;
        return {
            pos: o.pos,
            face: h,
            heading: h,
            moving,
            speed: 0
        };
    };
const yJ = (f)=>jarFy(f - LEG.F, 0) + 0.4;
const rise = (dx, dy, dz, lx, ly, lz, fov)=>(f)=>({
            pos: [
                dx,
                yJ(f) + dy,
                dz
            ],
            look: [
                lx,
                yJ(f) + ly,
                lz
            ],
            fov
        });
export const LEGS = [
    {
        place: "dermaga",
        scene: "dermagaA",
        at: S(0),
        light: "day",
        sun: [
            110,
            30
        ],
        cover: 0.55,
        frames: LEG.B - LEG.A,
        link: {
            kind: "whip"
        },
        job: "ESTABLISH",
        beats: (a)=>mergeBeats([
                b(a, view([
                    0.5,
                    1.55,
                    8.8
                ], [
                    0.5,
                    1.15,
                    -0.6
                ], 50)),
                b(a + 50, view([
                    2.85,
                    1.55,
                    5.4
                ], [
                    2.85,
                    1.3,
                    1.55
                ], 36)),
                b(a + 100, view([
                    1.9,
                    1.55,
                    9.0
                ], [
                    1.9,
                    1.35,
                    1.2
                ], 46)),
                b(a + 148, profile(figure(DERMAGA_A[0], a), {
                    dist: 5.2,
                    h: 1.4,
                    fov: 42,
                    lookH: 0.9,
                    side: 1
                })),
                b(a + 192, view([
                    0.6,
                    2.0,
                    7.4
                ], [
                    0.2,
                    0.4,
                    0.2
                ], 52))
            ])
    },
    {
        place: "perahu",
        scene: "perahu",
        at: S(1),
        light: "day",
        sun: [
            35,
            46
        ],
        frames: LEG.C - LEG.B,
        link: {
            kind: "trigger"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                b(a, view([
                    2.3,
                    1.55,
                    2.9
                ], [
                    2.45,
                    1.15,
                    -0.3
                ], 34)),
                b(a + 68, view([
                    -2.2,
                    1.6,
                    3.2
                ], [
                    -2.35,
                    1.3,
                    0
                ], 36)),
                b(a + 123, view([
                    -0.5,
                    2.35,
                    1.15
                ], [
                    -0.5,
                    1.0,
                    0.55
                ], 30))
            ])
    },
    {
        place: "warung",
        scene: "warung",
        at: S(2),
        light: "day",
        sun: [
            25,
            42
        ],
        frames: LEG.D - LEG.C,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                b(a, view([
                    0,
                    1.65,
                    4.8
                ], [
                    0,
                    1.25,
                    0.4
                ], 44)),
                b(a + 50, view([
                    1.6,
                    1.5,
                    3.0
                ], [
                    0.9,
                    1.25,
                    0.5
                ], 32))
            ])
    },
    {
        place: "laut",
        scene: "laut",
        at: S(3),
        light: "day",
        sun: [
            40,
            56
        ],
        cover: 0.6,
        frames: LEG.A2 - LEG.D,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                b(a, view([
                    -1.4,
                    2.2,
                    6.4
                ], [
                    -1.0,
                    0.6,
                    0.3
                ], 52)),
                b(a + 60, view([
                    2.8,
                    2.0,
                    2.2
                ], [
                    -4.0,
                    0.4,
                    -0.4
                ], 50))
            ])
    },
    {
        place: "dermaga",
        scene: "dermagaB",
        at: S(0),
        light: "golden",
        sun: [
            95,
            9
        ],
        cover: 0.45,
        frames: LEG.E - LEG.A2,
        link: {
            kind: "trigger",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                b(a, view([
                    -2.0,
                    1.5,
                    4.4
                ], [
                    -2.1,
                    1.4,
                    1.5
                ], 34)),
                b(a + 50, view([
                    -2.85,
                    1.55,
                    3.3
                ], [
                    -3.0,
                    1.45,
                    1.5
                ], 30)),
                b(a + 91, profile(figure(DERMAGA_B[0], a), {
                    dist: 4.8,
                    h: 1.7,
                    fov: 44,
                    lookH: 0.7,
                    lead: 0.3,
                    side: 1
                })),
                b(a + 218, view([
                    -2.3,
                    1.45,
                    3.6
                ], [
                    0.9,
                    0.55,
                    -0.2
                ], 56)),
                b(a + 262, view([
                    0.2,
                    1.7,
                    5.4
                ], [
                    0.0,
                    0.5,
                    -0.3
                ], 46)),
                b(a + 305, view([
                    -0.95,
                    1.8,
                    8.5
                ], [
                    -0.95,
                    1.1,
                    1.0
                ], 60))
            ])
    },
    {
        place: "dasar",
        scene: "dasar",
        at: S(4),
        light: "day",
        sun: [
            200,
            70
        ],
        cover: 0.5,
        frames: LEG.F - LEG.E,
        link: {
            kind: "whip"
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                b(a, view([
                    -1.4,
                    1.5,
                    3.4
                ], [
                    -1.0,
                    0.5,
                    -2.6
                ], 55)),
                b(a + 52, follow(octoFig(a), {
                    rel: 70,
                    dist: 3.4,
                    h: 0.9,
                    fov: 46,
                    lookH: 0.25,
                    by: "heading",
                    lead: 0.3
                })),
                b(a + 92, view([
                    0.5,
                    0.8,
                    -0.9
                ], [
                    0.38,
                    0.45,
                    -4.4
                ], 40)),
                b(a + 147, view([
                    -2.0,
                    1.0,
                    -0.6
                ], [
                    2.6,
                    1.9,
                    -8.6
                ], 52)),
                b(a + 213, view([
                    0.3,
                    0.9,
                    0.6
                ], [
                    2.6,
                    0.3,
                    -2.4
                ], 50)),
                b(a + 276, view([
                    1.0,
                    0.55,
                    -1.2
                ], [
                    2.8,
                    0.3,
                    -2.5
                ], 34)),
                b(a + 323, view([
                    4.9,
                    2.3,
                    1.0
                ], [
                    3.4,
                    0.8,
                    -2.5
                ], 46)),
                b(a + 362, view([
                    5.1,
                    1.3,
                    0.2
                ], [
                    3.4,
                    0.9,
                    -2.5
                ], 40))
            ])
    },
    {
        place: "karang",
        scene: "karang",
        at: S(5),
        light: "day",
        sun: [
            200,
            70
        ],
        cover: 0.5,
        frames: LEG.G - LEG.F,
        link: {
            kind: "trigger"
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                b(a, rise(0.3, 0.2, 3.4, 0, 0.05, 0, 40)),
                b(a + 51, rise(0.2, 0.25, 1.55, 0, 0.25, 0, 30)),
                b(a + 92, rise(-0.35, 0.3, 1.05, 0, 0.2, -0.1, 28)),
                b(a + 140, rise(0.5, 0.7, 1.7, 0, 0.3, 0, 34)),
                b(a + 196, rise(3.0, 0.3, 4.6, 0, -0.6, -2.0, 52)),
                b(a + 252, rise(-3.0, 0.6, 5.0, 0, -0.3, -2.0, 50)),
                b(a + 288, rise(1.4, -0.5, 4.8, 0, 3.5, 0, 54))
            ])
    },
    {
        place: "pasar",
        scene: "pasar",
        at: S(6),
        light: "day",
        sun: [
            30,
            46
        ],
        cover: 0.6,
        frames: LEG.END - LEG.G,
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                b(a, view([
                    -1.0,
                    2.1,
                    7.6
                ], [
                    -1.0,
                    1.0,
                    -0.4
                ], 56)),
                b(a + 55, profile(figure(PASAR[0], a), {
                    dist: 5.0,
                    h: 1.4,
                    fov: 44,
                    lookH: 1.0,
                    side: -1
                })),
                b(a + 95, view([
                    0.5,
                    1.6,
                    6.0
                ], [
                    0.5,
                    1.2,
                    0.3
                ], 44))
            ])
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1780;
if (TAKE.TOTAL !== TOTAL) throw new Error(`legs sum to ${TAKE.TOTAL}, TOTAL is ${TOTAL}`);
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
