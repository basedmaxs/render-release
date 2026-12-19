import { beat } from "./timeline.js";
import { BUDI, MBAH } from "./outfits.js";
import { hammer, shovel } from "./actprops.js";
import { parang } from "./parang.js";
export const ROLES = [
    "budi",
    "mbah"
];
export const TRUNK = [
    0,
    -3.2
];
export const ANVIL = [
    0.1,
    -3.0
];
export const STALK = [
    0,
    -3.0
];
export const BENGKEL1 = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            -0.7,
            0,
            -3.0
        ],
        facing: Math.PI / 2,
        startFace: "neutral",
        hold: [
            hammer({
                id: "hammer1"
            })
        ],
        acts: [
            {
                kind: "hammer",
                from: 0,
                to: 38,
                power: 0.8
            }
        ],
        poses: [
            {
                at: beat(72),
                value: "handsOnHips"
            }
        ],
        faces: [
            {
                word: 60,
                face: "smug"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            4.2,
            0,
            -5.2
        ],
        walk: {
            from: [
                4.2,
                -5.2
            ],
            to: [
                2.0,
                -2.6
            ],
            start: 0,
            end: 56
        },
        look: [
            0.1,
            -3.0
        ],
        turn: 1.2,
        startFace: "neutral",
        faces: [
            {
                word: 16,
                face: "annoyed"
            },
            {
                word: 46,
                face: "confused"
            },
            {
                word: 72,
                face: "thinking"
            }
        ],
        poses: [
            {
                at: beat(56),
                value: "handsOnHips"
            }
        ]
    }
];
export const LAHAN = [
    {
        id: "budi",
        ...BUDI,
        position: [
            0,
            0,
            -2.4
        ],
        facing: 1.25,
        startFace: "determined",
        hold: [
            shovel({
                id: "shovel1"
            })
        ],
        acts: [
            {
                kind: "dig",
                from: 0,
                to: 95,
                power: 1.1
            }
        ],
        faces: [
            {
                word: 40,
                face: "annoyed"
            },
            {
                word: 74,
                face: "sad"
            }
        ]
    }
];
export const TUNGKU = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            0.1,
            0,
            -1.55
        ],
        facing: Math.PI,
        startFace: "determined",
        hold: [
            parang("p_hot", 1, {
                from: 72,
                to: 141
            })
        ],
        walk: {
            from: [
                0.1,
                -1.55
            ],
            to: [
                2.3,
                0.2
            ],
            start: 86,
            end: 140
        },
        poses: [
            {
                at: beat(24),
                value: "lookDown"
            },
            {
                at: beat(76),
                value: "present"
            }
        ],
        faces: [
            {
                word: 66,
                face: "proud"
            },
            {
                word: 116,
                face: "smug"
            }
        ]
    }
];
export const PISANG1 = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            -2.6,
            0,
            -2.6
        ],
        walk: {
            from: [
                -2.6,
                -2.6
            ],
            to: [
                -1.3,
                -3.0
            ],
            start: 0,
            end: 27
        },
        facing: Math.PI / 2,
        startFace: "determined",
        hold: [
            parang("p_hot", 1, {
                from: 0,
                to: 54
            })
        ],
        nods: [
            96,
            124,
            152
        ],
        acts: [
            {
                kind: "hammer",
                from: 27,
                to: 66,
                power: 1.0
            }
        ],
        poses: [
            {
                at: beat(78),
                value: "handsOnHips"
            },
            {
                at: beat(104),
                value: "point"
            },
            {
                at: beat(132),
                value: "explain"
            },
            {
                at: beat(156),
                value: "handsOnHips"
            }
        ],
        faces: [
            {
                word: 70,
                face: "smug"
            },
            {
                word: 128,
                face: "proud"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            5,
            0,
            -1.2
        ],
        walk: {
            from: [
                5,
                -1.2
            ],
            to: [
                1.9,
                -2.0
            ],
            start: 36,
            end: 122
        },
        look: [
            0,
            -3.2
        ],
        turn: 1.2,
        startFace: "neutral",
        faces: [
            {
                word: 12,
                face: "thinking"
            },
            {
                word: 118,
                face: "shocked"
            },
            {
                word: 140,
                face: "angry"
            }
        ],
        poses: [
            {
                at: beat(20),
                value: "think"
            },
            {
                at: beat(126),
                value: "armsUp"
            },
            {
                at: beat(150),
                value: "handsOnHips"
            }
        ]
    }
];
export const BAK = [
    {
        id: "budi",
        ...BUDI,
        position: [
            -2.4,
            0,
            -2.0
        ],
        walk: {
            from: [
                -2.4,
                -2.0
            ],
            to: [
                -1.35,
                -2.65
            ],
            start: 0,
            end: 34
        },
        facing: Math.PI / 2,
        startFace: "thinking",
        hold: [
            parang("p_hotB", 1, {
                from: 26,
                to: 76
            })
        ],
        poses: [
            {
                at: beat(40),
                value: "holdUp"
            },
            {
                at: beat(66),
                value: "water"
            },
            {
                at: beat(120),
                value: "shrug"
            },
            {
                at: beat(170),
                value: "facepalm"
            }
        ],
        faces: [
            {
                word: 6,
                face: "thinking"
            },
            {
                word: 56,
                face: "determined"
            },
            {
                word: 118,
                face: "annoyed"
            },
            {
                word: 160,
                face: "confused"
            }
        ]
    }
];
export const PISANG2 = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            -1.3,
            0,
            -3.0
        ],
        facing: Math.PI / 2,
        startFace: "neutral",
        hold: [
            parang("p_cold", 0, {
                from: 106
            })
        ],
        poses: [
            {
                at: beat(66),
                value: "idle"
            },
            {
                at: beat(100),
                value: "armsUp"
            }
        ],
        faces: [
            {
                word: 80,
                face: "determined"
            },
            {
                word: 112,
                face: "smug"
            }
        ],
        walk: {
            from: [
                -1.3,
                -3.0
            ],
            to: [
                -2.7,
                -2.5
            ],
            start: 108,
            end: 130
        }
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            1.9,
            0,
            -2.0
        ],
        look: [
            -1.3,
            -3.0
        ],
        turn: 1.1,
        startFace: "angry",
        poses: [
            {
                at: beat(10),
                value: "shrug"
            },
            {
                at: beat(40),
                value: "point"
            },
            {
                at: beat(66),
                value: "armsUp"
            },
            {
                at: beat(100),
                value: "handsOnHips"
            }
        ],
        faces: [
            {
                word: 6,
                face: "annoyed"
            },
            {
                word: 38,
                face: "angry"
            },
            {
                word: 80,
                face: "confused"
            }
        ]
    }
];
export const BAMBU = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            -1.3,
            0,
            -3.0
        ],
        facing: Math.PI / 2,
        startFace: "determined",
        hold: [
            parang("p_cold", 0)
        ],
        acts: [
            {
                kind: "hammer",
                from: 25,
                to: 70,
                power: 1.15
            }
        ],
        nods: [
            120,
            150,
            175
        ],
        poses: [
            {
                at: beat(98),
                value: "holdUp"
            },
            {
                at: beat(132),
                value: "present"
            },
            {
                at: beat(160),
                value: "explain"
            }
        ],
        faces: [
            {
                word: 52,
                face: "proud"
            },
            {
                word: 100,
                face: "smug"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            2.2,
            0,
            -1.9
        ],
        look: [
            0,
            -3.0
        ],
        turn: 1.1,
        startFace: "confused",
        poses: [
            {
                at: beat(20),
                value: "think"
            },
            {
                at: beat(70),
                value: "armsUp"
            },
            {
                at: beat(126),
                value: "point"
            },
            {
                at: beat(160),
                value: "clap"
            }
        ],
        faces: [
            {
                word: 12,
                face: "confused"
            },
            {
                word: 62,
                face: "starstruck"
            },
            {
                word: 108,
                face: "shocked"
            },
            {
                word: 150,
                face: "happy"
            }
        ]
    }
];
export const BILAH = [];
export const BENGKEL2 = [
    {
        id: "mbah",
        ...MBAH,
        position: [
            -0.7,
            0,
            -3.0
        ],
        facing: Math.PI / 2,
        startFace: "proud",
        hold: [
            hammer({
                id: "hammer2"
            })
        ],
        acts: [
            {
                kind: "hammer",
                from: 38,
                to: 152,
                power: 0.95
            }
        ],
        faces: [
            {
                word: 20,
                face: "proud"
            },
            {
                word: 96,
                face: "smug"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            2.0,
            0,
            -2.6
        ],
        look: [
            0.1,
            -3.0
        ],
        turn: 1.2,
        startFace: "starstruck",
        nods: [
            20,
            60,
            100
        ],
        poses: [
            {
                at: beat(14),
                value: "point"
            },
            {
                at: beat(60),
                value: "explain"
            },
            {
                at: beat(122),
                value: "clap"
            }
        ],
        faces: [
            {
                word: 6,
                face: "starstruck"
            },
            {
                word: 56,
                face: "happy"
            },
            {
                word: 118,
                face: "proud"
            }
        ]
    }
];
export const SCENES = {
    bengkel1: BENGKEL1,
    lahan: LAHAN,
    tungku: TUNGKU,
    pisang1: PISANG1,
    bak: BAK,
    pisang2: PISANG2,
    bambu: BAMBU,
    bilah: BILAH,
    bengkel2: BENGKEL2
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
