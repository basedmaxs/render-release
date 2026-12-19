

import { buildTake } from "./onetake.js";
import { actBeats, talkBeats, mergeBeats, figure, follow } from "./followcam.js";
import { DAPUR1, KEBUN, GUDANG, DAPUR2, HALAMAN, DAPUR3, CETAK, LAPAK } from "./choreo.js";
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
const who = (list, id)=>list.find((c)=>c.id === id);
export const LEGS = [
    {
        place: "dapur",
        scene: "dapur1",
        at: S(0),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 335,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.6,
                        1.7,
                        6.6
                    ], [
                        0.2,
                        1.0,
                        -3.2
                    ], 48)
                }
            ], actBeats(a, DAPUR1, {
                after: 96,
                dur: 50,
                only: [
                    "ibu"
                ]
            }), [
                {
                    word: a + 205,
                    s: view([
                        -0.05,
                        1.5,
                        1.2
                    ], [
                        -0.05,
                        0.9,
                        -3.0
                    ], 40),
                    dur: 36
                }
            ], [
                {
                    word: a + 283,
                    s: view([
                        0.0,
                        1.45,
                        0.4
                    ], [
                        0.0,
                        0.92,
                        -3.0
                    ], 36),
                    dur: 30
                }
            ])
    },
    {
        place: "kebun",
        scene: "kebun",
        at: S(1),
        light: "day",
        sun: [
            200,
            45
        ],
        frames: 95,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats(actBeats(a, KEBUN, {
                dur: 24
            }))
    },
    {
        place: "gudang",
        scene: "gudang",
        at: S(2),
        light: "golden",
        sun: [
            200,
            10
        ],
        cover: 0.42,
        frames: 160,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        2.8,
                        1.7,
                        4.2
                    ], [
                        0.8,
                        1.05,
                        -2.4
                    ], 46)
                }
            ], [
                {
                    word: a + 44,
                    s: follow(figure(who(GUDANG, "ibu"), a), {
                        rel: 50,
                        dist: 3.2,
                        h: 1.45,
                        fov: 38,
                        lookH: 1.15,
                        by: "face"
                    }),
                    dur: 30
                }
            ], [
                {
                    word: a + 80,
                    s: view([
                        -1.7,
                        1.5,
                        0.0
                    ], [
                        0.35,
                        1.05,
                        -2.9
                    ], 40),
                    dur: 30
                }
            ], actBeats(a, GUDANG, {
                dur: 30
            }))
    },
    {
        place: "dapur",
        scene: "dapur2",
        at: S(0),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 50,
        link: {
            kind: "trigger"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats(actBeats(a, DAPUR2, {
                dur: 20,
                only: [
                    "ibu"
                ],
                frames: {
                    ibu: {
                        throw: {
                            rel: 80,
                            dist: 4.0,
                            h: 1.4,
                            fov: 42,
                            lookH: 1.0,
                            lead: 0.5
                        }
                    }
                }
            }))
    },
    {
        place: "halaman",
        scene: "halaman",
        at: S(3),
        light: "night",
        sun: [
            200,
            30
        ],
        frames: 185,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats(talkBeats(a, HALAMAN, {
                dist: 2.5,
                h: 1.45,
                fov: 38,
                dur: 14
            }), [
                {
                    word: a + 58,
                    s: follow(figure(who(HALAMAN, "nadia"), a), {
                        rel: 15,
                        dist: 3.6,
                        h: 1.35,
                        fov: 40,
                        lookH: 1.0,
                        by: "face"
                    }),
                    dur: 36
                }
            ], [
                {
                    word: a + 130,
                    s: view([
                        1.5,
                        1.3,
                        1.0
                    ], [
                        0.5,
                        1.05,
                        -1.3
                    ], 36),
                    dur: 30
                }
            ])
    },
    {
        place: "dapur",
        scene: "dapur3",
        at: S(0),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 275,
        link: {
            kind: "trigger",
            dir: -1
        },
        job: "PAYOFF",
        beats: (a)=>mergeBeats(actBeats(a, DAPUR3, {
                dur: 30,
                only: [
                    "ibu"
                ]
            }), [
                {
                    word: a + 106,
                    s: view([
                        -0.05,
                        1.25,
                        0.9
                    ], [
                        -0.05,
                        0.8,
                        -3.0
                    ], 36),
                    dur: 30
                }
            ], [
                {
                    word: a + 205,
                    s: view([
                        0.8,
                        1.9,
                        3.4
                    ], [
                        0.5,
                        0.95,
                        -3.0
                    ], 46),
                    dur: 36
                }
            ])
    },
    {
        place: "mikro",
        scene: "mikro",
        at: S(4),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 485,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "MECHANISM",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0,
                        2.2,
                        8.2
                    ], [
                        0,
                        1.1,
                        0
                    ], 44)
                },
                {
                    word: a + 44,
                    s: view([
                        0.9,
                        1.7,
                        3.6
                    ], [
                        0,
                        1.1,
                        0
                    ], 36),
                    dur: 40
                },
                {
                    word: a + 130,
                    s: view([
                        -2.4,
                        1.9,
                        3.2
                    ], [
                        0,
                        1.2,
                        0
                    ], 36),
                    dur: 45
                },
                {
                    word: a + 200,
                    s: view([
                        1.4,
                        5.0,
                        4.6
                    ], [
                        0,
                        3.1,
                        0
                    ], 44),
                    dur: 40
                },
                {
                    word: a + 262,
                    s: view([
                        0.7,
                        3.7,
                        2.9
                    ], [
                        0,
                        2.2,
                        0
                    ], 30),
                    dur: 26
                },
                {
                    word: a + 316,
                    s: view([
                        0,
                        1.7,
                        4.3
                    ], [
                        0,
                        1.15,
                        0
                    ], 38),
                    dur: 30
                },
                {
                    word: a + 412,
                    s: view([
                        0,
                        3.2,
                        9.6
                    ], [
                        0,
                        0.9,
                        0
                    ], 50),
                    dur: 36
                },
                {
                    word: a + 462,
                    s: view([
                        0,
                        1.3,
                        8.2
                    ], [
                        0,
                        0.3,
                        0
                    ], 44),
                    dur: 24
                }
            ]
    },
    {
        place: "cetak",
        scene: "cetak",
        at: S(5),
        light: "night",
        sun: [
            200,
            30
        ],
        frames: 100,
        link: {
            kind: "trigger"
        },
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.5,
                        1.8,
                        3.8
                    ], [
                        0.4,
                        1.0,
                        -2.4
                    ], 44)
                }
            ], [
                {
                    word: a + 30,
                    s: follow(figure(who(CETAK, "ibu"), a), {
                        rel: 25,
                        dist: 3.0,
                        h: 1.5,
                        fov: 38,
                        lookH: 1.1,
                        by: "face"
                    }),
                    dur: 24
                }
            ], [
                {
                    word: a + 78,
                    s: view([
                        1.0,
                        1.5,
                        -0.3
                    ], [
                        0.6,
                        0.9,
                        -2.2
                    ], 32),
                    dur: 16
                }
            ])
    },
    {
        place: "lapak",
        scene: "lapak",
        at: S(6),
        light: "night",
        sun: [
            200,
            30
        ],
        frames: 116,
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.6,
                        2.0,
                        6.6
                    ], [
                        0.8,
                        1.0,
                        -1.5
                    ], 48)
                }
            ], actBeats(a, LAPAK, {
                after: 14,
                dur: 30,
                only: [
                    "ibu"
                ]
            }), [
                {
                    word: a + 96,
                    s: view([
                        1.7,
                        1.55,
                        1.1
                    ], [
                        1.9,
                        1.15,
                        -1.6
                    ], 38),
                    dur: 16
                }
            ])
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1801;
if (TAKE.TOTAL !== TOTAL) throw new Error(`legs add up to ${TAKE.TOTAL} frames, TOTAL says ${TOTAL}`);
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
