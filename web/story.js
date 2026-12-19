

import { buildTake } from "./onetake.js";
import { mergeBeats, actBeats, figure, figureAt, follow, behind } from "./followcam.js";
import { narrate } from "./narrator.js";
import { KAMAR, TERAS, JALAN, DAPUR, KULIAH, KEBUN1, KEBUN2, TAP_X } from "./choreo.js";
export const FPS = 30;
export const FLASH_AT = 100000;
const S = (i)=>[
        i * 5000,
        0,
        0
    ];
const AYAH_T = ()=>TERAS[0];
const view = (pos, look, fov)=>()=>({
            pos,
            look,
            fov
        });
const trail = (spec, a, off, loff, fov)=>(f)=>{
        const p = figureAt(spec, f - a).pos;
        return {
            pos: [
                p[0] + off[0],
                off[1],
                p[2] + off[2]
            ],
            look: [
                p[0] + loff[0],
                loff[1],
                p[2] + loff[2]
            ],
            fov
        };
    };
export const GROOVE = {
    x0: TAP_X - 0.22,
    y0: 1.52,
    x1: TAP_X + 0.22,
    y1: 1.08,
    z: -2.69
};
export const TREE2_X = -0.25;
const who = (spec, a, h = 1.15)=>({
        fig: figure(spec, a),
        h
    });
