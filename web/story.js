
import { runKeys, move, pan, orbit, establish, action, insert, reaction, closeup, mechanism, payoff, dolly, pushK, withKicks } from "./camera.js";
import { HERO, POST1, NEIGH_FRONT, DX, DY, BENCH_YARD, BENCH_VER } from "./layout.js";
export const FPS = 30;
export const TOTAL = 1635;
export const FLASH_AT = 100000;
export const SHOTS = [
    {
        id: 1,
        a: 0,
        b: 112,
        light: "day",
        sun: [
            10,
            18
        ],
        place: "kolong"
    },
    {
        id: 2,
        a: 112,
        b: 164,
        light: "day",
        sun: [
            18,
            20
        ],
        place: "kolong"
    },
    {
        id: 3,
        a: 164,
        b: 298,
        light: "day",
        sun: [
            10,
            18
        ],
        place: "kolong"
    },
    {
        id: 4,
        a: 298,
        b: 348,
        light: "day",
        sun: [
            35,
            36
        ],
        place: "yard"
    },
    {
        id: 5,
        a: 348,
        b: 436,
        light: "day",
        sun: [
            45,
            34
        ],
        place: "yard"
    },
    {
        id: 6,
        a: 436,
        b: 528,
        light: "day",
        sun: [
            40,
            36
        ],
        place: "yard"
    },
    {
        id: 7,
        a: 528,
        b: 652,
        light: "night",
        sun: [
            25,
            42
        ],
        place: "night"
    },
    {
        id: 8,
        a: 652,
        b: 764,
        light: "night",
        sun: [
            80,
            40
        ],
        place: "night"
    },
    {
        id: 9,
        a: 764,
        b: 846,
        light: "night",
        sun: [
            20,
            42
        ],
        place: "night"
    },
    {
        id: 10,
        a: 846,
        b: 988,
        light: "night",
        sun: [
            30,
            40
        ],
        place: "night"
    },
    {
        id: 11,
        a: 988,
        b: 1085,
        light: "golden",
        sun: [
            25,
            15
        ],
        place: "morning"
    },
    {
        id: 12,
        a: 1085,
        b: 1190,
        light: "day",
        sun: [
            18,
            40
        ],
        place: "demo"
    },
    {
        id: 13,
        a: 1190,
        b: 1296,
        light: "day",
        sun: [
            18,
            40
        ],
        place: "demo"
    },
    {
        id: 14,
        a: 1296,
        b: 1400,
        light: "day",
        sun: [
            18,
            40
        ],
        place: "demo"
    },
    {
        id: 15,
        a: 1400,
        b: 1500,
        light: "golden",
        sun: [
            30,
            14
        ],
        place: "morning"
    },
    {
        id: 16,
        a: 1500,
        b: 1635,
        light: "golden",
        sun: [
            20,
            13
        ],
        place: "morning"
    }
];
export const XFADE = {
    7: 10,
    11: 8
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
export const QUAKE = {
    a: 584,
    b: 992
};
export const quake = (f)=>f < QUAKE.a || f > QUAKE.b ? 0 : f < 620 ? (f - QUAKE.a) / 36 : f < 790 ? 1 : Math.max(0.12, 1 - (f - 790) / 220);
export const KICKS = [];
for(let f = QUAKE.a; f < QUAKE.b; f += 5)KICKS.push([
    f,
    3.6 * quake(f)
]);
const HEROC = [
    HERO[0],
    0.2,
    HERO[1]
], DEMO = [
    DX,
    DY + 0.3,
    0
];
const CAMS = {
    1: [
        {
            f: 0,
            s: establish({
                subject: [
                    1.4,
                    1.05,
                    1.0
                ],
                az: 18,
                dist: 6.2,
                h: 1.25,
                fov: 46,
                f0: 0,
                push: 0.003
            })
        }
    ],
    2: [
        {
            f: 112,
            s: reaction({
                face: [
                    1.0,
                    1.5,
                    1.0
                ],
                az: 28,
                dist: 3.1,
                fov: 34,
                f0: 112,
                push: 0.0035
            })
        }
    ],
    3: [
        {
            f: 164,
            s: action({
                actor: [
                    1.9,
                    1.2,
                    1.1
                ],
                target: [
                    1.0,
                    1.2,
                    0.0
                ],
                side: 1,
                dist: 4.2,
                h: 1.2,
                fov: 42,
                f0: 164
            })
        },
        {
            f: 192,
            dur: 24,
            s: pan({
                pos: [
                    2.6,
                    1.0,
                    3.0
                ],
                look: [
                    1.0,
                    0.7,
                    0.0
                ],
                look1: [
                    1.0,
                    1.9,
                    0.0
                ],
                f0: 192,
                f1: 216,
                fov: 46
            })
        },
        {
            f: 250,
            dur: 22,
            s: insert({
                object: [
                    1.0,
                    0.3,
                    0.0
                ],
                az: 32,
                dist: 1.7,
                h: 0.45,
                fov: 38,
                f0: 250,
                push: 0.003
            })
        }
    ],
    4: [
        {
            f: 298,
            s: establish({
                subject: [
                    0,
                    2.6,
                    1.5
                ],
                az: 12,
                dist: 13.5,
                h: 1.9,
                fov: 52,
                f0: 298,
                push: 0.003
            })
        }
    ],
    5: [
        {
            f: 348,
            s: insert({
                object: [
                    HERO[0],
                    0.3,
                    HERO[1]
                ],
                az: 30,
                dist: 2.9,
                h: 0.4,
                fov: 40,
                f0: 348,
                push: 0.003
            })
        }
    ],
    6: [
        {
            f: 436,
            s: action({
                actor: [
                    0.3,
                    1.3,
                    6.5
                ],
                target: [
                    BENCH_YARD[0],
                    1.0,
                    BENCH_YARD[1]
                ],
                side: 1,
                dist: 8.5,
                h: 1.5,
                fov: 42,
                f0: 436
            })
        }
    ],
    7: [
        {
            f: 528,
            s: establish({
                subject: [
                    -4,
                    2.8,
                    0.5
                ],
                az: -22,
                dist: 23,
                h: 5.5,
                fov: 52,
                f0: 528,
                push: 0.002
            })
        }
    ],
    8: [
        {
            f: 652,
            s: move({
                from: [
                    -3.6,
                    2.6,
                    2.4
                ],
                to: [
                    -4.6,
                    2.9,
                    1.8
                ],
                look: [
                    NEIGH_FRONT,
                    3.2,
                    0.5
                ],
                look1: [
                    NEIGH_FRONT,
                    3.3,
                    0.4
                ],
                f0: 652,
                f1: 764,
                fov: 56,
                ease: "smooth"
            })
        }
    ],
    9: [
        {
            f: 764,
            s: move({
                from: [
                    -5.5,
                    2.4,
                    14.5
                ],
                to: [
                    -4.2,
                    2.6,
                    12.5
                ],
                look: [
                    0,
                    3.4,
                    0.5
                ],
                look1: [
                    0,
                    3.2,
                    0.5
                ],
                f0: 764,
                f1: 846,
                fov: 50,
                ease: "smooth"
            })
        }
    ],
    10: [
        {
            f: 846,
            s: insert({
                object: HEROC,
                az: 40,
                dist: 1.7,
                h: 0.5,
                fov: 38,
                f0: 846,
                push: 0.002
            })
        },
        {
            f: 925,
            dur: 26,
            s: move({
                from: [
                    4.8,
                    1.0,
                    7.0
                ],
                to: [
                    3.6,
                    1.0,
                    6.2
                ],
                look: [
                    0,
                    1.1,
                    0.2
                ],
                look1: [
                    0,
                    1.1,
                    0.2
                ],
                f0: 925,
                f1: 988,
                fov: 54,
                ease: "smooth"
            })
        }
    ],
    11: [
        {
            f: 988,
            s: closeup({
                face: [
                    3.5,
                    1.4,
                    3.5
                ],
                az: 25,
                dist: 2.6,
                fov: 32,
                f0: 988,
                push: 0.003
            })
        },
        {
            f: 1038,
            dur: 22,
            s: insert({
                object: HEROC,
                az: 22,
                dist: 1.9,
                h: 0.55,
                fov: 36,
                f0: 1038,
                push: 0.003
            })
        }
    ],
    12: [
        {
            f: 1085,
            s: mechanism({
                center: DEMO,
                radius: 5.2,
                h: DY + 1.1,
                f0: 1085,
                f1: 1190,
                a0: -18,
                sweep: 30,
                lookH: 0.5,
                fov: 42
            })
        }
    ],
    13: [
        {
            f: 1190,
            s: orbit({
                center: [
                    DX,
                    DY + 0.15,
                    0
                ],
                radius: 3.0,
                r1: 2.5,
                h: DY + 0.7,
                a0: 14,
                a1: 30,
                f0: 1190,
                f1: 1296,
                lookH: 0.3,
                fov: 38,
                ease: "inout"
            })
        }
    ],
    14: [
        {
            f: 1296,
            s: orbit({
                center: [
                    DX - 0.4,
                    DY - 0.2,
                    0.2
                ],
                radius: 3.1,
                r1: 2.6,
                h: DY + 0.35,
                a0: 22,
                a1: 8,
                f0: 1296,
                f1: 1400,
                lookH: 0.15,
                fov: 40,
                ease: "inout"
            })
        }
    ],
    15: [
        {
            f: 1400,
            s: action({
                actor: [
                    3.7,
                    1.3,
                    4.9
                ],
                target: [
                    4.7,
                    0.9,
                    3.7
                ],
                side: -1,
                dist: 5.4,
                h: 1.1,
                fov: 42,
                f0: 1400
            })
        }
    ],
    16: [
        {
            f: 1500,
            s: payoff({
                subject: [
                    BENCH_VER[0],
                    2.9,
                    BENCH_VER[1]
                ],
                az: 14,
                dist: 3.4,
                h: 3.1,
                f0: 1500,
                f1: 1635,
                pull: 4.0,
                roll: 0.05,
                fov: 46
            })
        }
    ]
};
export const camAt = (id, f)=>withKicks(runKeys(CAMS[id], f), f, KICKS);
export const MODES = [
    {
        mode: "MICRO_FLOW",
        kind: "crack",
        a: 708,
        b: 762,
        from: [
            NEIGH_FRONT + 0.02,
            2.2,
            1.6
        ],
        normal: [
            1,
            0,
            0
        ],
        len: 4.4,
        branches: 7,
        seed: 4,
        color: "#1b120e"
    },
    {
        mode: "MICRO_FLOW",
        kind: "dust",
        a: 660,
        b: 764,
        from: [
            -8.6,
            3.0,
            0.4
        ],
        box: [
            3.4,
            3.4,
            7
        ]
    },
    {
        mode: "MICRO_FLOW",
        kind: "dust",
        a: 846,
        b: 988,
        from: [
            1.6,
            1.3,
            1.6
        ],
        box: [
            6,
            1.6,
            5
        ]
    },
    {
        mode: "CUTAWAY",
        a: 1085,
        b: 1190,
        targets: [
            "umpakStone"
        ],
        axis: "z",
        at: 0,
        remove: 1,
        capColor: "#c9c6bb",
        sweep: {
            from: 1.5,
            to: 0
        }
    },
    {
        mode: "CUTAWAY",
        a: 1190,
        b: 1296,
        targets: [
            "umpakStone"
        ],
        axis: "z",
        at: 0,
        remove: 1,
        capColor: "#c9c6bb"
    },
    {
        mode: "HIGHLIGHT",
        a: 1196,
        b: 1286,
        target: "umpakStone",
        color: "#37f2ff",
        bgSat: 0.45,
        bgDim: 0.8,
        glow: 14,
        line: 3,
        arrows: [
            {
                from: [
                    DX - 2.2,
                    DY - 0.55,
                    1.3
                ],
                to: [
                    DX - 1.1,
                    DY - 0.55,
                    1.3
                ],
                color: "#ffb020",
                pulse: true
            },
            {
                from: [
                    DX + 2.2,
                    DY - 0.55,
                    1.3
                ],
                to: [
                    DX + 1.1,
                    DY - 0.55,
                    1.3
                ],
                color: "#ffb020",
                pulse: true
            }
        ]
    },
    {
        mode: "CUTAWAY",
        a: 1296,
        b: 1400,
        targets: [
            "umpakStone"
        ],
        axis: "z",
        at: 0,
        remove: 1,
        capColor: "#c9c6bb"
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 1318,
        b: 1398,
        from: [
            DX - 0.55,
            DY - 1.25,
            0.1
        ],
        to: [
            DX - 0.4,
            DY - 0.05,
            0.1
        ],
        lines: 6,
        arc: 0.06
    }
];
void dolly;
void pushK;
void POST1;
