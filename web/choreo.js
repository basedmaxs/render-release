import { beat } from "./timeline.js";
import { FAJAR, NEL, JURU, PEMBELI, PEDAGANG, CHEF } from "./outfits.js";
import { gaff, mallet, wire, knife, gavelProp } from "./fishprops.js";
export const ROLES = [
    "fajar",
    "nel",
    "juru",
    "b1",
    "b2",
    "pedagang",
    "chef"
];
export const WORK = [
    1.35,
    -0.7
];
export const DEK1 = [
    {
        id: "fajar",
        ...FAJAR,
        position: [
            -1.2,
            0,
            -0.4
        ],
        facing: Math.PI / 2,
        startFace: "neutral",
        walk: {
            from: [
                -1.2,
                -0.4
            ],
            to: [
                -0.7,
                0.8
            ],
            start: 0,
            end: 40
        },
        turns: [
            {
                at: 41,
                facing: -0.8,
                dur: 16
            },
            {
                at: 462,
                facing: 1.25,
                dur: 14
            }
        ],
        poses: [
            {
                at: beat(64),
                value: "cower"
            },
            {
                at: beat(125),
                value: "lookDown"
            },
            {
                at: beat(301),
                value: "cower"
            },
            {
                at: beat(468),
                value: "point"
            }
        ],
        faces: [
            {
                word: 27,
                face: "shocked"
            },
            {
                word: 64,
                face: "dizzy"
            },
            {
                word: 183,
                face: "scared"
            },
            {
                word: 301,
                face: "panic"
            },
            {
                word: 450,
                face: "angry"
            }
        ]
    },
    {
        id: "nel",
        ...NEL,
        position: [
            2.2,
            0,
            -1.0
        ],
        facing: -2.98,
        startFace: "determined",
        walk: {
            from: [
                2.2,
                -1.0
            ],
            to: WORK,
            start: 200,
            end: 228
        },
        turns: [
            {
                at: 240,
                facing: 0,
                dur: 12
            }
        ],
        hold: [
            gaff({
                from: 0,
                to: 206
            }),
            mallet({
                from: 228,
                to: 290
            }),
            wire({
                from: 292,
                to: 470
            })
        ],
        acts: [
            {
                kind: "push",
                from: 128,
                to: 204,
                power: 0.7
            },
            {
                kind: "hammer",
                from: 236,
                to: 282,
                power: 0.55
            },
            {
                kind: "push",
                from: 304,
                to: 436,
                power: 0.7
            }
        ],
        poses: [
            {
                at: beat(50),
                value: "point"
            },
            {
                at: beat(100),
                value: "idle"
            },
            {
                at: beat(445),
                value: "idle"
            }
        ],
        faces: [
            {
                word: 60,
                face: "smile"
            },
            {
                word: 150,
                face: "determined"
            },
            {
                word: 254,
                face: "determined"
            },
            {
                word: 440,
                face: "neutral"
            }
        ]
    }
];
export const LELANG = [
    {
        id: "juru",
        ...JURU,
        position: [
            0,
            0,
            -0.9
        ],
        facing: 0.1,
        startFace: "smug",
        hold: [
            gavelProp({
                from: 50,
                to: 100
            })
        ],
        acts: [
            {
                kind: "hammer",
                from: 66,
                to: 94,
                power: 0.5
            }
        ],
        poses: [
            {
                at: beat(5),
                value: "present"
            },
            {
                at: beat(40),
                value: "point"
            }
        ],
        faces: [
            {
                word: 60,
                face: "proud"
            }
        ]
    },
    {
        id: "b1",
        ...PEMBELI,
        position: [
            -1.5,
            0,
            0.9
        ],
        facing: 0.55,
        startFace: "thinking",
        poses: [
            {
                at: beat(26),
                value: "holdUp"
            },
            {
                at: beat(70),
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 26,
                face: "smile"
            },
            {
                word: 70,
                face: "happy"
            }
        ]
    },
    {
        id: "b2",
        who: PEMBELI.who,
        wear: {
            body: "#2c8f7b",
            hat: "beanie",
            hatColor: "#f2c14e",
            shades: false
        },
        position: [
            1.5,
            0,
            1.2
        ],
        facing: -0.5,
        startFace: "neutral",
        poses: [
            {
                at: beat(50),
                value: "holdUp"
            }
        ],
        faces: [
            {
                word: 50,
                face: "starstruck"
            }
        ]
    }
];
export const DEK2 = [
    {
        id: "nel",
        ...NEL,
        position: [
            1.35,
            0,
            -0.7
        ],
        look: [
            -0.9,
            1.0
        ],
        turn: 1.0,
        startFace: "smile",
        poses: [
            {
                at: beat(21),
                value: "explain"
            },
            {
                at: beat(68),
                value: "point"
            },
            {
                at: beat(105),
                value: "present"
            },
            {
                at: beat(147),
                value: "explain"
            },
            {
                at: beat(208),
                value: "point"
            }
        ],
        faces: [
            {
                word: 46,
                face: "smug"
            },
            {
                word: 105,
                face: "proud"
            },
            {
                word: 208,
                face: "determined"
            }
        ]
    },
    {
        id: "fajar",
        ...FAJAR,
        position: [
            -0.7,
            0,
            0.9
        ],
        look: [
            1.35,
            -0.7
        ],
        turn: 1.0,
        startFace: "angry",
        poses: [
            {
                at: beat(46),
                value: "think"
            },
            {
                at: beat(165),
                value: "lookUp"
            },
            {
                at: beat(226),
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 46,
                face: "confused"
            },
            {
                word: 147,
                face: "thinking"
            },
            {
                word: 208,
                face: "starstruck"
            }
        ]
    }
];
export const PASAR = [
    {
        id: "pedagang",
        ...PEDAGANG,
        position: [
            0.9,
            0,
            -0.7
        ],
        look: [
            -0.5,
            1.2
        ],
        turn: 1.0,
        startFace: "smile",
        poses: [
            {
                at: beat(14),
                value: "present"
            },
            {
                at: beat(40),
                value: "shrug"
            },
            {
                at: beat(72),
                value: "point"
            },
            {
                at: beat(100),
                value: "explain"
            },
            {
                at: beat(125),
                value: "wave"
            },
            {
                at: beat(150),
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 6,
                face: "smile"
            },
            {
                word: 61,
                face: "smug"
            },
            {
                word: 100,
                face: "confused"
            },
            {
                word: 130,
                face: "annoyed"
            }
        ]
    },
    {
        id: "fajar",
        ...FAJAR,
        position: [
            -0.5,
            0,
            0.9
        ],
        look: [
            0.9,
            -0.7
        ],
        turn: 1.0,
        startFace: "confused",
        poses: [
            {
                at: beat(38),
                value: "point"
            },
            {
                at: beat(95),
                value: "holdUp"
            },
            {
                at: beat(135),
                value: "cower"
            }
        ],
        faces: [
            {
                word: 38,
                face: "confused"
            },
            {
                word: 93,
                face: "annoyed"
            },
            {
                word: 135,
                face: "dizzy"
            }
        ]
    }
];
export const SUSHI = [
    {
        id: "chef",
        ...CHEF,
        position: [
            0,
            0,
            -0.9
        ],
        facing: 0.1,
        startFace: "proud",
        hold: [
            knife({
                from: 0,
                to: 122
            })
        ],
        acts: [
            {
                kind: "hammer",
                from: 6,
                to: 72,
                power: 0.4
            }
        ],
        poses: [
            {
                at: beat(73),
                value: "present"
            }
        ],
        faces: [
            {
                word: 61,
                face: "happy"
            }
        ]
    }
];
export const SCENES = {
    dek1: DEK1,
    lelang: LELANG,
    dek2: DEK2,
    siang: [],
    dalam1: [],
    pasar: PASAR,
    dalam2: [],
    sushi: SUSHI
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
