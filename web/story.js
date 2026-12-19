

import { buildTake } from "./onetake.js";
export const FPS = 30;
export const FLASH_AT = 100000;
export const S = (i)=>[
        i * 5000,
        0,
        0
    ];
const view = (pos, look, fov)=>()=>({
            pos,
            look,
            fov
        });
export const LEGS = [
    {
        place: "bank",
        scene: "bank",
        at: S(0),
        light: "golden",
        sun: [
            215,
            16
        ],
        cover: 0.5,
        frames: 105,
        link: {
            kind: "whip",
            dir: 1
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        2.4,
                        1.5,
                        5.4
                    ], [
                        -0.4,
                        1.1,
                        -0.4
                    ], 52)
                },
                {
                    word: a + 52,
                    s: view([
                        1.7,
                        1.55,
                        4.7
                    ], [
                        0.4,
                        1.35,
                        0.9
                    ], 38)
                }
            ]
    },
    {
        place: "yard",
        scene: "yard",
        at: S(1),
        light: "day",
        sun: [
            30,
            42
        ],
        frames: 153,
        link: {
            kind: "trigger",
            dir: 1,
            color: "#a8794a"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -1.6,
                        2.0,
                        8.6
                    ], [
                        0.5,
                        1.1,
                        -1.5
                    ], 54)
                },
                {
                    word: a + 21,
                    s: view([
                        0.0,
                        1.5,
                        4.0
                    ], [
                        0.0,
                        1.25,
                        0.4
                    ], 44)
                },
                {
                    word: a + 64,
                    s: view([
                        3.9,
                        1.6,
                        6.2
                    ], [
                        3.9,
                        1.0,
                        -2.4
                    ], 48)
                },
                {
                    word: a + 114,
                    s: view([
                        0.8,
                        1.8,
                        8.0
                    ], [
                        0.8,
                        1.2,
                        -1.0
                    ], 52)
                }
            ]
    },
    {
        place: "jetty",
        scene: "jetty",
        at: S(2),
        light: "day",
        sun: [
            25,
            46
        ],
        frames: 363,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -5.6,
                        2.5,
                        6.8
                    ], [
                        1.2,
                        0.6,
                        -3.0
                    ], 54)
                },
                {
                    word: a + 35,
                    s: view([
                        4.2,
                        1.3,
                        -0.2
                    ], [
                        1.8,
                        -0.2,
                        -3.0
                    ], 46)
                },
                {
                    word: a + 73,
                    s: view([
                        3.5,
                        1.1,
                        -1.8
                    ], [
                        1.7,
                        0.0,
                        -3.3
                    ], 40)
                },
                {
                    word: a + 107,
                    s: view([
                        4.4,
                        2.4,
                        -6.5
                    ], [
                        1.6,
                        0.3,
                        -3.6
                    ], 50)
                },
                {
                    word: a + 175,
                    s: view([
                        5.5,
                        1.6,
                        -1.5
                    ], [
                        1.4,
                        0.9,
                        -3.2
                    ], 46)
                },
                {
                    word: a + 239,
                    s: view([
                        3.0,
                        1.7,
                        4.8
                    ], [
                        0.6,
                        1.4,
                        0.9
                    ], 42)
                },
                {
                    word: a + 280,
                    s: view([
                        -0.1,
                        1.5,
                        2.3
                    ], [
                        -0.6,
                        1.3,
                        -1.3
                    ], 36)
                },
                {
                    word: a + 312,
                    s: view([
                        -3.6,
                        1.9,
                        6.3
                    ], [
                        0.0,
                        1.0,
                        -0.6
                    ], 50)
                }
            ]
    },
    {
        place: "village",
        scene: "village",
        at: S(3),
        light: "day",
        sun: [
            20,
            36
        ],
        cover: 0.58,
        fog: 1.4,
        frames: 234,
        link: {
            kind: "trigger",
            dir: -1,
            color: "#a8794a"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -3.6,
                        1.6,
                        6.6
                    ], [
                        -0.6,
                        1.3,
                        1.6
                    ], 50)
                },
                {
                    word: a + 29,
                    s: view([
                        -0.9,
                        1.45,
                        4.7
                    ], [
                        -1.6,
                        1.35,
                        2.0
                    ], 34)
                },
                {
                    word: a + 81,
                    s: view([
                        0.8,
                        1.6,
                        7.2
                    ], [
                        4.2,
                        0.9,
                        -1.6
                    ], 48)
                },
                {
                    word: a + 124,
                    s: view([
                        4.3,
                        1.3,
                        3.7
                    ], [
                        4.3,
                        0.9,
                        -1.1
                    ], 34)
                },
                {
                    word: a + 185,
                    s: view([
                        1.6,
                        1.9,
                        8.4
                    ], [
                        3.0,
                        0.9,
                        -0.6
                    ], 52)
                }
            ]
    },
    {
        place: "riverbed",
        scene: "riverbed",
        at: S(4),
        light: "day",
        sun: [
            30,
            62
        ],
        cover: 0.5,
        frames: 465,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "MECHANISM",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -6.0,
                        1.9,
                        7.2
                    ], [
                        0.0,
                        0.5,
                        0.0
                    ], 60)
                },
                {
                    word: a + 37,
                    s: view([
                        -2.6,
                        1.4,
                        4.6
                    ], [
                        0.0,
                        0.55,
                        0.0
                    ], 48)
                },
                {
                    word: a + 53,
                    s: view([
                        0.7,
                        0.95,
                        2.6
                    ], [
                        0.1,
                        0.5,
                        0.0
                    ], 36)
                },
                {
                    word: a + 122,
                    s: view([
                        0.2,
                        2.3,
                        7.2
                    ], [
                        0.0,
                        0.5,
                        -1.0
                    ], 56)
                },
                {
                    word: a + 176,
                    s: view([
                        0.3,
                        0.75,
                        1.6
                    ], [
                        0.0,
                        0.55,
                        0.0
                    ], 30)
                },
                {
                    word: a + 266,
                    s: view([
                        -0.5,
                        0.9,
                        1.9
                    ], [
                        0.1,
                        0.55,
                        0.0
                    ], 28)
                },
                {
                    word: a + 329,
                    s: view([
                        2.4,
                        1.1,
                        4.6
                    ], [
                        3.4,
                        0.4,
                        0.8
                    ], 42)
                },
                {
                    word: a + 404,
                    s: view([
                        3.9,
                        0.8,
                        2.5
                    ], [
                        3.55,
                        0.33,
                        1.1
                    ], 34)
                }
            ]
    },
    {
        place: "boatyard",
        scene: "boatyard",
        at: S(5),
        light: "day",
        sun: [
            35,
            48
        ],
        frames: 242,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -3.4,
                        1.8,
                        7.0
                    ], [
                        -2.6,
                        1.1,
                        -3.5
                    ], 54)
                },
                {
                    word: a + 33,
                    s: view([
                        -2.6,
                        1.3,
                        3.4
                    ], [
                        -3.8,
                        1.0,
                        -3.6
                    ], 48)
                },
                {
                    word: a + 69,
                    s: view([
                        -1.0,
                        1.8,
                        6.3
                    ], [
                        -1.5,
                        1.0,
                        -3.4
                    ], 48)
                },
                {
                    word: a + 150,
                    s: view([
                        1.9,
                        1.3,
                        4.3
                    ], [
                        0.4,
                        0.9,
                        -1.4
                    ], 40)
                },
                {
                    word: a + 178,
                    s: view([
                        5.2,
                        1.4,
                        4.2
                    ], [
                        2.0,
                        0.85,
                        0.2
                    ], 42)
                },
                {
                    word: a + 219,
                    s: view([
                        2.0,
                        1.2,
                        2.2
                    ], [
                        1.2,
                        0.9,
                        -0.9
                    ], 28)
                }
            ]
    },
    {
        place: "sea",
        scene: "sea",
        at: S(6),
        light: "golden",
        sun: [
            20,
            14
        ],
        cover: 0.5,
        frames: 130,
        job: "PAYOFF",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -12.0,
                        2.1,
                        15.0
                    ], [
                        0.0,
                        1.4,
                        0.0
                    ], 52)
                },
                {
                    word: a + 59,
                    s: view([
                        -7.5,
                        1.2,
                        9.0
                    ], [
                        0.0,
                        1.5,
                        0.0
                    ], 40)
                }
            ]
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1692;
if (TAKE.TOTAL !== TOTAL) throw new Error(`TOTAL ${TOTAL} != the sum of the legs ${TAKE.TOTAL}`);
const A = [
    0,
    105,
    258,
    621,
    855,
    1320,
    1562
];
const W = (i, p)=>[
        S(i)[0] + p[0],
        p[1],
        p[2]
    ];
