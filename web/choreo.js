import { beat } from "./timeline.js";
import { KAMU, F1, F2, F3 } from "./outfits.js";
import { PLACES, X } from "./plan.js";
export const ROLES = [
    "kamu"
];
function me(shot, x, z, list, extra = {}) {
    const a = PLACES[shot].a;
    return {
        id: "kamu",
        ...KAMU,
        position: [
            X(shot) - (shot === 10 ? 0 : 0.82),
            0,
            shot === 10 ? -0.7 : -0.32
        ],
        look: [
            X(shot),
            0.5
        ],
        startFace: "smile",
        nods: Array.from({
            length: 24
        }, (_, i)=>30 + i * 42),
        poses: list.map(([w, p])=>({
                at: beat(Math.max(8, w - a)),
                value: p
            })),
        faces: list.filter((l)=>l[2]).map(([w, , f])=>({
                word: Math.max(8, w - a),
                face: f
            })),
        ...extra
    };
}
const act = (shot, kind, from, to, shots)=>({
        kind,
        from: from - PLACES[shot].a,
        to: to - PLACES[shot].a,
        ...shots ? {
            shots: shots.map((s)=>s - PLACES[shot].a)
        } : {}
    });
export const SCENES = {
    rongsokan: [
        me(0, -0.85, -0.55, [
            [
                12,
                "present",
                "happy"
            ],
            [
                62,
                "celebrate",
                "proud"
            ],
            [
                100,
                "shrug",
                "confused"
            ],
            [
                186,
                "facepalm",
                "annoyed"
            ],
            [
                280,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(0, "throw", 140, 180, [
                    160
                ]),
                act(0, "hammer", 208, 268)
            ]
        })
    ],
    halaman: [
        me(1, -0.8, -0.65, [
            [
                310,
                "holdUp",
                "neutral"
            ],
            [
                370,
                "holdUp",
                "annoyed"
            ],
            [
                400,
                "armsUp",
                "shocked"
            ],
            [
                445,
                "think",
                "thinking"
            ],
            [
                530,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(1, "hammer", 455, 515)
            ]
        })
    ],
    rumput: [
        me(2, -0.95, -0.5, [
            [
                575,
                "offer",
                "smile"
            ],
            [
                620,
                "cower",
                "panic"
            ],
            [
                660,
                "think",
                "determined"
            ],
            [
                740,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(2, "hammer", 665, 725)
            ]
        })
    ],
    teras: [
        me(3, -0.95, -0.45, [
            [
                760,
                "think",
                "neutral"
            ],
            [
                875,
                "offer",
                "shocked"
            ],
            [
                890,
                "cower",
                "crying"
            ],
            [
                920,
                "holdUp",
                "thinking"
            ],
            [
                985,
                "present",
                "proud"
            ]
        ])
    ],
    bengkel: [
        me(4, -0.95, -0.45, [
            [
                1031,
                "lookDown",
                "sad"
            ],
            [
                1120,
                "offer",
                "determined"
            ],
            [
                1190,
                "bow",
                "neutral"
            ],
            [
                1271,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(4, "hammer", 1140, 1180),
                act(4, "carry", 1195, 1250)
            ]
        })
    ],
    lapangan: [
        me(5, -0.95, -0.45, [
            [
                1320,
                "offer",
                "neutral"
            ],
            [
                1400,
                "shrug",
                "confused"
            ],
            [
                1450,
                "think",
                "thinking"
            ],
            [
                1510,
                "point",
                "determined"
            ],
            [
                1575,
                "celebrate",
                "proud"
            ]
        ], {
            acts: [
                act(5, "hammer", 1455, 1500)
            ]
        })
    ],
    dapur: [
        me(6, -0.8, -0.8, [
            [
                1600,
                "offer",
                "neutral"
            ],
            [
                1680,
                "facepalm",
                "annoyed"
            ],
            [
                1760,
                "think",
                "determined"
            ],
            [
                1855,
                "present",
                "happy"
            ]
        ], {
            acts: [
                act(6, "hammer", 1775, 1835)
            ]
        })
    ],
    jalan: [
        me(7, -1.15, -0.35, [
            [
                1890,
                "offer",
                "panic"
            ],
            [
                2070,
                "think",
                "thinking"
            ],
            [
                2183,
                "celebrate",
                "happy"
            ]
        ], {
            acts: [
                act(7, "push", 1900, 2060),
                act(7, "hammer", 2100, 2160)
            ]
        }),
        ...[
            [
                F1,
                1.25,
                -0.3,
                "f1"
            ],
            [
                F2,
                -1.75,
                -0.85,
                "f2"
            ],
            [
                F3,
                1.85,
                -0.9,
                "f3"
            ]
        ].map(([w, x, z, id], i)=>({
                id,
                ...w,
                position: [
                    X(7) + x,
                    0,
                    z
                ],
                look: [
                    X(7),
                    0
                ],
                startFace: "determined",
                acts: [
                    {
                        kind: "push",
                        from: 6 + i * 4,
                        to: 200
                    }
                ],
                poses: [
                    {
                        at: 300,
                        value: "celebrate"
                    }
                ],
                faces: [
                    {
                        word: 190,
                        face: "happy"
                    }
                ]
            }))
    ],
    pesta: [
        me(8, -0.9, -0.55, [
            [
                2230,
                "holdUp",
                "annoyed"
            ],
            [
                2270,
                "offer",
                "panic"
            ],
            [
                2326,
                "think",
                "thinking"
            ],
            [
                2385,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(8, "hammer", 2300, 2360)
            ]
        })
    ],
    malam: [
        me(9, -0.95, -0.5, [
            [
                2410,
                "shrug",
                "confused"
            ],
            [
                2560,
                "facepalm",
                "sad"
            ],
            [
                2620,
                "think",
                "determined"
            ],
            [
                2680,
                "point",
                "smile"
            ],
            [
                2740,
                "lookUp",
                "starstruck"
            ],
            [
                2835,
                "offer",
                "panic"
            ],
            [
                2900,
                "offer",
                "smile"
            ],
            [
                2945,
                "present",
                "proud"
            ]
        ], {
            acts: [
                act(9, "hammer", 2630, 2675)
            ]
        })
    ],
    gudang: [
        me(10, 0, -0.7, [
            [
                PLACES[10].a + 14,
                "shrug",
                "shocked"
            ],
            [
                PLACES[10].a + 45,
                "point",
                "angry"
            ],
            [
                PLACES[10].a + 85,
                "handsOnHips",
                "determined"
            ]
        ], {
            look: [
                X(10),
                3
            ]
        })
    ]
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
