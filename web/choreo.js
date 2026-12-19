import { beat } from "./timeline.js";
import { turnTo } from "./character.js";
import { SINTA, IBU, DEWI, BUDI, REMPAH, KOKI } from "./outfits.js";
import { lidi, polong, uang } from "./storyprops.js";
export const ROLES = [
    "sinta",
    "ibu",
    "dewi",
    "budi",
    "rempah",
    "koki"
];
export const LANE = [
    {
        id: "sinta",
        ...SINTA,
        position: [
            -1.8,
            0,
            1.3
        ],
        walk: {
            from: [
                -1.8,
                1.3
            ],
            to: [
                0.9,
                1.3
            ],
            start: 0,
            end: 150
        },
        facing: Math.PI / 2,
        startFace: "sad",
        poses: [
            {
                at: 0,
                value: "lookDown"
            }
        ],
        faces: [
            {
                word: 60,
                face: "embarrassed"
            },
            {
                word: 110,
                face: "sad"
            }
        ]
    },
    {
        id: "dewi",
        ...DEWI,
        position: [
            -2.6,
            0,
            2.9
        ],
        walk: {
            from: [
                -2.6,
                2.9
            ],
            to: [
                4.0,
                5.3
            ],
            start: 6,
            end: 176
        },
        facing: Math.PI / 2,
        startFace: "happy",
        faces: [
            {
                word: 70,
                face: "happy"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            -3.2,
            0,
            3.5
        ],
        walk: {
            from: [
                -3.2,
                3.5
            ],
            to: [
                3.2,
                5.9
            ],
            start: 12,
            end: 178
        },
        facing: Math.PI / 2,
        startFace: "smile",
        faces: [
            {
                word: 80,
                face: "happy"
            }
        ]
    }
];
export const IBU_POS = [
    0,
    0,
    -3.95
];
export const GARDEN1 = [
    {
        id: "ibu",
        ...IBU,
        position: IBU_POS,
        facing: Math.PI,
        hold: [
            lidi()
        ],
        startFace: "determined",
        faces: [
            {
                word: 40,
                face: "determined"
            },
            {
                word: 110,
                face: "thinking"
            },
            {
                word: 150,
                face: "smile"
            },
            {
                word: 190,
                face: "determined"
            }
        ],
        acts: [
            {
                kind: "sweep",
                from: 24,
                to: 218,
                power: 0.35,
                rate: 1.5
            }
        ]
    }
];
const GATE_SINTA = [
    -2.6,
    1.2
];
export const GATE = [
    {
        id: "dewi",
        ...DEWI,
        position: [
            1.2,
            0,
            -0.4
        ],
        facing: turnTo([
            1.2,
            -0.4
        ], GATE_SINTA),
        startFace: "happy",
        poses: [
            {
                at: beat(38),
                value: "point"
            },
            {
                at: beat(120),
                value: "handsOnHips"
            },
            {
                at: beat(170),
                value: "point"
            }
        ],
        faces: [
            {
                word: 36,
                face: "happy"
            },
            {
                word: 125,
                face: "smug"
            }
        ]
    },
    {
        id: "budi",
        ...BUDI,
        position: [
            2.5,
            0,
            0.3
        ],
        facing: turnTo([
            2.5,
            0.3
        ], GATE_SINTA),
        startFace: "happy",
        poses: [
            {
                at: beat(60),
                value: "explain"
            },
            {
                at: beat(110),
                value: "clap"
            },
            {
                at: beat(175),
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 58,
                face: "happy"
            },
            {
                word: 150,
                face: "smug"
            }
        ]
    },
    {
        id: "sinta",
        ...SINTA,
        position: [
            GATE_SINTA[0],
            0,
            GATE_SINTA[1]
        ],
        facing: 0.8,
        walk: {
            from: GATE_SINTA,
            to: [
                -7.2,
                1.7
            ],
            start: 176,
            end: 232
        },
        startFace: "sad",
        poses: [
            {
                at: 0,
                value: "cower"
            },
            {
                at: beat(45),
                value: "lookDown"
            },
            {
                at: beat(85),
                value: "cower"
            },
            {
                at: beat(125),
                value: "lookDown"
            },
            {
                at: beat(165),
                value: "cower"
            },
            {
                at: beat(176),
                value: "lookDown"
            }
        ],
        faces: [
            {
                word: 30,
                face: "embarrassed"
            },
            {
                word: 75,
                face: "sad"
            },
            {
                word: 120,
                face: "embarrassed"
            },
            {
                word: 170,
                face: "sad"
            }
        ]
    }
];
export const MARKET = [
    {
        id: "rempah",
        ...REMPAH,
        position: [
            0.5,
            0,
            -1.25
        ],
        facing: 0,
        hold: [
            polong()
        ],
        startFace: "smile",
        poses: [
            {
                at: beat(60),
                value: "offer"
            },
            {
                at: beat(160),
                value: "present"
            }
        ],
        faces: [
            {
                word: 40,
                face: "smile"
            },
            {
                word: 118,
                face: "happy"
            }
        ],
        nods: [
            90,
            120
        ]
    },
    {
        id: "koki",
        ...KOKI,
        position: [
            -0.8,
            0,
            0.9
        ],
        facing: turnTo([
            -0.8,
            0.9
        ], [
            0.3,
            -0.9
        ]),
        hold: [
            uang()
        ],
        startFace: "smile",
        poses: [
            {
                at: beat(20),
                value: "explain"
            },
            {
                at: beat(54),
                value: "offer"
            },
            {
                at: beat(90),
                value: "idle"
            },
            {
                at: beat(120),
                value: "think"
            },
            {
                at: beat(152),
                value: "explain"
            },
            {
                at: beat(185),
                value: "present"
            }
        ],
        faces: [
            {
                word: 40,
                face: "smile"
            },
            {
                word: 100,
                face: "proud"
            },
            {
                word: 150,
                face: "thinking"
            },
            {
                word: 190,
                face: "smile"
            }
        ]
    }
];
export const FOREST = [];
export const GARDEN2 = [
    {
        id: "ibu",
        ...IBU,
        position: [
            -2.2,
            0,
            -3.95
        ],
        facing: Math.PI,
        hold: [
            lidi()
        ],
        startFace: "determined",
        acts: [
            {
                kind: "sweep",
                from: 0,
                to: 22,
                power: 0.35,
                rate: 1.5
            }
        ],
        poses: [
            {
                at: beat(60),
                value: "lookUp"
            },
            {
                at: beat(100),
                value: "idle"
            }
        ],
        faces: [
            {
                word: 50,
                face: "thinking"
            },
            {
                word: 75,
                face: "happy"
            },
            {
                word: 110,
                face: "proud"
            }
        ]
    }
];
export const GARDEN3 = [];
export const GARDEN4 = [
    {
        id: "ibu",
        ...IBU,
        position: IBU_POS,
        facing: Math.PI,
        hold: [
            lidi()
        ],
        startFace: "determined",
        acts: [
            {
                kind: "sweep",
                from: 0,
                to: 32,
                power: 0.3,
                rate: 1.4
            }
        ],
        poses: [
            {
                at: beat(44),
                value: "water"
            },
            {
                at: beat(80),
                value: "lookDown"
            },
            {
                at: beat(118),
                value: "water"
            },
            {
                at: beat(156),
                value: "lookDown"
            },
            {
                at: beat(192),
                value: "idle"
            }
        ],
        faces: [
            {
                word: 30,
                face: "determined"
            },
            {
                word: 100,
                face: "thinking"
            },
            {
                word: 150,
                face: "proud"
            },
            {
                word: 195,
                face: "smile"
            }
        ]
    }
];
export const KITCHEN = [
    {
        id: "koki",
        ...KOKI,
        position: [
            0.35,
            0,
            -2.45
        ],
        facing: 0.15,
        startFace: "smile",
        poses: [
            {
                at: beat(24),
                value: "offer"
            },
            {
                at: beat(70),
                value: "lookDown"
            },
            {
                at: beat(105),
                value: "shrug"
            }
        ],
        faces: [
            {
                word: 30,
                face: "smile"
            },
            {
                word: 75,
                face: "thinking"
            },
            {
                word: 105,
                face: "confused"
            }
        ]
    }
];
export const SCENES = {
    lane: LANE,
    garden1: GARDEN1,
    gate: GATE,
    market: MARKET,
    forest: FOREST,
    garden2: GARDEN2,
    garden3: GARDEN3,
    garden4: GARDEN4,
    kitchen: KITCHEN
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
