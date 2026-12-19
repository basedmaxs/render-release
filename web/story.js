
import { buildTake } from "./onetake.js";
import { actBeats, mergeBeats, figure, follow, front, pickSide } from "./followcam.js";
import { SLOPE, PUMP, ROWS, SUNRISE, DEAD } from "./choreo.js";
import { A, FR, S, WP, HEADS, LEVER, SECTION_X, THERMO } from "./layout.js";
export const FPS = 30;
export const FLASH_AT = 100000;
const view = (pos, look, fov)=>()=>({
            pos,
            look,
            fov
        });
const byId = (cs, id)=>cs.find((c)=>c.id === id);
const prof = (spec, a, word, o, toward)=>{
    const fig = figure(spec, a), sg = pickSide(fig, o, word, toward);
    return follow(fig, {
        ...o,
        rel: (o.rel ?? 85) * sg,
        by: "face"
    });
};
const [a1, a2, a3, a4, a5, a6] = A;
export const LEGS = [
    {
        place: "slope",
        scene: "slope",
        at: S(0),
        light: "night",
        sun: [
            200,
            30
        ],
        fog: 1.6,
        frames: FR[0],
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -0.9,
                        1.7,
                        -7.4
                    ], [
                        -1.8,
                        1.0,
                        -18.0
                    ], 52)
                }
            ], actBeats(a, SLOPE, {
                after: 30,
                dur: 50,
                toward: [
                    6,
                    0,
                    -12
                ]
            }), [
                {
                    word: a + 150,
                    s: view([
                        1.4,
                        1.7,
                        0.6
                    ], [
                        -1.2,
                        1.7,
                        -5.2
                    ], 42),
                    dur: 36
                }
            ])
    },
    {
        place: "pump",
        scene: "pump",
        at: S(1),
        light: "night",
        sun: [
            200,
            30
        ],
        fog: 1.5,
        frames: FR[1],
        link: {
            kind: "trigger"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        6.8,
                        1.7,
                        -3.9
                    ], [
                        3.0,
                        0.6,
                        -7.8
                    ], 52)
                }
            ], [
                {
                    word: a + 22,
                    s: prof(byId(PUMP, "pak"), a, a + 22, {
                        dist: 4.2,
                        h: 1.4,
                        fov: 44,
                        lookH: 1.0,
                        lead: 0.6
                    }, [
                        6,
                        0,
                        -3
                    ]),
                    dur: 30
                }
            ], actBeats(a, PUMP, {
                only: [
                    "pak"
                ],
                after: 90,
                dur: 36,
                toward: [
                    6,
                    0,
                    -3
                ]
            }), actBeats(a, PUMP, {
                only: [
                    "tegar"
                ],
                after: 160,
                dur: 20,
                toward: [
                    6,
                    0,
                    -3
                ]
            }))
    },
    {
        place: "rows",
        scene: "rows",
        at: S(2),
        light: "night",
        sun: [
            200,
            30
        ],
        fog: 1.4,
        frames: FR[2],
        link: {
            kind: "sky",
            frames: 22,
            pitch: 72
        },
        job: "REACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -5.5,
                        1.3,
                        2.8
                    ], [
                        3.5,
                        0.5,
                        -3.0
                    ], 50)
                }
            ], [
                {
                    word: a + 55,
                    s: view([
                        0.8,
                        0.55,
                        0.4
                    ], [
                        2.6,
                        0.4,
                        -3.0
                    ], 34),
                    dur: 40
                }
            ], [
                {
                    word: a + 104,
                    s: front(figure(byId(ROWS, "tegar"), a), {
                        dist: 2.4,
                        h: 1.3,
                        fov: 36,
                        lookH: 1.15
                    }),
                    dur: 30
                }
            ], [
                {
                    word: a + 205,
                    s: front(figure(byId(ROWS, "pak"), a), {
                        dist: 3.0,
                        h: 1.45,
                        fov: 38,
                        lookH: 1.35
                    }),
                    dur: 34
                }
            ], [
                {
                    word: a + 250,
                    s: view([
                        -4.0,
                        2.0,
                        5.5
                    ], [
                        1.0,
                        0.8,
                        -2.5
                    ], 52),
                    dur: 30
                }
            ])
    },
    {
        place: "sunrise",
        scene: "sunrise",
        at: S(3),
        light: "golden",
        sun: [
            100,
            9
        ],
        cover: 0.55,
        fog: 1.2,
        frames: FR[3],
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -5.5,
                        1.0,
                        4.5
                    ], [
                        3.0,
                        0.5,
                        -3.0
                    ], 50)
                }
            ], [
                {
                    word: a + 70,
                    s: front(figure(byId(SUNRISE, "tegar"), a), {
                        dist: 2.6,
                        h: 1.35,
                        fov: 38,
                        lookH: 1.3
                    }),
                    dur: 34
                }
            ], [
                {
                    word: a + 120,
                    s: view([
                        -3.0,
                        1.1,
                        4.0
                    ], [
                        2.0,
                        0.5,
                        -2.5
                    ], 46),
                    dur: 34
                }
            ])
    },
    {
        place: "dead",
        scene: "dead",
        at: S(4),
        light: "day",
        sun: [
            150,
            24
        ],
        cover: 0.38,
        fog: 1.6,
        frames: FR[4],
        link: {
            kind: "trigger",
            dir: -1
        },
        job: "REACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -4.5,
                        1.4,
                        4.2
                    ], [
                        2.5,
                        0.5,
                        -3.0
                    ], 52)
                }
            ], [
                {
                    word: a + 40,
                    s: front(figure(byId(DEAD, "tetangga"), a), {
                        dist: 2.6,
                        h: 1.4,
                        fov: 38,
                        lookH: 1.3
                    }),
                    dur: 30
                }
            ], [
                {
                    word: a + 100,
                    s: view([
                        1.0,
                        0.7,
                        2.2
                    ], [
                        3.0,
                        0.3,
                        -3.0
                    ], 36),
                    dur: 30
                }
            ])
    },
    {
        place: "leaf",
        scene: "leaf",
        at: S(5),
        light: "day",
        sun: [
            140,
            46
        ],
        cover: 0.6,
        fog: 0.8,
        frames: FR[5],
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -6.0,
                        1.6,
                        5.5
                    ], [
                        0,
                        0.6,
                        0
                    ], 54)
                }
            ], [
                {
                    word: a + 18,
                    s: view([
                        -4.4,
                        1.3,
                        3.6
                    ], [
                        -0.4,
                        0.6,
                        0.4
                    ], 42),
                    dur: 36
                }
            ], [
                {
                    word: a + 66,
                    s: view([
                        -2.2,
                        1.35,
                        2.6
                    ], [
                        0.6,
                        0.7,
                        0
                    ], 36),
                    dur: 40
                }
            ], [
                {
                    word: a + 111,
                    s: view([
                        3.2,
                        1.7,
                        3.8
                    ], [
                        0.2,
                        0.8,
                        0
                    ], 38),
                    dur: 36
                }
            ], [
                {
                    word: a + 175,
                    s: view([
                        1.6,
                        2.2,
                        2.6
                    ], [
                        0.0,
                        0.8,
                        0.0
                    ], 40),
                    dur: 40
                }
            ], [
                {
                    word: a + 233,
                    s: view([
                        -1.0,
                        2.0,
                        8.4
                    ], [
                        THERMO[0] + 0.2,
                        1.9,
                        THERMO[2]
                    ], 42),
                    dur: 36
                }
            ], [
                {
                    word: a + 305,
                    s: view([
                        -1.2,
                        1.9,
                        5.4
                    ], [
                        THERMO[0] + 0.2,
                        1.9,
                        THERMO[2]
                    ], 42),
                    dur: 40
                }
            ], [
                {
                    word: a + 387,
                    s: view([
                        5.2,
                        2.4,
                        6.4
                    ], [
                        0,
                        0.6,
                        0
                    ], 46),
                    dur: 40
                }
            ], [
                {
                    word: a + 483,
                    s: view([
                        SECTION_X,
                        2.6,
                        9.6
                    ], [
                        SECTION_X,
                        2.55,
                        0
                    ], 42),
                    dur: 50
                }
            ], [
                {
                    word: a + 555,
                    s: view([
                        SECTION_X + 0.5,
                        2.5,
                        8.0
                    ], [
                        SECTION_X,
                        2.55,
                        0
                    ], 40),
                    dur: 50
                }
            ])
    }
];
export const TAKE = buildTake(LEGS);
const H = (p, u, v)=>WP(p, u, 1.0, v);
const spray = (p, a, b, heads)=>heads.map((i)=>{
        const [u, v] = HEADS[i], from = H(p, u, v), to = WP(p, u + (i % 2 ? 2.1 : -2.1), 0.15, v + (i % 3 === 0 ? -1.6 : 1.6));
        return {
            mode: "MICRO_FLOW",
            kind: "water",
            a,
            b,
            from,
            to,
            lines: 6,
            arc: 0.55,
            color: "#cfeaff",
            opacity: 0.85,
            size: 0.03,
            speed: 1.2,
            seed: i + 3
        };
    });
