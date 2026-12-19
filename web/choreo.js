import { beat } from "./timeline.js";
import { RENO, UJANG, SARI, NENEK, BOCAH } from "./outfits.js";
import { hammer } from "./actprops.js";
export const LEG = [
    0,
    154,
    252,
    650,
    759,
    1444,
    1553
];
const w = (abs, i)=>abs - LEG[i];
const KNOCK = Array.from({
    length: 8
}, (_, i)=>[
        {
            at: 12 + i * 8,
            value: "point"
        },
        {
            at: 16 + i * 8,
            value: "idle"
        }
    ]).flat();
export const GERBONG = [
    {
        id: "reno",
        ...RENO,
        position: [
            0.85,
            0,
            0
        ],
        facing: Math.PI / 2,
        startFace: "angry",
        turns: [
            {
                at: 78,
                facing: 0.25,
                dur: 14
            }
        ],
        poses: [
            ...KNOCK,
            {
                at: 84,
                value: "handsOnHips"
            },
            {
                at: beat(w(137, 0)),
                value: "holdUp"
            },
            {
                at: 150,
                value: "shrug"
            }
        ],
        faces: [
            {
                word: w(17, 0),
                face: "angry"
            },
            {
                word: w(72, 0),
                face: "annoyed"
            },
            {
                word: w(103, 0),
                face: "angry"
            },
            {
                word: w(137, 0),
                face: "shocked"
            }
        ]
    },
    {
        id: "bocah",
        ...BOCAH,
        position: [
            0.25,
            0,
            -3.4
        ],
        walk: {
            from: [
                0.25,
                -3.4
            ],
            to: [
                0.25,
                1.9
            ],
            start: 0,
            end: 64
        },
        facing: 0,
        startFace: "happy",
        poses: [
            {
                at: 74,
                value: "jump"
            },
            {
                at: 110,
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 70,
                face: "happy"
            },
            {
                word: 112,
                face: "starstruck"
            }
        ]
    },
    {
        id: "nenek",
        ...NENEK,
        position: [
            -1.1,
            0.06,
            -2.9
        ],
        facing: Math.PI / 2,
        startFace: "sleepy",
        poses: [
            {
                at: 2,
                value: "sit"
            }
        ],
        nods: [
            30,
            90,
            140
        ]
    }
];
export const RAPAT = [
    {
        id: "sari",
        ...SARI,
        position: [
            2.4,
            0,
            1.4
        ],
        walk: {
            from: [
                2.4,
                1.4
            ],
            to: [
                1.7,
                -0.9
            ],
            start: 4,
            end: 62
        },
        look: [
            -3.5,
            -0.6
        ],
        turn: 1.1,
        startFace: "annoyed",
        poses: [
            {
                at: 12,
                value: "holdUp"
            },
            {
                at: beat(w(199, 1)),
                value: "point"
            },
            {
                at: beat(w(221, 1)),
                value: "facepalm"
            },
            {
                at: 86,
                value: "handsOnHips"
            }
        ],
        faces: [
            {
                word: 14,
                face: "annoyed"
            },
            {
                word: w(199, 1),
                face: "confused"
            },
            {
                word: w(221, 1),
                face: "panic"
            },
            {
                word: 82,
                face: "angry"
            }
        ]
    }
];
export const PERON = [
    {
        id: "ujang",
        ...UJANG,
        position: [
            -5.4,
            0,
            1.95
        ],
        walk: {
            from: [
                -5.4,
                1.95
            ],
            to: [
                2.6,
                1.95
            ],
            start: 0,
            end: 200
        },
        startFace: "smile",
        turns: [
            {
                at: 210,
                facing: Math.PI,
                dur: 12
            }
        ],
        hold: [
            hammer()
        ],
        nods: [
            60,
            120,
            170
        ],
        acts: [
            {
                kind: "hammer",
                from: 214,
                to: 396,
                rate: 0.85,
                power: 0.85
            }
        ],
        poses: [
            {
                at: 40,
                value: "explain"
            },
            {
                at: 110,
                value: "idle"
            },
            {
                at: 180,
                value: "idle"
            }
        ],
        faces: [
            {
                word: 20,
                face: "smile"
            },
            {
                word: w(475, 2),
                face: "determined"
            }
        ]
    }
];
export const AULA = [
    {
        id: "nenek",
        ...NENEK,
        wear: {
            right: "fan"
        },
        position: [
            -10.1,
            0.06,
            5
        ],
        facing: Math.PI / 2,
        startFace: "sleepy",
        poses: [
            {
                at: 4,
                value: "sit"
            },
            {
                at: 36,
                value: "explain"
            },
            {
                at: 70,
                value: "idle"
            },
            {
                at: 100,
                value: "explain"
            }
        ],
        faces: [
            {
                word: 30,
                face: "annoyed"
            },
            {
                word: 88,
                face: "sleepy"
            }
        ]
    },
    {
        id: "bocah",
        ...BOCAH,
        position: [
            -8.2,
            0,
            3.2
        ],
        walk: {
            from: [
                -8.2,
                3.2
            ],
            to: [
                -8.2,
                8.4
            ],
            start: 0,
            end: 70
        },
        facing: Math.PI,
        look: [
            -10.1,
            5
        ],
        startFace: "sad",
        poses: [
            {
                at: 80,
                value: "shrug"
            },
            {
                at: 104,
                value: "lookDown"
            }
        ],
        faces: [
            {
                word: 78,
                face: "sad"
            }
        ]
    }
];
const BOG_A = LEG[4];
const strike = (abs)=>({
        kind: "hammer",
        from: w(abs, 4) - 17,
        to: w(abs, 4) + 17,
        rate: 0.9,
        power: 1.0
    });
