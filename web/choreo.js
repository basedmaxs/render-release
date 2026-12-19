import { HENDRA, KAKAK, PENJUAL, KULI, TETANGGA } from "./outfits.js";
import { hammer, crate } from "./actprops.js";
export const ROLES = [
    "hendra",
    "kakak",
    "penjual",
    "kuli",
    "tetangga"
];
export const BANK = [
    {
        id: "hendra",
        ...HENDRA,
        position: [
            -1.2,
            0,
            -2.3
        ],
        walk: {
            from: [
                -1.2,
                -2.3
            ],
            to: [
                0.4,
                0.9
            ],
            start: 0,
            end: 48
        },
        facing: 0.3,
        turns: [
            {
                at: 64,
                facing: 0.35,
                dur: 12
            }
        ],
        startFace: "angry",
        energy: 1.35,
        poses: [
            {
                at: 72,
                value: "armsUp"
            },
            {
                at: 100,
                value: "handsOnHips"
            }
        ],
        faces: [
            {
                word: 56,
                face: "angry"
            },
            {
                word: 90,
                face: "annoyed"
            }
        ]
    }
];
export const YARD = [
    {
        id: "kakak",
        ...KAKAK,
        position: [
            -0.55,
            0,
            0.4
        ],
        look: [
            0.55,
            0.4
        ],
        startFace: "neutral",
        nods: [
            60,
            112
        ],
        poses: [
            {
                at: 16,
                value: "offer"
            },
            {
                at: 60,
                value: "think"
            },
            {
                at: 104,
                value: "present"
            }
        ],
        faces: [
            {
                word: 14,
                face: "determined"
            },
            {
                word: 100,
                face: "proud"
            }
        ]
    },
    {
        id: "penjual",
        ...PENJUAL,
        position: [
            0.55,
            0,
            0.4
        ],
        look: [
            -0.55,
            0.4
        ],
        startFace: "happy",
        nods: [
            30,
            70
        ],
        poses: [
            {
                at: 24,
                value: "offer"
            },
            {
                at: 70,
                value: "present"
            },
            {
                at: 120,
                value: "clap"
            }
        ],
        faces: [
            {
                word: 22,
                face: "smug"
            },
            {
                word: 100,
                face: "happy"
            }
        ]
    },
    {
        id: "kuli",
        ...KULI,
        position: [
            2.6,
            0,
            -1.2
        ],
        facing: -Math.PI / 2,
        startFace: "determined",
        acts: [
            {
                kind: "push",
                from: 56,
                to: 150
            }
        ],
        faces: [
            {
                word: 90,
                face: "happy"
            }
        ]
    }
];
export const JETTY = [
    {
        id: "kuli",
        ...KULI,
        position: [
            1.05,
            0,
            -3.3
        ],
        facing: Math.PI / 2,
        startFace: "determined",
        acts: [
            {
                kind: "push",
                from: 104,
                to: 224
            }
        ],
        poses: [
            {
                at: 30,
                value: "lookDown"
            },
            {
                at: 72,
                value: "think"
            },
            {
                at: 244,
                value: "shrug"
            },
            {
                at: 288,
                value: "holdUp"
            },
            {
                at: 332,
                value: "idle"
            }
        ],
        faces: [
            {
                word: 30,
                face: "thinking"
            },
            {
                word: 200,
                face: "neutral"
            },
            {
                word: 236,
                face: "annoyed"
            },
            {
                word: 296,
                face: "neutral"
            }
        ]
    },
    {
        id: "kakak",
        ...KAKAK,
        position: [
            -0.6,
            0,
            -1.3
        ],
        facing: Math.PI / 2,
        startFace: "neutral",
        poses: [
            {
                at: 30,
                value: "think"
            },
            {
                at: 250,
                value: "idle"
            },
            {
                at: 330,
                value: "lookDown"
            }
        ],
        faces: [
            {
                word: 20,
                face: "thinking"
            },
            {
                word: 245,
                face: "neutral"
            },
            {
                word: 300,
                face: "sad"
            }
        ]
    },
    {
        id: "hendra",
        ...HENDRA,
        position: [
            0.4,
            0,
            5.2
        ],
        startFace: "angry",
        energy: 1.3,
        walk: {
            from: [
                0.4,
                5.2
            ],
            to: [
                0.7,
                1.1
            ],
            start: 196,
            end: 238
        },
        look: [
            -0.6,
            -1.3
        ],
        poses: [
            {
                at: 14,
                value: "handsOnHips"
            },
            {
                at: 252,
                value: "point"
            },
            {
                at: 296,
                value: "armsUp"
            },
            {
                at: 338,
                value: "point"
            }
        ],
        faces: [
            {
                word: 10,
                face: "angry"
            },
            {
                word: 240,
                face: "angry"
            },
            {
                word: 300,
                face: "shocked"
            }
        ]
    }
];
export const VILLAGE = [
    {
        id: "kakak",
        ...KAKAK,
        position: [
            -1.6,
            0,
            2.0
        ],
        facing: 0.3,
        turns: [
            {
                at: 62,
                facing: 1.0,
                dur: 14
            }
        ],
        startFace: "neutral",
        nods: [
            40,
            112,
            172
        ],
        poses: [
            {
                at: 22,
                value: "idle"
            },
            {
                at: 42,
                value: "think"
            },
            {
                at: 62,
                value: "point"
            },
            {
                at: 98,
                value: "point"
            },
            {
                at: 124,
                value: "present"
            },
            {
                at: 152,
                value: "point"
            },
            {
                at: 178,
                value: "shrug"
            },
            {
                at: 204,
                value: "idle"
            },
            {
                at: 228,
                value: "think"
            }
        ],
        faces: [
            {
                word: 20,
                face: "neutral"
            },
            {
                word: 72,
                face: "determined"
            },
            {
                word: 150,
                face: "smug"
            },
            {
                word: 205,
                face: "sad"
            }
        ]
    },
    {
        id: "tetangga",
        ...TETANGGA,
        position: [
            3.7,
            0,
            -0.3
        ],
        look: [
            4.5,
            -1.8
        ],
        turn: 1.0,
        startFace: "sad",
        hold: [
            hammer()
        ],
        acts: [
            {
                kind: "hammer",
                from: 92,
                to: 215
            }
        ],
        poses: [
            {
                at: 20,
                value: "shrug"
            },
            {
                at: 48,
                value: "lookDown"
            },
            {
                at: 76,
                value: "think"
            },
            {
                at: 232,
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 10,
                face: "sad"
            },
            {
                word: 50,
                face: "confused"
            },
            {
                word: 130,
                face: "sad"
            },
            {
                word: 190,
                face: "embarrassed"
            }
        ]
    }
];
export const RIVERBED = [];
export const BOATYARD = [
    {
        id: "kuli",
        ...KULI,
        position: [
            -6,
            0,
            -1.0
        ],
        walk: {
            from: [
                -6,
                -1.0
            ],
            to: [
                -3.4,
                -3.6
            ],
            start: 0,
            end: 70
        },
        hold: [
            crate()
        ],
        startFace: "determined",
        acts: [
            {
                kind: "carry",
                from: 0,
                to: 80
            }
        ],
        facing: 0.6,
        poses: [
            {
                at: 112,
                value: "wave"
            }
        ],
        faces: [
            {
                word: 100,
                face: "happy"
            }
        ]
    },
    {
        id: "kakak",
        ...KAKAK,
        position: [
            1.3,
            0,
            -0.1
        ],
        look: [
            0.4,
            -1.8
        ],
        turn: 1.0,
        startFace: "determined",
        hold: [
            hammer()
        ],
        acts: [
            {
                kind: "hammer",
                from: 140,
                to: 236
            }
        ],
        poses: [
            {
                at: 60,
                value: "present"
            }
        ],
        faces: [
            {
                word: 60,
                face: "proud"
            },
            {
                word: 180,
                face: "proud"
            }
        ]
    }
];
export const SEA = [];
export const SCENES = {
    bank: BANK,
    yard: YARD,
    jetty: JETTY,
    village: VILLAGE,
    riverbed: RIVERBED,
    boatyard: BOATYARD,
    sea: SEA
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
