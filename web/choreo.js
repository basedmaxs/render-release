import { beat } from "./timeline.js";
import { NADIA, IBU, PEMBELI } from "./outfits.js";
import { paddle, bowl, gulaBlock } from "./gprops.js";
import { crate } from "./actprops.js";
export const ROLES = [
    "nadia",
    "ibu",
    "pembeli"
];
export const POT = [
    0.4,
    -3.0
];
export const IBU_STIR = [
    -0.55,
    0,
    -3.0
];
export const DAPUR1 = [
    {
        id: "ibu",
        ...IBU,
        position: IBU_STIR,
        facing: Math.PI / 2,
        startFace: "determined",
        hold: [
            paddle()
        ],
        acts: [
            {
                kind: "sweep",
                from: 0,
                to: 335,
                rate: 0.95
            }
        ],
        faces: [
            {
                word: 215,
                face: "thinking"
            },
            {
                word: 300,
                face: "determined"
            }
        ]
    },
    {
        id: "nadia",
        ...NADIA,
        position: [
            2.0,
            0,
            -4.9
        ],
        walk: {
            from: [
                2.0,
                -4.9
            ],
            to: [
                2.3,
                -1.5
            ],
            start: 0,
            end: 72
        },
        look: POT,
        turn: 1.0,
        startFace: "scared",
        poses: [
            {
                at: beat(80),
                value: "cower"
            },
            {
                at: beat(210),
                value: "armsUp"
            },
            {
                at: beat(300),
                value: "facepalm"
            }
        ],
        faces: [
            {
                word: 76,
                face: "shocked"
            },
            {
                word: 140,
                face: "scared"
            },
            {
                word: 210,
                face: "panic"
            },
            {
                word: 300,
                face: "panic"
            }
        ],
        nods: [
            110
        ]
    }
];
export const KEBUN = [
    {
        id: "ibu",
        ...IBU,
        position: [
            0,
            0,
            1.25
        ],
        facing: Math.PI,
        startFace: "determined",
        acts: [
            {
                kind: "climb",
                from: 0,
                to: 74,
                rise: 4.4,
                rate: 0.9
            }
        ],
        faces: [
            {
                word: 22,
                face: "determined"
            },
            {
                word: 56,
                face: "thinking"
            }
        ]
    }
];
export const GUDANG = [
    {
        id: "ibu",
        ...IBU,
        position: [
            3.2,
            0,
            -1.2
        ],
        walk: {
            from: [
                3.2,
                -1.2
            ],
            to: [
                0.7,
                -2.3
            ],
            start: 0,
            end: 60
        },
        look: [
            -0.2,
            -3.2
        ],
        turn: 1.2,
        startFace: "determined",
        poses: [
            {
                at: beat(66),
                value: "lookDown"
            },
            {
                at: beat(100),
                value: "offer"
            }
        ],
        hold: [
            bowl({
                from: 98
            })
        ],
        acts: [
            {
                kind: "carry",
                from: 110,
                to: 160
            }
        ],
        faces: [
            {
                word: 30,
                face: "determined"
            },
            {
                word: 70,
                face: "thinking"
            },
            {
                word: 112,
                face: "smug"
            }
        ]
    }
];
export const DAPUR2 = [
    {
        id: "ibu",
        ...IBU,
        position: IBU_STIR,
        facing: Math.PI / 2,
        startFace: "determined",
        hold: [
            bowl({
                to: 30
            })
        ],
        acts: [
            {
                kind: "throw",
                from: 0,
                to: 50,
                shots: [
                    26
                ]
            }
        ],
        faces: [
            {
                word: 18,
                face: "determined"
            },
            {
                word: 34,
                face: "smug"
            }
        ]
    },
    {
        id: "nadia",
        ...NADIA,
        position: [
            2.5,
            0,
            -1.2
        ],
        look: POT,
        turn: 1.0,
        startFace: "panic",
        poses: [
            {
                at: beat(10),
                value: "cower"
            },
            {
                at: beat(34),
                value: "armsUp"
            }
        ],
        faces: [
            {
                word: 12,
                face: "scared"
            },
            {
                word: 34,
                face: "shocked"
            }
        ]
    }
];
export const HALAMAN = [
    {
        id: "nadia",
        ...NADIA,
        position: [
            0.2,
            0,
            -4.6
        ],
        facing: 0,
        startFace: "panic",
        walk: {
            from: [
                0.2,
                -4.6
            ],
            to: [
                0.5,
                -1.4
            ],
            start: 48,
            end: 125
        },
        talk: [
            [
                8,
                34
            ]
        ],
        poses: [
            {
                at: beat(14),
                value: "armsUp"
            },
            {
                at: beat(46),
                value: "cower"
            },
            {
                at: beat(100),
                value: "facepalm"
            },
            {
                at: beat(150),
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 8,
                face: "panic"
            },
            {
                word: 60,
                face: "scared"
            },
            {
                word: 104,
                face: "confused"
            },
            {
                word: 150,
                face: "sad"
            }
        ],
        nods: [
            90
        ]
    }
];
export const DAPUR3 = [
    {
        id: "ibu",
        ...IBU,
        position: IBU_STIR,
        facing: Math.PI / 2,
        startFace: "determined",
        hold: [
            paddle()
        ],
        acts: [
            {
                kind: "sweep",
                from: 0,
                to: 275,
                rate: 0.9
            }
        ],
        faces: [
            {
                word: 110,
                face: "smug"
            },
            {
                word: 200,
                face: "proud"
            }
        ]
    },
    {
        id: "nadia",
        ...NADIA,
        position: [
            3.9,
            0,
            1.0
        ],
        walk: {
            from: [
                3.9,
                1.0
            ],
            to: [
                2.2,
                -1.3
            ],
            start: 0,
            end: 70
        },
        look: POT,
        turn: 1.0,
        startFace: "scared",
        poses: [
            {
                at: beat(60),
                value: "cower"
            },
            {
                at: beat(122),
                value: "armsUp"
            },
            {
                at: beat(170),
                value: "clap"
            },
            {
                at: beat(235),
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 40,
                face: "scared"
            },
            {
                word: 112,
                face: "shocked"
            },
            {
                word: 138,
                face: "starstruck"
            },
            {
                word: 205,
                face: "happy"
            },
            {
                word: 245,
                face: "proud"
            }
        ],
        nods: [
            190
        ]
    }
];
export const CETAK = [
    {
        id: "ibu",
        ...IBU,
        wear: {
            ...IBU.wear,
            right: "ladle"
        },
        position: [
            -0.4,
            0,
            -2.9
        ],
        facing: 0,
        startFace: "determined",
        poses: [
            {
                at: beat(10),
                value: "holdUp"
            },
            {
                at: beat(34),
                value: "water"
            },
            {
                at: beat(56),
                value: "explain"
            },
            {
                at: beat(76),
                value: "present"
            },
            {
                at: beat(94),
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 24,
                face: "smile"
            },
            {
                word: 60,
                face: "proud"
            },
            {
                word: 90,
                face: "happy"
            }
        ],
        nods: [
            50,
            72
        ]
    },
    {
        id: "nadia",
        ...NADIA,
        position: [
            3.6,
            0,
            0.6
        ],
        walk: {
            from: [
                3.6,
                0.6
            ],
            to: [
                1.7,
                -0.6
            ],
            start: 0,
            end: 50
        },
        look: [
            1.2,
            -2.0
        ],
        turn: 1.1,
        startFace: "happy",
        poses: [
            {
                at: beat(60),
                value: "offer"
            },
            {
                at: beat(88),
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 40,
                face: "happy"
            },
            {
                word: 84,
                face: "proud"
            }
        ]
    }
];
export const LAPAK = [
    {
        id: "ibu",
        ...IBU,
        position: [
            -3.8,
            0,
            -1.5
        ],
        walk: {
            from: [
                -3.8,
                -1.5
            ],
            to: [
                0.0,
                -1.5
            ],
            start: 0,
            end: 70
        },
        facing: Math.PI / 2,
        startFace: "happy",
        hold: [
            crate({
                color: "#7b4521"
            })
        ],
        acts: [
            {
                kind: "carry",
                from: 0,
                to: 78
            }
        ],
        poses: [
            {
                at: beat(92),
                value: "present"
            }
        ],
        faces: [
            {
                word: 40,
                face: "proud"
            },
            {
                word: 90,
                face: "happy"
            }
        ]
    },
    {
        id: "nadia",
        ...NADIA,
        position: [
            1.5,
            0,
            -2.1
        ],
        facing: 0,
        startFace: "happy",
        hold: [
            gulaBlock({
                from: 38
            })
        ],
        poses: [
            {
                at: beat(44),
                value: "holdUp"
            },
            {
                at: beat(100),
                value: "celebrate"
            }
        ],
        faces: [
            {
                word: 36,
                face: "happy"
            },
            {
                word: 96,
                face: "proud"
            }
        ]
    },
    {
        id: "pembeli",
        ...PEMBELI,
        position: [
            5.4,
            0,
            0.6
        ],
        walk: {
            from: [
                5.6,
                0.4
            ],
            to: [
                3.4,
                0.3
            ],
            start: 8,
            end: 62
        },
        facing: Math.PI,
        startFace: "smile",
        poses: [
            {
                at: beat(78),
                value: "offer"
            },
            {
                at: beat(102),
                value: "wave"
            }
        ],
        faces: [
            {
                word: 70,
                face: "starstruck"
            },
            {
                word: 100,
                face: "happy"
            }
        ],
        nods: [
            84
        ]
    }
];
export const SCENES = {
    dapur1: DAPUR1,
    kebun: KEBUN,
    gudang: GUDANG,
    dapur2: DAPUR2,
    halaman: HALAMAN,
    dapur3: DAPUR3,
    mikro: [],
    cetak: CETAK,
    lapak: LAPAK
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