export const BOGIE = [
    {
        id: "ujang",
        ...UJANG,
        position: [
            -3.8,
            0,
            1.95
        ],
        walk: {
            from: [
                -3.8,
                1.95
            ],
            to: [
                -0.7,
                1.95
            ],
            start: 0,
            end: 56
        },
        hold: [
            hammer()
        ],
        turns: [
            {
                at: 72,
                facing: Math.PI - 0.52,
                dur: 14
            }
        ],
        startFace: "smile",
        nods: [
            20,
            40
        ],
        acts: [
            strike(895),
            strike(1055)
        ],
        poses: [
            {
                at: 62,
                value: "lookDown"
            },
            {
                at: 100,
                value: "think"
            },
            {
                at: 160,
                value: "think"
            },
            {
                at: 232,
                value: "lookDown"
            },
            {
                at: 330,
                value: "point"
            },
            {
                at: 390,
                value: "think"
            },
            {
                at: 430,
                value: "lookDown"
            },
            {
                at: 470,
                value: "think"
            },
            {
                at: 520,
                value: "point"
            },
            {
                at: 560,
                value: "lookDown"
            },
            {
                at: 600,
                value: "point"
            },
            {
                at: 640,
                value: "armsUp"
            }
        ],
        faces: [
            {
                word: w(818, 4),
                face: "confused"
            },
            {
                word: w(881, 4),
                face: "thinking"
            },
            {
                word: w(1053, 4),
                face: "shocked"
            },
            {
                word: w(1271, 4),
                face: "determined"
            },
            {
                word: w(1423, 4),
                face: "scared"
            }
        ]
    }
];
export const DEPO = [
    {
        id: "ujang",
        ...UJANG,
        wear: {
            right: "lantern"
        },
        position: [
            -5.2,
            0,
            3.0
        ],
        facing: Math.PI - 0.3,
        startFace: "determined",
        poses: [
            {
                at: 10,
                value: "wave"
            },
            {
                at: 36,
                value: "point"
            },
            {
                at: 60,
                value: "wave"
            },
            {
                at: 88,
                value: "point"
            }
        ],
        faces: [
            {
                word: 40,
                face: "determined"
            }
        ]
    },
    {
        id: "nenek",
        ...NENEK,
        position: [
            -8.6,
            0,
            1.9
        ],
        walk: {
            from: [
                -8.6,
                1.9
            ],
            to: [
                -13.2,
                3.0
            ],
            start: 0,
            end: 104
        },
        startFace: "sleepy",
        faces: [
            {
                word: 40,
                face: "confused"
            }
        ]
    },
    {
        id: "bocah",
        ...BOCAH,
        position: [
            -9.6,
            0,
            1.9
        ],
        walk: {
            from: [
                -9.6,
                1.9
            ],
            to: [
                -15.5,
                3.6
            ],
            start: 10,
            end: 100
        },
        startFace: "happy",
        poses: [
            {
                at: 20,
                value: "wave"
            },
            {
                at: 60,
                value: "jump"
            }
        ],
        faces: [
            {
                word: 50,
                face: "happy"
            }
        ]
    }
];
export const GERBONG2 = [
    {
        id: "reno",
        ...RENO,
        position: [
            -1.1,
            0.06,
            2.9
        ],
        facing: Math.PI / 2,
        startFace: "shocked",
        poses: [
            {
                at: 4,
                value: "sit"
            },
            {
                at: beat(w(1661, 6)),
                value: "think"
            },
            {
                at: 130,
                value: "sit"
            },
            {
                at: 172,
                value: "facepalm"
            }
        ],
        faces: [
            {
                word: w(1567, 6),
                face: "shocked"
            },
            {
                word: w(1633, 6),
                face: "thinking"
            },
            {
                word: w(1693, 6),
                face: "scared"
            },
            {
                word: w(1709, 6),
                face: "sad"
            }
        ],
        nods: [
            w(1645, 6)
        ]
    },
    {
        id: "nenek",
        ...NENEK,
        wear: {
            right: "fan"
        },
        position: [
            1.1,
            0.06,
            3.6
        ],
        facing: -Math.PI / 2,
        startFace: "sleepy",
        poses: [
            {
                at: 4,
                value: "sit"
            },
            {
                at: 44,
                value: "explain"
            },
            {
                at: 90,
                value: "idle"
            },
            {
                at: 130,
                value: "explain"
            }
        ],
        faces: [
            {
                word: 60,
                face: "annoyed"
            }
        ]
    }
];
export const SCENES = {
    gerbong: GERBONG,
    rapat: RAPAT,
    peron: PERON,
    aula: AULA,
    bogie: BOGIE,
    depo: DEPO,
    gerbong2: GERBONG2
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
void BOG_A;