export const MODES = [
    ...TAKE.MODES,
    {
        mode: "TIMELAPSE",
        a: 448,
        b: 494,
        world: {
            sun: {
                az0: 120,
                az1: 250,
                elMax: 58,
                elMin: 20
            }
        }
    },
    {
        mode: "MICRO_FLOW",
        kind: "dust",
        a: 758,
        b: 838,
        from: W(3, [
            4.6,
            0.55,
            -1.0
        ]),
        box: [
            1.8,
            1.3,
            0.9
        ],
        color: "#d9b98a",
        size: 0.035
    },
    {
        mode: "MICRO_FLOW",
        kind: "dust",
        a: 906,
        b: 972,
        from: W(4, [
            0.1,
            0.65,
            0.1
        ]),
        box: [
            3.2,
            1.3,
            2.8
        ],
        color: "#b6ffcf",
        size: 0.05
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 975,
        b: 1030,
        from: W(4, [
            -4.5,
            0.9,
            2.4
        ]),
        to: W(4, [
            4.5,
            0.9,
            -2.4
        ]),
        lines: 10,
        arc: 0.25,
        color: "#cfeee0"
    },
    {
        mode: "MICRO_FLOW",
        kind: "gas",
        a: 1062,
        b: 1172,
        from: W(4, [
            0.0,
            0.62,
            0.0
        ]),
        dir: [
            0,
            1,
            0
        ],
        color: "#ffd54a",
        count: 110,
        spread: 0.5,
        size: 0.045
    },
    {
        mode: "HIGHLIGHT",
        a: 1259,
        b: 1306,
        target: "beetle",
        color: "#ff9a1f",
        bgSat: 0.35,
        bgDim: 0.7,
        glow: 14,
        line: 3.2
    },
    {
        mode: "TIMELAPSE",
        a: 1353,
        b: 1400,
        world: {
            sun: {
                az0: 90,
                az1: 215,
                elMax: 62,
                elMin: 24
            }
        }
    }
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { A as LEG_START };
