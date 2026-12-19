

import { buildTake } from "./onetake.js";
import { actBeats, mergeBeats, figure, follow, front } from "./followcam.js";
import { BENGKEL1, LAHAN, TUNGKU, PISANG1, BAK, PISANG2, BAMBU, BENGKEL2 } from "./choreo.js";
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
export const MACRO = {
    A: [
        -1.8,
        0,
        -3
    ],
    B: [
        1.8,
        0,
        -3
    ]
};
export const LEGS = [
    {
        place: "bengkel",
        scene: "bengkel1",
        at: S(0),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 95,
        link: {
            kind: "sky"
        },
        job: "ESTABLISH",
        approach: "Budi walks toward the lens",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.9,
                        1.7,
                        4.6
                    ], [
                        0.9,
                        1.0,
                        -3.2
                    ], 54)
                }
            ], [
                {
                    word: a + 66,
                    s: front(figure(who(BENGKEL1, "budi"), a), {
                        dist: 2.7,
                        h: 1.5,
                        fov: 38,
                        lookH: 1.45
                    }),
                    dur: 26
                }
            ])
    },
    {
        place: "lahan",
        scene: "lahan",
        at: S(1),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 95,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        2.6,
                        2.0,
                        4.6
                    ], [
                        0,
                        1.0,
                        -3.0
                    ], 50)
                }
            ], actBeats(a, LAHAN, {
                dur: 30,
                after: 36
            }))
    },
    {
        place: "tungku",
        scene: "tungku",
        at: S(2),
        light: "indoor",
        sun: [
            60,
            22
        ],
        frames: 140,
        link: {
            kind: "trigger",
            color: "#8a5f3a"
        },
        job: "INSERT",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.9,
                        1.3,
                        0.6
                    ], [
                        0,
                        1.0,
                        -2.6
                    ], 38)
                }
            ], [
                {
                    word: a + 62,
                    s: view([
                        0.7,
                        1.5,
                        1.5
                    ], [
                        0.1,
                        1.2,
                        -1.8
                    ], 40),
                    dur: 30
                }
            ], [
                {
                    word: a + 100,
                    s: follow(figure(who(TUNGKU, "mbah"), a), {
                        rel: 35,
                        dist: 3.2,
                        h: 1.5,
                        fov: 40,
                        lookH: 1.25
                    }),
                    dur: 24
                }
            ])
    },
    {
        place: "pisang",
        scene: "pisang1",
        at: S(3),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 170,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -4.0,
                        1.7,
                        2.0
                    ], [
                        -1.5,
                        1.1,
                        -3.0
                    ], 48)
                }
            ], actBeats(a, PISANG1, {
                only: [
                    "mbah"
                ],
                dur: 26,
                after: 12,
                frames: {
                    mbah: {
                        hammer: {
                            lead: 0.5,
                            dist: 4.6,
                            fov: 46
                        }
                    }
                }
            }), [
                {
                    word: a + 112,
                    s: front(figure(who(PISANG1, "budi"), a), {
                        dist: 2.6,
                        h: 1.55,
                        fov: 38,
                        lookH: 1.5
                    }),
                    cut: true
                }
            ])
    },
    {
        place: "bak",
        scene: "bak",
        at: S(4),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 200,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -0.2,
                        1.5,
                        2.6
                    ], [
                        -0.3,
                        1.0,
                        -2.8
                    ], 50)
                }
            ], [
                {
                    word: a + 46,
                    s: view([
                        -0.9,
                        1.4,
                        0.7
                    ], [
                        -1.0,
                        1.15,
                        -2.65
                    ], 38),
                    dur: 30
                }
            ], [
                {
                    word: a + 116,
                    s: view([
                        -0.5,
                        1.5,
                        0.0
                    ], [
                        -1.3,
                        1.45,
                        -2.65
                    ], 34),
                    dur: 28
                }
            ])
    },
    {
        place: "pisang",
        scene: "pisang2",
        at: S(3),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 130,
        link: {
            kind: "trigger",
            color: "#7d9a3a"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: follow(figure(who(PISANG2, "budi"), a), {
                        rel: 45,
                        dist: 2.8,
                        h: 1.5,
                        fov: 38,
                        lookH: 1.45
                    })
                }
            ], [
                {
                    word: a + 70,
                    s: view([
                        -1.3,
                        1.4,
                        -1.2
                    ], [
                        -0.2,
                        1.15,
                        -3.2
                    ], 32),
                    dur: 26
                }
            ], [
                {
                    word: a + 98,
                    s: view([
                        -2.6,
                        1.5,
                        0.8
                    ], [
                        -1.5,
                        1.2,
                        -3.0
                    ], 42),
                    dur: 22
                }
            ])
    },
    {
        place: "bambu",
        scene: "bambu",
        at: S(5),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 188,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -3.2,
                        1.6,
                        1.8
                    ], [
                        -0.8,
                        1.2,
                        -3.0
                    ], 46)
                }
            ], actBeats(a, BAMBU, {
                only: [
                    "mbah"
                ],
                dur: 24,
                after: 14,
                frames: {
                    mbah: {
                        hammer: {
                            lead: 0.5,
                            dist: 4.6,
                            fov: 46
                        }
                    }
                }
            }), [
                {
                    word: a + 98,
                    s: follow(figure(who(BAMBU, "mbah"), a), {
                        rel: 50,
                        dist: 1.6,
                        h: 1.3,
                        fov: 32,
                        lookH: 1.2
                    }),
                    dur: 26
                }
            ], [
                {
                    word: a + 146,
                    s: follow(figure(who(BAMBU, "budi"), a), {
                        rel: 30,
                        dist: 2.6,
                        h: 1.5,
                        fov: 38,
                        lookH: 1.45
                    }),
                    dur: 26
                }
            ])
    },
    {
        place: "bilah",
        scene: "bilah",
        at: S(6),
        light: "night",
        sun: [
            200,
            30
        ],
        frames: 547,
        link: {
            kind: "whip"
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -1.5,
                        1.7,
                        2.4
                    ], [
                        -1.8,
                        1.5,
                        -3.0
                    ], 40)
                }
            ], [
                {
                    word: a + 27,
                    s: view([
                        -1.2,
                        1.3,
                        0.2
                    ], [
                        -1.8,
                        1.2,
                        -3.0
                    ], 34),
                    dur: 22
                }
            ], [
                {
                    word: a + 70,
                    s: view([
                        -1.0,
                        1.6,
                        0.8
                    ], [
                        -1.8,
                        1.7,
                        -3.0
                    ], 38),
                    dur: 28
                }
            ], [
                {
                    word: a + 132,
                    s: view([
                        -2.4,
                        1.7,
                        0.3
                    ], [
                        -1.8,
                        1.8,
                        -3.0
                    ], 32),
                    dur: 30
                }
            ], [
                {
                    word: a + 212,
                    s: view([
                        -1.9,
                        2.0,
                        -0.1
                    ], [
                        -1.8,
                        1.95,
                        -3.0
                    ], 26),
                    dur: 26
                }
            ], [
                {
                    word: a + 276,
                    s: view([
                        -1.85,
                        1.98,
                        -1.2
                    ], [
                        -1.8,
                        1.95,
                        -3.0
                    ], 22),
                    dur: 30
                }
            ], [
                {
                    word: a + 306,
                    s: view([
                        -1.0,
                        1.9,
                        0.8
                    ], [
                        -1.8,
                        1.7,
                        -3.0
                    ], 34),
                    dur: 24
                }
            ], [
                {
                    word: a + 366,
                    s: view([
                        1.3,
                        1.4,
                        1.2
                    ], [
                        1.3,
                        1.1,
                        -3.0
                    ], 36),
                    cut: true
                }
            ], [
                {
                    word: a + 408,
                    s: view([
                        1.5,
                        1.2,
                        -0.4
                    ], [
                        1.6,
                        1.1,
                        -3.0
                    ], 30),
                    dur: 28
                }
            ], [
                {
                    word: a + 460,
                    s: view([
                        1.1,
                        1.25,
                        0.4
                    ], [
                        1.2,
                        1.1,
                        -3.0
                    ], 34),
                    dur: 36
                }
            ], [
                {
                    word: a + 500,
                    s: view([
                        1.25,
                        1.3,
                        1.4
                    ], [
                        1.25,
                        1.1,
                        -3.0
                    ], 38),
                    dur: 30
                }
            ])
    },
    {
        place: "bengkel",
        scene: "bengkel2",
        at: S(0),
        light: "day",
        sun: [
            35,
            50
        ],
        frames: 159,
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        1.0,
                        1.6,
                        3.6
                    ], [
                        0.7,
                        1.1,
                        -3.0
                    ], 46)
                }
            ], actBeats(a, BENGKEL2, {
                only: [
                    "mbah"
                ],
                dur: 24,
                after: 52,
                frames: {
                    mbah: {
                        hammer: {
                            lead: 0.4,
                            dist: 4.2,
                            fov: 44
                        }
                    }
                }
            }))
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1724;
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