const L = WP("leaf", 0, 0, 0);
const MY_MODES = [
    {
        mode: "PERCEPTION_FX",
        kind: "cold",
        a: a1 + 156,
        b: a1 + 242,
        k0: 0.25,
        k1: 0.6
    },
    ...spray("pump", a2 + 132, a2 + 222, [
        0,
        1,
        3,
        4,
        7
    ]),
    ...spray("rows", a3 + 2, a3 + 112, [
        0,
        1,
        3,
        4,
        7
    ]),
    {
        mode: "MICRO_FLOW",
        kind: "dust",
        a: a4 + 6,
        b: a4 + 176,
        from: WP("sunrise", 2.5, 0.9, -1.0),
        box: [
            9,
            1.6,
            6
        ],
        color: "#ffe6a8",
        opacity: 0.8,
        size: 0.03,
        seed: 5
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: a5 + 6,
        b: a5 + 136,
        path: [
            WP("dead", -9, 0.5, 2.5),
            WP("dead", -2, 0.35, 1.0),
            WP("dead", 5, 0.4, 0.2),
            WP("dead", 12, 0.6, -0.6)
        ],
        lines: 10,
        color: "#d6e8f6",
        opacity: 0.8,
        seed: 2
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: a6 + 14,
        b: a6 + 104,
        from: [
            L[0] - 2.2,
            3.4,
            0.2
        ],
        to: [
            L[0] - 2.2,
            0.55,
            0.2
        ],
        lines: 8,
        arc: 0.1,
        color: "#bfe3ff",
        opacity: 0.9,
        size: 0.035,
        speed: 1.0,
        seed: 4
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: a6 + 14,
        b: a6 + 104,
        from: [
            L[0] + 1.4,
            3.2,
            -0.6
        ],
        to: [
            L[0] + 1.4,
            0.55,
            -0.6
        ],
        lines: 8,
        arc: 0.1,
        color: "#bfe3ff",
        opacity: 0.9,
        size: 0.035,
        speed: 1.0,
        seed: 9
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: a6 + 111,
        b: a6 + 233,
        from: [
            L[0] + 0.2,
            1.0,
            0.1
        ],
        dir: [
            0,
            1,
            0
        ],
        color: "#ffb347",
        count: 90,
        spread: 1.4,
        size: 0.06,
        opacity: 0.9,
        sink: false,
        seed: 6
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: a6 + 234,
        b: a6 + 380,
        path: [
            [
                L[0] - 8,
                1.7,
                3.2
            ],
            [
                L[0] - 5.4,
                1.5,
                1.6
            ],
            [
                L[0] - 3.6,
                1.7,
                0.2
            ],
            [
                L[0] - 1.6,
                1.3,
                -0.6
            ],
            [
                L[0] + 3.0,
                1.4,
                -0.8
            ]
        ],
        lines: 12,
        color: "#cfe6ff",
        opacity: 0.85,
        seed: 7
    },
    {
        mode: "MICRO_FLOW",
        kind: "air",
        a: a6 + 484,
        b: a6 + 640,
        path: [
            [
                L[0] + SECTION_X - 3.4,
                5.3,
                0.8
            ],
            [
                L[0] + SECTION_X - 1.6,
                4.85,
                0.8
            ],
            [
                L[0] + SECTION_X + 1.6,
                4.85,
                0.8
            ],
            [
                L[0] + SECTION_X + 3.4,
                5.4,
                0.8
            ]
        ],
        lines: 10,
        color: "#cfe6ff",
        opacity: 0.85,
        seed: 8
    },
    {
        mode: "MOTION_BLUR",
        a: a6 + 470,
        b: a6 + 540,
        shutter: 0.7
    }
];
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1747;
if (TAKE.TOTAL !== TOTAL) throw new Error(`legs sum to ${TAKE.TOTAL}, TOTAL says ${TOTAL}`);
export const MODES = [
    ...TAKE.MODES,
    ...MY_MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, LEVER };
