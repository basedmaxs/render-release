

import { buildTake } from "./onetake.js";
import { mergeBeats, figure, follow, front } from "./followcam.js";
import { LANE, GARDEN1, GATE } from "./choreo.js";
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
export const HERO = [
    0.35,
    1.3,
    -4.85
];
export const LEGS = [
    {
        place: "lane",
        scene: "lane",
        at: S(0),
        light: "day",
        sun: [
            200,
            38
        ],
        cover: 0.55,
        frames: 181,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        approach: "Dewi and Budi walk along the lane toward the lens and past Sinta",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.6,
                        2.0,
                        12.5
                    ], [
                        0.3,
                        1.0,
                        2.0
                    ], 56)
                },
                {
                    word: a + 52,
                    s: follow(figure(LANE[0], a), {
                        rel: -80,
                        dist: 3.6,
                        h: 1.05,
                        fov: 40,
                        lookH: 0.85,
                        lead: 0.2,
                        by: "face"
                    }),
                    dur: 44
                },
                {
                    word: a + 100,
                    s: follow(figure(LANE[0], a), {
                        rel: -35,
                        dist: 2.5,
                        h: 1.1,
                        fov: 34,
                        lookH: 1.0,
                        by: "face"
                    }),
                    dur: 30
                }
            ]
    },
    {
        place: "garden",
        scene: "garden1",
        at: S(1),
        light: "golden",
        sun: [
            100,
            6
        ],
        cover: 0.5,
        frames: 222,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -3.2,
                        1.7,
                        -0.9
                    ], [
                        0.1,
                        1.15,
                        -4.4
                    ], 50)
                },
                {
                    word: a + 40,
                    s: follow(figure(GARDEN1[0], a), {
                        rel: 85,
                        dist: 3.4,
                        h: 1.3,
                        fov: 38,
                        lookH: 1.0,
                        by: "face"
                    }),
                    dur: 40
                },
                {
                    word: a + 117,
                    s: view([
                        -3.0,
                        1.4,
                        -4.15
                    ], [
                        0.2,
                        1.25,
                        -4.3
                    ], 38),
                    dur: 36
                },
                {
                    word: a + 187,
                    s: view([
                        -2.0,
                        1.35,
                        -4.0
                    ], [
                        0.15,
                        1.25,
                        -4.3
                    ], 38),
                    dur: 34
                }
            ]
    },
    {
        place: "gate",
        scene: "gate",
        at: S(2),
        light: "day",
        sun: [
            210,
            45
        ],
        cover: 0.55,
        frames: 233,
        link: {
            kind: "trigger",
            frames: 16,
            speed: 4.5,
            color: "#8fa8a2"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.5,
                        1.5,
                        7.0
                    ], [
                        0.0,
                        1.0,
                        0.3
                    ], 44)
                },
                {
                    word: a + 30,
                    s: view([
                        4.4,
                        1.3,
                        3.6
                    ], [
                        1.8,
                        1.2,
                        -0.1
                    ], 38),
                    dur: 36
                },
                {
                    word: a + 76,
                    s: front(figure(GATE[0], a), {
                        dist: 2.0,
                        h: 1.4,
                        fov: 32,
                        spread: 20,
                        lookH: 1.3
                    }),
                    dur: 24
                },
                {
                    word: a + 127,
                    s: view([
                        0.4,
                        1.3,
                        2.7
                    ], [
                        2.4,
                        1.1,
                        0.3
                    ], 34),
                    dur: 24
                },
                {
                    word: a + 182,
                    s: follow(figure(GATE[2], a), {
                        rel: 150,
                        dist: 3.2,
                        h: 1.0,
                        fov: 36,
                        lookH: 0.85,
                        lead: 0.5,
                        by: "heading"
                    }),
                    dur: 30
                }
            ]
    },
    {
        place: "market",
        scene: "market",
        at: S(3),
        light: "day",
        sun: [
            190,
            50
        ],
        cover: 0.55,
        frames: 228,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.0,
                        1.75,
                        5.4
                    ], [
                        0.0,
                        1.15,
                        -0.7
                    ], 48)
                },
                {
                    word: a + 34,
                    s: view([
                        0.1,
                        1.45,
                        3.3
                    ], [
                        0.05,
                        1.15,
                        -0.2
                    ], 40),
                    dur: 26
                },
                {
                    word: a + 124,
                    s: view([
                        0.2,
                        1.6,
                        3.4
                    ], [
                        0.2,
                        1.45,
                        -2.0
                    ], 36),
                    dur: 30
                },
                {
                    word: a + 178,
                    s: view([
                        -1.2,
                        2.1,
                        5.8
                    ], [
                        0.2,
                        1.2,
                        -0.9
                    ], 46),
                    dur: 30
                }
            ]
    },
    {
        place: "forest",
        scene: "forest",
        at: S(4),
        light: "day",
        sun: [
            150,
            58
        ],
        cover: 0.62,
        fog: 1.6,
        frames: 146,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.0,
                        1.7,
                        6.2
                    ], [
                        0.2,
                        2.0,
                        -7.0
                    ], 54)
                },
                {
                    word: a + 77,
                    s: view([
                        1.7,
                        1.75,
                        -0.3
                    ], [
                        0.4,
                        1.55,
                        -2.3
                    ], 28),
                    dur: 30
                }
            ]
    },
    {
        place: "garden",
        scene: "garden2",
        at: S(1),
        light: "golden",
        sun: [
            100,
            6
        ],
        cover: 0.5,
        frames: 140,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        2.8,
                        1.7,
                        -0.4
                    ], [
                        -1.3,
                        1.3,
                        -4.8
                    ], 56)
                },
                {
                    word: a + 56,
                    s: view([
                        1.2,
                        1.4,
                        -3.3
                    ], [
                        0.35,
                        1.3,
                        -4.8
                    ], 28),
                    dur: 30
                },
                {
                    word: a + 95,
                    s: view([
                        0.9,
                        1.38,
                        -4.0
                    ], [
                        0.32,
                        1.3,
                        -4.85
                    ], 22),
                    dur: 30
                }
            ]
    },
    {
        place: "garden",
        scene: "garden3",
        at: S(1),
        light: "day",
        sun: [
            170,
            72
        ],
        cover: 0.4,
        frames: 112,
        link: {
            kind: "whip"
        },
        job: "ACTION",
        jump: "the sky link is time passing: dawn to noon, the same flower",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -1.3,
                        1.45,
                        -3.4
                    ], [
                        0.35,
                        1.3,
                        -4.8
                    ], 28)
                },
                {
                    word: a + 58,
                    s: view([
                        0.7,
                        1.34,
                        -4.2
                    ], [
                        0.33,
                        1.27,
                        -4.85
                    ], 18),
                    dur: 30
                }
            ]
    },
    {
        place: "garden",
        scene: "garden4",
        at: S(1),
        light: "day",
        sun: [
            110,
            26
        ],
        cover: 0.5,
        frames: 214,
        link: {
            kind: "trigger",
            frames: 16,
            speed: 4.5,
            color: "#9a7650"
        },
        job: "MECHANISM",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        -3.0,
                        1.6,
                        -0.8
                    ], [
                        0.1,
                        1.2,
                        -4.4
                    ], 48)
                },
                {
                    word: a + 51,
                    s: view([
                        0.46,
                        1.34,
                        -4.3
                    ], [
                        0.35,
                        1.3,
                        -4.85
                    ], 22),
                    dur: 22
                },
                {
                    word: a + 128,
                    s: view([
                        0.72,
                        1.3,
                        -4.45
                    ], [
                        0.34,
                        1.28,
                        -4.85
                    ], 20),
                    dur: 30
                }
            ]
    },
    {
        place: "kitchen",
        scene: "kitchen",
        at: S(5),
        light: "indoor",
        sun: [
            200,
            30
        ],
        frames: 151,
        job: "PAYOFF",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.8,
                        1.45,
                        3.2
                    ], [
                        0.1,
                        1.1,
                        -0.9
                    ], 40)
                },
                {
                    word: a + 68,
                    s: view([
                        -0.2,
                        1.3,
                        1.4
                    ], [
                        -0.5,
                        1.15,
                        -1.45
                    ], 26),
                    dur: 24
                },
                {
                    word: a + 94,
                    s: view([
                        0.0,
                        1.9,
                        5.2
                    ], [
                        0.0,
                        1.35,
                        -2.0
                    ], 50),
                    dur: 30
                }
            ]
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1627;
if (TAKE.TOTAL !== TOTAL) throw new Error(`story.ts: TOTAL ${TOTAL} != the legs add up to ${TAKE.TOTAL}`);
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, mergeBeats };
