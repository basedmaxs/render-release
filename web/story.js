

import { buildTake } from "./onetake.js";
import { actBeats, talkBeats, mergeBeats, figure, follow, front } from "./followcam.js";
import { A, B, C, D, E, F_, G, LEN } from "./choreo.js";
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
        place: "kampung",
        scene: "A",
        at: S(0),
        light: "golden",
        sun: [
            100,
            8
        ],
        cover: 0.4,
        fog: 2.2,
        frames: LEN.A,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        0,
                        1.6,
                        9
                    ], [
                        0,
                        3.8,
                        -9
                    ], 58)
                }
            ], actBeats(a, A, {
                only: [
                    "paktani"
                ],
                after: 50,
                dur: 50
            }), actBeats(a, A, {
                only: [
                    "sari"
                ],
                after: 134,
                dur: 36
            }))
    },
    {
        place: "hutan",
        scene: "B",
        at: S(1),
        light: "golden",
        sun: [
            110,
            10
        ],
        cover: 0.35,
        fog: 2.6,
        frames: LEN.B,
        link: {
            kind: "whip"
        },
        job: "ESTABLISH",
        beats: (a)=>[
                {
                    word: a,
                    s: view([
                        0.6,
                        1.7,
                        10
                    ], [
                        0,
                        3.8,
                        -24
                    ], 56)
                }
            ]
    },
    {
        place: "batas",
        scene: "C",
        at: S(2),
        light: "golden",
        sun: [
            95,
            8
        ],
        cover: 0.4,
        fog: 2.0,
        frames: LEN.C,
        link: {
            kind: "trigger",
            dir: 1,
            color: "#3d170c",
            speed: 5,
            width: 1.0
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        -3.5,
                        1.7,
                        9.0
                    ], [
                        1.5,
                        1.2,
                        0.5
                    ], 50)
                }
            ], [
                {
                    word: a + 95,
                    s: follow(figure(who(C, "komandan"), a), {
                        rel: 35,
                        dist: 2.7,
                        h: 1.5,
                        fov: 34,
                        lookH: 1.4,
                        by: "face"
                    }),
                    dur: 30
                }
            ], [
                {
                    word: a + 150,
                    s: follow(figure(who(C, "komandan"), a), {
                        rel: 90,
                        dist: 3.6,
                        h: 1.25,
                        fov: 42,
                        lookH: 0.85,
                        lead: 0.2,
                        by: "face"
                    }),
                    dur: 30
                }
            ], [
                {
                    word: a + 245,
                    s: front(figure(who(C, "sari"), a), {
                        dist: 2.5,
                        h: 1.5,
                        fov: 34,
                        spread: 15
                    }),
                    dur: 24
                }
            ])
    },
    {
        place: "parit",
        scene: "D",
        at: S(3),
        light: "golden",
        sun: [
            100,
            8
        ],
        cover: 0.4,
        fog: 2.0,
        frames: LEN.D,
        link: {
            kind: "sky"
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        2.0,
                        1.55,
                        6.6
                    ], [
                        0.1,
                        1.2,
                        0.0
                    ], 48)
                }
            ], [
                {
                    word: a + 30,
                    s: view([
                        2.6,
                        1.5,
                        2.8
                    ], [
                        0.1,
                        1.3,
                        -0.1
                    ], 36),
                    dur: 24
                }
            ], talkBeats(a, D, {
                dist: 3.2,
                fov: 32,
                spread: 30
            }), [
                {
                    word: a + 255,
                    s: front(figure(who(D, "komandan"), a), {
                        dist: 2.8,
                        h: 1.55,
                        fov: 34,
                        spread: 30
                    }),
                    dur: 26
                }
            ])
    },
    {
        place: "hutan",
        scene: "E",
        at: S(1),
        light: "golden",
        sun: [
            105,
            6
        ],
        cover: 0.3,
        fog: 3.2,
        frames: LEN.E,
        link: {
            kind: "whip"
        },
        job: "MECHANISM",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        1.3,
                        1.7,
                        2.4
                    ], [
                        1.0,
                        2.4,
                        -22
                    ], 62)
                }
            ], [
                {
                    word: a + 115,
                    s: view([
                        1.5,
                        1.6,
                        2.0
                    ], [
                        1.0,
                        3.0,
                        -24
                    ], 54),
                    dur: 40
                }
            ], [
                {
                    word: a + 170,
                    s: view([
                        -3.0,
                        1.5,
                        -6
                    ], [
                        0,
                        3.2,
                        -32
                    ], 56),
                    dur: 44
                }
            ])
    },
    {
        place: "semak",
        scene: "F",
        at: S(4),
        light: "golden",
        sun: [
            100,
            8
        ],
        cover: 0.4,
        fog: 2.0,
        frames: LEN.F,
        link: {
            kind: "trigger",
            dir: -1,
            color: "#3d170c",
            speed: 5,
            width: 1.0
        },
        job: "ACTION",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        3.8,
                        1.6,
                        5.6
                    ], [
                        -0.6,
                        1.2,
                        -5
                    ], 46)
                }
            ], [
                {
                    word: a + 70,
                    s: view([
                        6.5,
                        2.6,
                        7.5
                    ], [
                        -2,
                        1.3,
                        -16
                    ], 50),
                    dur: 40
                }
            ], [
                {
                    word: a + 150,
                    s: view([
                        4,
                        5.5,
                        10
                    ], [
                        -3,
                        0.5,
                        -26
                    ], 54),
                    dur: 44
                }
            ])
    },
    {
        place: "abu",
        scene: "G",
        at: S(5),
        light: "golden",
        sun: [
            95,
            6
        ],
        cover: 0.35,
        fog: 1.8,
        frames: LEN.G,
        job: "PAYOFF",
        beats: (a)=>mergeBeats([
                {
                    word: a,
                    s: view([
                        5.5,
                        1.8,
                        17.5
                    ], [
                        -1,
                        2.4,
                        -10
                    ], 50)
                }
            ], [
                {
                    word: a + 150,
                    s: view([
                        6.5,
                        2.6,
                        19.5
                    ], [
                        -1.5,
                        3.0,
                        -16
                    ], 54),
                    dur: 70
                }
            ])
    }
];
void E;
void F_;
void G;
void B;
export const TAKE = buildTake(LEGS);
export const SHOTS = TAKE.SHOTS;
export const TOTAL = 1758;
if (TAKE.TOTAL !== TOTAL) throw new Error(`story.ts: TOTAL is ${TOTAL} but the legs add up to ${TAKE.TOTAL}`);
export const MODES = [
    ...TAKE.MODES
];
export const camAt = TAKE.camAt;
export const layersAt = TAKE.layersAt;
export const skyAt = TAKE.skyAt;
export const shotAt = (f)=>SHOTS[TAKE.idOfFrame(f)];
export { figure, follow };
