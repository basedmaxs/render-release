import { beat } from "./timeline.js";
import { KOMANDAN, ANTO, JOKO, SARI, DIKA, PAKTANI } from "./outfits.js";
import { torch, handCart } from "./props_story.js";
export const ROLES = [
    "komandan",
    "anto",
    "joko",
    "sari",
    "dika",
    "paktani"
];
export const LEN = {
    A: 228,
    B: 107,
    C: 285,
    D: 415,
    E: 230,
    F: 225,
    G: 268
};
const cyc = (list, from, to, step, off = 0)=>{
    const o = [];
    for(let f = from, i = off; f < to; f += step, i++)o.push([
        f,
        list[i % list.length]
    ]);
    return o;
};
const P = (list, from, to, step = 44, off = 0)=>cyc(list, from, to, step, off).map(([f, v])=>({
            at: f,
            value: v
        }));
const F = (list, from, to, step = 38, off = 0)=>cyc(list, from, to, step, off).map(([f, v])=>({
            word: f,
            face: v
        }));
export const A = [
    {
        id: "paktani",
        ...PAKTANI,
        position: [
            -1.6,
            0,
            -9
        ],
        facing: 0,
        hold: [
            handCart()
        ],
        startFace: "scared",
        walk: {
            from: [
                -1.6,
                -9
            ],
            to: [
                -1.4,
                -2.0
            ],
            start: 0,
            end: 228
        },
        acts: [
            {
                kind: "push",
                from: 0,
                to: 228
            }
        ],
        faces: F([
            "scared",
            "panic",
            "determined",
            "scared"
        ], 20, 228, 40)
    },
    {
        id: "sari",
        ...SARI,
        position: [
            0.9,
            0,
            -9
        ],
        facing: 0,
        startFace: "scared",
        poses: [
            {
                at: 30,
                value: "lookUp"
            },
            {
                at: 96,
                value: "cower"
            }
        ],
        walk: {
            from: [
                0.9,
                -9
            ],
            to: [
                0.7,
                3.0
            ],
            start: 140,
            end: 228
        },
        acts: [
            {
                kind: "run",
                from: 134,
                to: 228
            }
        ],
        faces: F([
            "scared",
            "panic",
            "scared",
            "panic"
        ], 16, 228, 36)
    },
    {
        id: "dika",
        ...DIKA,
        position: [
            -0.3,
            0,
            -8.4
        ],
        facing: 0,
        startFace: "scared",
        poses: [
            {
                at: 34,
                value: "lookUp"
            },
            {
                at: 100,
                value: "cower"
            }
        ],
        walk: {
            from: [
                -0.3,
                -8.4
            ],
            to: [
                -0.1,
                3.2
            ],
            start: 144,
            end: 228
        },
        acts: [
            {
                kind: "run",
                from: 138,
                to: 228
            }
        ],
        faces: F([
            "scared",
            "crying",
            "panic",
            "scared"
        ], 22, 228, 34)
    }
];
export const B = [
    {
        id: "paktani",
        ...PAKTANI,
        position: [
            2,
            0,
            -9
        ],
        facing: 0,
        startFace: "panic",
        walk: {
            from: [
                2,
                -9
            ],
            to: [
                0.4,
                3.0
            ],
            start: 0,
            end: 104
        },
        acts: [
            {
                kind: "run",
                from: 0,
                to: 104
            }
        ],
        faces: F([
            "panic",
            "scared",
            "panic"
        ], 10, 107, 34)
    }
];
export const C = [
    {
        id: "komandan",
        ...KOMANDAN,
        position: [
            4.0,
            0,
            1.4
        ],
        facing: -Math.PI / 2,
        startFace: "determined",
        hold: [
            torch(104)
        ],
        walk: {
            from: [
                4.0,
                1.4
            ],
            to: [
                -3.0,
                1.4
            ],
            start: 130,
            end: 262
        },
        poses: P([
            "think",
            "offer",
            "offer",
            "point",
            "offer"
        ], 24, 285, 46),
        faces: F([
            "determined",
            "annoyed",
            "determined",
            "angry"
        ], 28, 285, 52)
    },
    {
        id: "sari",
        ...SARI,
        position: [
            -1.4,
            0,
            5.2
        ],
        look: [
            3.0,
            1.4
        ],
        startFace: "scared",
        poses: P([
            "cower",
            "shrug",
            "cower",
            "lookDown"
        ], 14, 285, 50),
        faces: F([
            "scared",
            "shocked",
            "panic",
            "shocked"
        ], 14, 285, 40)
    },
    {
        id: "dika",
        ...DIKA,
        position: [
            -0.5,
            0,
            5.5
        ],
        look: [
            3.0,
            1.4
        ],
        startFace: "scared",
        poses: P([
            "cower",
            "lookUp",
            "cower"
        ], 20, 285, 56, 1),
        faces: F([
            "scared",
            "shocked",
            "crying"
        ], 20, 285, 44)
    },
    {
        id: "paktani",
        ...PAKTANI,
        position: [
            -3.0,
            0,
            4.8
        ],
        look: [
            3.0,
            1.4
        ],
        startFace: "confused",
        poses: P([
            "shrug",
            "think",
            "facepalm",
            "armsUp"
        ], 30, 285, 48),
        faces: F([
            "confused",
            "shocked",
            "angry",
            "shocked"
        ], 30, 285, 42)
    }
];
export const D = [
    {
        id: "komandan",
        ...KOMANDAN,
        position: [
            0.6,
            0,
            0
        ],
        facing: -Math.PI / 2,
        startFace: "determined",
        poses: [
            {
                at: 60,
                value: "holdUp"
            },
            {
                at: 118,
                value: "idle"
            },
            {
                at: 190,
                value: "handsOnHips"
            },
            {
                at: 262,
                value: "handsOnHips"
            },
            {
                at: 300,
                value: "idle"
            },
            {
                at: 352,
                value: "present"
            },
            {
                at: 392,
                value: "point"
            },
            {
                at: 408,
                value: "idle"
            }
        ],
        faces: [
            {
                word: 30,
                face: "shocked"
            },
            {
                word: 100,
                face: "annoyed"
            },
            {
                word: 160,
                face: "determined"
            },
            {
                word: 230,
                face: "determined"
            },
            {
                word: 300,
                face: "neutral"
            },
            {
                word: 346,
                face: "determined"
            },
            {
                word: 396,
                face: "proud"
            }
        ],
        talk: [
            [
                346,
                410
            ]
        ]
    },
    {
        id: "anto",
        ...ANTO,
        position: [
            -1.4,
            0,
            2.6
        ],
        facing: Math.PI / 2,
        startFace: "angry",
        walk: {
            from: [
                -1.4,
                2.6
            ],
            to: [
                -0.45,
                -0.1
            ],
            start: 0,
            end: 38
        },
        poses: [
            {
                at: 40,
                value: "offer"
            },
            {
                at: 100,
                value: "armsUp"
            },
            {
                at: 134,
                value: "point"
            },
            {
                at: 180,
                value: "armsUp"
            },
            {
                at: 230,
                value: "point"
            },
            {
                at: 290,
                value: "shrug"
            },
            {
                at: 350,
                value: "lookDown"
            }
        ],
        faces: [
            {
                word: 36,
                face: "angry"
            },
            {
                word: 120,
                face: "angry"
            },
            {
                word: 170,
                face: "annoyed"
            },
            {
                word: 240,
                face: "angry"
            },
            {
                word: 300,
                face: "confused"
            },
            {
                word: 360,
                face: "embarrassed"
            }
        ],
        talk: [
            [
                127,
                241
            ]
        ]
    },
    {
        id: "joko",
        ...JOKO,
        position: [
            -1.0,
            0,
            2.8
        ],
        facing: Math.PI / 2,
        startFace: "angry",
        walk: {
            from: [
                -1.0,
                2.8
            ],
            to: [
                -0.45,
                -0.8
            ],
            start: 2,
            end: 42
        },
        poses: [
            {
                at: 44,
                value: "offer"
            },
            {
                at: 104,
                value: "armsUp"
            },
            {
                at: 150,
                value: "point"
            },
            {
                at: 200,
                value: "armsUp"
            },
            {
                at: 250,
                value: "point"
            },
            {
                at: 292,
                value: "shrug"
            },
            {
                at: 352,
                value: "think"
            }
        ],
        faces: [
            {
                word: 38,
                face: "angry"
            },
            {
                word: 126,
                face: "angry"
            },
            {
                word: 184,
                face: "angry"
            },
            {
                word: 250,
                face: "annoyed"
            },
            {
                word: 300,
                face: "confused"
            },
            {
                word: 362,
                face: "thinking"
            }
        ]
    },
    {
        id: "sari",
        ...SARI,
        position: [
            2.8,
            0,
            3.5
        ],
        look: [
            0.2,
            -0.3
        ],
        startFace: "scared",
        poses: P([
            "cower",
            "shrug",
            "lookDown",
            "cower"
        ], 20, 415, 52),
        faces: F([
            "scared",
            "shocked",
            "panic",
            "scared"
        ], 24, 415, 44)
    },
    {
        id: "dika",
        ...DIKA,
        position: [
            3.6,
            0,
            3.7
        ],
        look: [
            0.2,
            -0.3
        ],
        startFace: "scared",
        poses: P([
            "cower",
            "lookUp",
            "cower"
        ], 30, 415, 58, 1),
        faces: F([
            "scared",
            "crying",
            "shocked"
        ], 30, 415, 46)
    },
    {
        id: "paktani",
        ...PAKTANI,
        position: [
            -3.0,
            0,
            3.6
        ],
        look: [
            0.2,
            -0.3
        ],
        startFace: "shocked",
        poses: P([
            "shrug",
            "think",
            "armsUp",
            "facepalm"
        ], 26, 415, 50),
        faces: F([
            "shocked",
            "confused",
            "scared",
            "thinking"
        ], 26, 415, 42)
    }
];
export const E = [
    {
        id: "komandan",
        ...KOMANDAN,
        position: [
            1.0,
            0,
            -1.0
        ],
        facing: Math.PI,
        startFace: "determined",
        poses: [
            {
                at: 8,
                value: "idle"
            },
            {
                at: 60,
                value: "point"
            },
            {
                at: 110,
                value: "lookUp"
            },
            {
                at: 160,
                value: "present"
            },
            {
                at: 205,
                value: "point"
            }
        ],
        faces: [
            {
                word: 6,
                face: "determined"
            },
            {
                word: 70,
                face: "thinking"
            },
            {
                word: 130,
                face: "determined"
            },
            {
                word: 190,
                face: "smug"
            }
        ]
    }
];
export const F_ = [
    {
        id: "komandan",
        ...KOMANDAN,
        position: [
            1.6,
            0,
            1.6
        ],
        facing: Math.PI - 0.35,
        startFace: "determined",
        poses: [
            {
                at: 20,
                value: "point"
            },
            {
                at: 80,
                value: "lookUp"
            },
            {
                at: 140,
                value: "handsOnHips"
            },
            {
                at: 200,
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 16,
                face: "determined"
            },
            {
                word: 70,
                face: "proud"
            },
            {
                word: 130,
                face: "smug"
            },
            {
                word: 190,
                face: "happy"
            }
        ]
    }
];
export const G = [
    {
        id: "komandan",
        ...KOMANDAN,
        position: [
            0.6,
            0,
            13.0
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "determined",
        poses: [
            {
                at: 18,
                value: "point"
            },
            {
                at: 60,
                value: "handsOnHips"
            },
            {
                at: 104,
                value: "pointUp"
            },
            {
                at: 150,
                value: "idle"
            },
            {
                at: 190,
                value: "handsOnHips"
            },
            {
                at: 240,
                value: "armsUp"
            }
        ],
        faces: [
            {
                word: 10,
                face: "determined"
            },
            {
                word: 70,
                face: "neutral"
            },
            {
                word: 120,
                face: "thinking"
            },
            {
                word: 180,
                face: "proud"
            },
            {
                word: 232,
                face: "happy"
            }
        ]
    },
    {
        id: "sari",
        ...SARI,
        position: [
            2.0,
            0,
            13.6
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "scared",
        poses: P([
            "cower",
            "lookDown",
            "idle",
            "armsUp"
        ], 10, 268, 56),
        faces: [
            {
                word: 10,
                face: "scared"
            },
            {
                word: 80,
                face: "shocked"
            },
            {
                word: 150,
                face: "scared"
            },
            {
                word: 232,
                face: "happy"
            }
        ]
    },
    {
        id: "dika",
        ...DIKA,
        position: [
            2.9,
            0,
            13.4
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "scared",
        poses: [
            {
                at: 20,
                value: "cower"
            },
            {
                at: 120,
                value: "lookUp"
            },
            {
                at: 200,
                value: "idle"
            },
            {
                at: 242,
                value: "jump"
            }
        ],
        faces: [
            {
                word: 10,
                face: "scared"
            },
            {
                word: 90,
                face: "shocked"
            },
            {
                word: 170,
                face: "starstruck"
            },
            {
                word: 232,
                face: "happy"
            }
        ]
    },
    {
        id: "paktani",
        ...PAKTANI,
        position: [
            -1.0,
            0,
            13.8
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "shocked",
        poses: P([
            "shrug",
            "think",
            "idle",
            "armsUp"
        ], 10, 268, 60),
        faces: [
            {
                word: 10,
                face: "shocked"
            },
            {
                word: 90,
                face: "confused"
            },
            {
                word: 170,
                face: "thinking"
            },
            {
                word: 232,
                face: "happy"
            }
        ]
    },
    {
        id: "anto",
        ...ANTO,
        position: [
            -2.2,
            0,
            13.2
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "embarrassed",
        poses: P([
            "lookDown",
            "idle",
            "think",
            "shrug"
        ], 10, 268, 62),
        faces: [
            {
                word: 10,
                face: "embarrassed"
            },
            {
                word: 100,
                face: "shocked"
            },
            {
                word: 180,
                face: "sad"
            },
            {
                word: 232,
                face: "smile"
            }
        ]
    },
    {
        id: "joko",
        ...JOKO,
        position: [
            -3.2,
            0,
            13.6
        ],
        look: [
            0,
            -30
        ],
        turn: 1.1,
        startFace: "embarrassed",
        poses: P([
            "facepalm",
            "idle",
            "lookDown",
            "shrug"
        ], 10, 268, 60),
        faces: [
            {
                word: 10,
                face: "embarrassed"
            },
            {
                word: 100,
                face: "shocked"
            },
            {
                word: 180,
                face: "sad"
            },
            {
                word: 232,
                face: "smile"
            }
        ]
    }
];
export const SCENES = {
    A,
    B,
    C,
    D,
    E,
    F: F_,
    G
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
void beat;