export const LEGS = [
    {
        place: "kamar",
        scene: "kamar",
        at: S(0),
        light: "night",
        sun: [
            250,
            28
        ],
        frames: 199,
        link: {
            kind: "whip"
        },
        job: "ESTABLISH",
        fog: 1.2,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        [
                            -0.3,
                            2.0,
                            -2.9
                        ],
                        who(KAMAR[0], a)
                    ],
                    size: "wide",
                    note: "Setiap pukul tiga pagi, rumah terlelap: the clock at three and the boy"
                },
                {
                    word: 91,
                    target: who(KAMAR[0], a, 1.2),
                    size: "medium",
                    from: 15,
                    note: "Ilham kecil"
                },
                {
                    word: 127,
                    target: [
                        3.0,
                        1.2,
                        -0.5
                    ],
                    size: "medium",
                    from: -90,
                    width: 1.6,
                    note: "bunyi pintu depan dibuka pelan: the door"
                },
                {
                    word: 176,
                    target: [
                        [
                            2.95,
                            1.6,
                            1.4
                        ],
                        who(KAMAR[0], a, 1.2)
                    ],
                    size: "medium",
                    from: -75,
                    width: 1.8,
                    note: "dari balik jendela: the boy at the window"
                }
            ], a + 199)
    },
    {
        place: "teras",
        scene: "teras",
        at: S(1),
        light: "night",
        sun: [
            250,
            28
        ],
        frames: 101,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        fog: 1.2,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        0,
                        1.3,
                        -2.8
                    ],
                    size: "wide",
                    note: "the porch and the lit door"
                },
                {
                    word: 240,
                    target: who(AYAH_T(), a, 1.62),
                    size: "close",
                    from: 8,
                    note: "menyalakan lampu kepala: the headlamp"
                },
                {
                    word: 271,
                    target: who(AYAH_T(), a, 1.1),
                    size: "medium",
                    from: -20,
                    note: "he steps out"
                }
            ], a + 101)
    },
    {
        place: "jalan",
        scene: "jalan",
        at: S(2),
        light: "night",
        sun: [
            250,
            28
        ],
        frames: 111,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        fog: 2.0,
        cover: 0.6,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: who(JALAN[0], a, 1.1),
                    size: "wide",
                    from: 0,
                    note: "berjalan sendirian menembus kabut: small in the dark path"
                }
            ], a + 111)
    },
    {
        place: "dapur",
        scene: "dapur",
        at: S(3),
        light: "golden",
        sun: [
            110,
            14
        ],
        frames: 287,
        link: {
            kind: "sky"
        },
        job: "REACTION",
        cover: 0.45,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        -0.3,
                        1.2,
                        -1.0
                    ],
                    size: "wide",
                    width: 5.0,
                    note: "the kitchen in the first light"
                },
                {
                    word: 428,
                    target: who(DAPUR[0], a, 1.2),
                    size: "close",
                    from: 25,
                    note: "Hati Ilham dulu marah: his face"
                },
                {
                    word: 523,
                    target: who(DAPUR[1], a, 1.1),
                    size: "medium",
                    from: 25,
                    note: "ayahnya: the tired father with the bucket"
                },
                {
                    word: 599,
                    target: [
                        who(DAPUR[0], a, 1.1),
                        [
                            1.5,
                            1.6,
                            -2.9
                        ]
                    ],
                    size: "wide",
                    width: 4.0,
                    from: 0,
                    note: "padahal bisa saat matahari hangat: the boy and the window"
                },
                {
                    word: 650,
                    target: [
                        1.5,
                        1.6,
                        -2.9
                    ],
                    size: "medium",
                    from: 0,
                    note: "the warm sun at the window"
                }
            ], a + 287)
    },
    {
        place: "kuliah",
        scene: "kuliah",
        at: S(4),
        light: "indoor",
        sun: [
            200,
            30
        ],
        frames: 178,
        link: {
            kind: "trigger",
            dir: -1
        },
        job: "REACTION",
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        [
                            -0.3,
                            1.6,
                            -2.9
                        ],
                        who(KULIAH[0], a, 1.2)
                    ],
                    size: "wide",
                    note: "Baru setelah dewasa: the grown man at the board"
                },
                {
                    word: 744,
                    target: who(KULIAH[0], a, 1.55),
                    size: "close",
                    from: 5,
                    note: "ia mengerti: his face"
                },
                {
                    word: 764,
                    target: [
                        -0.3,
                        1.7,
                        -2.9
                    ],
                    size: "medium",
                    from: 0,
                    width: 2.4,
                    note: "tekanan alam: the tree on the board"
                },
                {
                    word: 844,
                    target: [
                        2.95,
                        1.6,
                        -0.6
                    ],
                    size: "medium",
                    from: -90,
                    width: 1.8,
                    note: "sebelum fajar: the dark window"
                }
            ], a + 178)
    },
    {
        place: "kebun",
        scene: "kebun1",
        at: S(5),
        light: "night",
        sun: [
            250,
            28
        ],
        frames: 499,
        link: {
            kind: "sky"
        },
        job: "MECHANISM",
        fog: 1.6,
        cover: 0.5,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        TAP_X,
                        6.8,
                        -3.0
                    ],
                    size: "medium",
                    width: 3.6,
                    lift: -5.6,
                    note: "pori-pori daun belum terbuka: the leaves"
                },
                {
                    word: 1018,
                    target: [
                        TAP_X,
                        2.7,
                        -3.0
                    ],
                    size: "close",
                    width: 0.9,
                    from: 0,
                    lift: 0,
                    note: "tekanan turgor tertinggi: the trunk cut open"
                },
                {
                    word: 1163,
                    target: [
                        (GROOVE.x0 + GROOVE.x1) / 2,
                        1.3,
                        GROOVE.z
                    ],
                    size: "close",
                    width: 0.9,
                    from: -33,
                    avoid: [
                        who(KEBUN1[0], a, 1.2)
                    ],
                    note: "sayatan kiri atas ke kanan bawah: the groove"
                },
                {
                    word: 1317,
                    target: [
                        GROOVE.x1,
                        1.0,
                        -2.64
                    ],
                    size: "insert",
                    from: -30,
                    avoid: [
                        who(KEBUN1[0], a, 1.2)
                    ],
                    note: "getah mengalir deras: the cup"
                }
            ], a + 499)
    },
    {
        place: "kebun",
        scene: "kebun2",
        at: S(5),
        light: "day",
        sun: [
            20,
            58
        ],
        frames: 225,
        job: "PAYOFF",
        cover: 0.5,
        beats: (a)=>narrate(a, [
                {
                    word: a,
                    target: [
                        [
                            TAP_X,
                            1.4,
                            -3.0
                        ],
                        [
                            TREE2_X,
                            1.4,
                            -3.0
                        ],
                        who(KEBUN2[0], a, 1.2)
                    ],
                    size: "wide",
                    from: 25,
                    note: "siang hari: the same garden in the sun"
                },
                {
                    word: 1438,
                    target: [
                        TREE2_X,
                        1.3,
                        GROOVE.z
                    ],
                    size: "close",
                    width: 0.9,
                    from: -30,
                    avoid: [
                        who(KEBUN2[0], a, 1.2)
                    ],
                    note: "tekanan anjlok: the second groove, barely a drip"
                },
                {
                    word: 1511,
                    target: [
                        [
                            GROOVE.x1,
                            0.95,
                            -2.62
                        ],
                        [
                            TREE2_X + GROOVE.x1 - TAP_X,
                            0.95,
                            -2.62
                        ]
                    ],
                    size: "medium",
                    from: -25,
                    avoid: [
                        who(KEBUN2[0], a, 1.2)
                    ],
                    note: "hasil menyusut hampir separuh: the two cups"
                }
            ], a + 225)
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1600;
if (TOTAL !== TAKE.TOTAL) throw new Error(`TOTAL ${TOTAL} != TAKE.TOTAL ${TAKE.TOTAL}`);
SHOTS[0].approach = "Ilham walks across the room toward the lens (walk in choreo.ts KAMAR) while the narrator frames the clock and him";
SHOTS[6].jump = "the same garden hours later: the sky morph carries the time, the tree and the cups are the match";
const G = 5 * 5000;
export const MODES = [
    ...TAKE.MODES,
    {
        mode: "HIGHLIGHT",
        a: 886,
        b: 974,
        target: "daun",
        color: "#37f2ff",
        bgSat: 0.35,
        bgDim: 0.7,
        glow: 14,
        line: 3
    },
    {
        mode: "CUTAWAY",
        a: 1018,
        b: 1152,
        targets: [
            "batang"
        ],
        axis: "z",
        at: -3.0,
        remove: 1,
        capColor: "#cdb98f"
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 1030,
        b: 1152,
        path: [
            [
                G + TAP_X - 0.04,
                0.4,
                -3.2
            ],
            [
                G + TAP_X - 0.04,
                3.8,
                -3.2
            ]
        ],
        lines: 8,
        color: "#fffaf0"
    },
    {
        mode: "HIGHLIGHT",
        a: 1170,
        b: 1311,
        target: "alur",
        color: "#ffb020",
        bgSat: 0.4,
        bgDim: 0.68,
        glow: 12,
        line: 3,
        arrows: [
            {
                from: [
                    G + GROOVE.x0 - 0.1,
                    GROOVE.y0 + 0.08,
                    -2.6
                ],
                to: [
                    G + GROOVE.x1 + 0.1,
                    GROOVE.y1 - 0.08,
                    -2.6
                ],
                color: "#37f2ff",
                pulse: true
            }
        ]
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 1317,
        b: 1375,
        from: [
            G + GROOVE.x1,
            1.06,
            -2.64
        ],
        to: [
            G + GROOVE.x1,
            0.96,
            -2.64
        ],
        lines: 5,
        arc: 0.04,
        color: "#fffaf0"
    },
    {
        mode: "MICRO_FLOW",
        kind: "water",
        a: 1438,
        b: 1500,
        from: [
            G + TREE2_X + 0.22,
            1.06,
            -2.64
        ],
        to: [
            G + TREE2_X + 0.22,
            0.96,
            -2.64
        ],
        lines: 1,
        arc: 0.04,
        color: "#fffaf0"
    }
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
