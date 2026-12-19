

import { buildTake } from "./onetake.js";
import { actBeats, mergeBeats, figure, follow } from "./followcam.js";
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
export const LEG_A = {
    dek1: 0,
    lelang: 492,
    dek2: 592,
    siang: 826,
    dalam1: 950,
    pasar: 1080,
    dalam2: 1243,
    sushi: 1560
};
export const LEGS = [
    {
        place: "dek-pagi",
        scene: "dek1",
        at: S(0),
        light: "golden",
        sun: [
            55,
            11
        ],
        cover: 0.45,
        frames: 492,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.5,
                        1.9,
                        6.2
                    ], [
                        0.6,
                        1.1,
                        -0.4
                    ], 54)
                },
                {
                    word: a + 70,
                    s: view([
                        -0.5,
                        1.6,
                        3.5
                    ], [
                        -0.7,
                        1.4,
                        0.8
                    ], 38),
                    dur: 45
                },
                {
                    word: a + 136,
                    s: view([
                        0.3,
                        1.7,
                        6.2
                    ], [
                        1.1,
                        1.0,
                        -1.2
                    ], 50),
                    dur: 50
                },
                {
                    word: a + 208,
                    s: view([
                        1.7,
                        1.35,
                        3.4
                    ], [
                        1.35,
                        0.6,
                        -0.2
                    ], 44),
                    dur: 40
                },
                {
                    word: a + 295,
                    s: view([
                        1.3,
                        1.8,
                        3.3
                    ], [
                        1.1,
                        0.7,
                        -0.2
                    ], 48),
                    dur: 40
                },
                {
                    word: a + 440,
                    s: view([
                        0.1,
                        1.8,
                        6.0
                    ], [
                        0.3,
                        1.2,
                        0.2
                    ], 48),
                    dur: 44
                }
            ])
    },
    {
        place: "lelang-ikan",
        scene: "lelang",
        at: S(1),
        light: "day",
        sun: [
            35,
            48
        ],
        frames: 100,
        link: {
            kind: "whip",
            dir: 1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0,
                        2.3,
                        8.5
                    ], [
                        0,
                        1.2,
                        -0.8
                    ], 54)
                },
                {
                    word: a + 50,
                    s: view([
                        0.0,
                        1.6,
                        3.9
                    ], [
                        0,
                        1.2,
                        -0.5
                    ], 40),
                    dur: 40
                }
            ])
    },
    {
        place: "dek-pagi",
        scene: "dek2",
        at: S(0),
        light: "golden",
        sun: [
            55,
            11
        ],
        cover: 0.45,
        frames: 234,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.3,
                        1.9,
                        6.4
                    ], [
                        0.3,
                        1.1,
                        0.0
                    ], 52)
                },
                {
                    word: a + 100,
                    s: view([
                        1.2,
                        1.6,
                        3.0
                    ], [
                        1.35,
                        1.3,
                        -0.7
                    ], 38),
                    dur: 45
                },
                {
                    word: a + 200,
                    s: view([
                        -0.5,
                        1.6,
                        3.3
                    ], [
                        -0.7,
                        1.4,
                        0.9
                    ], 38),
                    dur: 45
                }
            ])
    },
    {
        place: "dek-siang",
        scene: "siang",
        at: S(2),
        light: "day",
        sun: [
            20,
            72
        ],
        cover: 0.35,
        frames: 124,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        2.4,
                        1.8,
                        5.8
                    ], [
                        0,
                        0.4,
                        0
                    ], 50)
                },
                {
                    word: a + 70,
                    s: view([
                        -1.5,
                        0.9,
                        2.8
                    ], [
                        0,
                        0.3,
                        0
                    ], 44),
                    dur: 40
                }
            ])
    },
    {
        place: "dalam-ikan",
        scene: "dalam1",
        at: S(3),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 130,
        link: {
            kind: "whip",
            dir: 1
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0,
                        0.8,
                        7.0
                    ], [
                        0,
                        0,
                        0
                    ], 54)
                },
                {
                    word: a + 60,
                    s: view([
                        0.8,
                        0.5,
                        5.0
                    ], [
                        -0.2,
                        0,
                        0
                    ], 46),
                    dur: 45
                }
            ])
    },
    {
        place: "pasar-ikan",
        scene: "pasar",
        at: S(4),
        light: "day",
        sun: [
            25,
            52
        ],
        frames: 163,
        link: {
            kind: "whip",
            dir: -1
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.2,
                        2.1,
                        8.0
                    ], [
                        0,
                        1.1,
                        -0.4
                    ], 54)
                },
                {
                    word: a + 30,
                    s: view([
                        0.4,
                        1.3,
                        3.8
                    ], [
                        0.3,
                        0.8,
                        -0.4
                    ], 44),
                    dur: 40
                },
                {
                    word: a + 125,
                    s: view([
                        -0.3,
                        1.55,
                        3.5
                    ], [
                        -0.5,
                        1.4,
                        0.9
                    ], 38),
                    dur: 40
                }
            ])
    },
    {
        place: "dalam-ikan",
        scene: "dalam2",
        at: S(3),
        light: "indoor",
        sun: [
            200,
            40
        ],
        frames: 317,
        link: {
            kind: "whip",
            dir: 1
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.2,
                        0.3,
                        7.4
                    ], [
                        0,
                        0,
                        0
                    ], 52)
                },
                {
                    word: a + 70,
                    s: view([
                        1.4,
                        0.4,
                        4.8
                    ], [
                        0.8,
                        0,
                        0
                    ], 44),
                    dur: 45
                },
                {
                    word: a + 160,
                    s: view([
                        -1.2,
                        0.5,
                        5.2
                    ], [
                        -0.4,
                        0,
                        0
                    ], 44),
                    dur: 45
                },
                {
                    word: a + 240,
                    s: view([
                        0.0,
                        0.6,
                        4.4
                    ], [
                        0,
                        0,
                        0
                    ], 42),
                    dur: 45
                }
            ])
    },
    {
        place: "dapur-sushi",
        scene: "sushi",
        at: S(5),
        light: "indoor",
        sun: [
            30,
            40
        ],
        frames: 122,
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0.2,
                        1.9,
                        6.8
                    ], [
                        0,
                        1.0,
                        -0.4
                    ], 52)
                },
                {
                    word: a + 30,
                    s: view([
                        0.1,
                        1.5,
                        3.2
                    ], [
                        0,
                        1.0,
                        -0.9
                    ], 40),
                    dur: 45
                }
            ])
    }
];
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1682;
if (TOTAL !== TAKE.TOTAL) throw new Error(`TOTAL ${TOTAL} does not match the legs (${TAKE.TOTAL})`);
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow, actBeats };
