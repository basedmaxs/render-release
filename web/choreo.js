import { actor, Track } from "./action.js";
const BLK = [
    -2.4,
    3.0
], FIRE = [
    2.0,
    2.4
], TIP = [
    1.7,
    2.4
], BOTTLE = [
    -5.2,
    5.2
], POST = [
    0.0,
    -4.0
];
const BAG0 = [
    -1.2,
    3.4
], PAM_AT = [
    3.3,
    3.6
];
const S = {};
S.s1 = [
    actor("bagas", BAG0, {
        face: BLK,
        expr: "stern"
    }).act(null, 25, {
        hammer: true,
        face: BLK,
        expr: "squint",
        rate: 1.5
    }).act(null, 25, {
        hammer: true,
        face: BLK,
        expr: "stern",
        rate: 1.7
    }).act(null, 25, {
        hammer: true,
        face: BLK,
        expr: "squint",
        rate: 1.6
    }).walk([
        -1.5,
        3.7
    ], {
        speed: 0.9,
        expr: "nervous"
    })
];
S.s2 = [
    actor("bagas", [
        -1.5,
        3.7
    ], {
        face: BLK,
        expr: "nervous"
    }).act("reach", 32, {
        face: BLK,
        expr: "nervous",
        shape: "outback"
    }).act("shrug", 32, {
        face: BLK,
        expr: "stern",
        rate: 1.6
    }).act("point", 31, {
        face: BLK,
        item: "tool",
        expr: "squint",
        shape: "jab",
        rate: 1.8
    })
];
S.s3 = [
    actor("bagas", [
        -1.5,
        3.7
    ], {
        face: BLK,
        expr: "stern"
    }).act(null, 26, {
        hammer: true,
        face: BLK,
        expr: "stern",
        rate: 1.6
    }).act("handsUp", 40, {
        face: PAM_AT,
        expr: "shock",
        hops: 1,
        rate: 2.2
    }).act("point", 58, {
        face: PAM_AT,
        expr: "shock",
        shape: "jab",
        rate: 1.2
    }),
    actor("paman", [
        -0.4,
        4.6
    ], {
        dir: [
            1,
            0
        ],
        expr: "deadpan"
    }).walk(PAM_AT, {
        carry: "broom",
        speed: 1.35,
        expr: "deadpan",
        via: [
            [
                1.2,
                4.2
            ]
        ]
    }).act("lean", 20, {
        face: FIRE,
        expr: "deadpan"
    })
];
S.s4 = [
    actor("paman", PAM_AT, {
        face: FIRE,
        expr: "deadpan"
    }).act("swing", 37, {
        item: "tool",
        face: FIRE,
        expr: "deadpan",
        rate: 1.8
    }).act("swing", 37, {
        item: "broom",
        face: FIRE,
        expr: "deadpan",
        rate: 1.6
    }).act("swing", 37, {
        item: "tool",
        face: FIRE,
        expr: "deadpan",
        rate: 1.8
    }),
    actor("bagas", [
        -0.6,
        3.9
    ], {
        face: FIRE,
        expr: "shock"
    }).walk([
        0.7,
        4.0
    ], {
        speed: 0.95,
        expr: "shock"
    }).act("handsUp", 45, {
        face: FIRE,
        expr: "shock",
        rate: 2.0
    })
];
S.s5 = [
    actor("paman", PAM_AT, {
        face: FIRE,
        expr: "deadpan"
    }).act("swing", 42, {
        item: "broom",
        face: FIRE,
        expr: "deadpan",
        rate: 1.5
    }).act("reach", 41, {
        item: "tool",
        face: FIRE,
        expr: "deadpan",
        shape: "outback"
    }).act("swing", 42, {
        item: "broom",
        face: FIRE,
        expr: "deadpan",
        rate: 1.5
    }),
    actor("bagas", [
        0.9,
        4.0
    ], {
        face: FIRE,
        expr: "shock"
    }).act(null, 40, {
        wave: true,
        face: FIRE,
        expr: "squint",
        rate: 3.0
    }).act("handsUp", 42, {
        face: FIRE,
        expr: "shock",
        hops: 1,
        rate: 2.2
    }).act("point", 43, {
        face: TIP,
        expr: "squint",
        shape: "jab",
        rate: 1.8
    })
];
S.s6 = [
    actor("bagas", [
        -1.7,
        3.8
    ], {
        face: "cam",
        expr: "squint"
    }).act("point", 28, {
        item: "tool",
        face: "cam",
        expr: "squint",
        shape: "jab",
        rate: 2.6
    }).act("handsUp", 28, {
        face: "cam",
        expr: "shock",
        rate: 3.0
    })
];
S.s7 = [
    actor("bagas", [
        -1.4,
        3.6
    ], {
        face: PAM_AT,
        expr: "squint"
    }).walk([
        1.2,
        3.9
    ], {
        speed: 1.7,
        expr: "squint"
    }).act("point", 49, {
        face: TIP,
        expr: "squint",
        shape: "jab",
        rate: 2.2
    }),
    actor("paman", PAM_AT, {
        face: FIRE,
        expr: "deadpan"
    }).act("swing", 33, {
        item: "broom",
        face: FIRE,
        expr: "deadpan",
        rate: 1.4
    }).act("reach", 33, {
        item: "tool",
        face: FIRE,
        expr: "deadpan",
        shape: "outback"
    }).act("swing", 32, {
        item: "broom",
        face: FIRE,
        expr: "deadpan",
        rate: 1.4
    })
];
S.s8 = [
    actor("paman", PAM_AT, {
        face: [
            1.5,
            3.9
        ],
        expr: "deadpan"
    }).act("shrug", 22, {
        face: [
            1.5,
            3.9
        ],
        expr: "deadpan",
        rate: 1.6
    }).act("toFace", 24, {
        face: [
            1.5,
            3.9
        ],
        expr: "deadpan",
        rate: 1.4,
        shape: "pulse"
    }).act("point", 24, {
        face: TIP,
        expr: "deadpan",
        shape: "jab",
        rate: 1.6
    }),
    actor("bagas", [
        1.6,
        4.0
    ], {
        face: PAM_AT,
        expr: "squint"
    }).act("handsUp", 70, {
        face: PAM_AT,
        expr: "squint",
        rate: 2.4
    })
];
S.s9 = [
    actor("paman", [
        3.1,
        3.5
    ], {
        face: TIP,
        expr: "deadpan"
    }).act("reach", 30, {
        face: TIP,
        expr: "deadpan",
        shape: "outback"
    }).act("swing", 59, {
        face: TIP,
        expr: "deadpan",
        rate: 3.2
    }),
    actor("bagas", [
        1.4,
        4.1
    ], {
        face: TIP,
        expr: "nervous"
    }).act("shrug", 45, {
        face: TIP,
        expr: "nervous",
        rate: 1.2
    }).act("reach", 44, {
        face: TIP,
        expr: "shock",
        shape: "outback"
    })
];
S.s10 = [
    actor("bagas", [
        1.4,
        4.1
    ], {
        face: TIP,
        expr: "shock"
    }).act("point", 36, {
        face: TIP,
        expr: "shock",
        shape: "jab",
        rate: 2.0
    }),
    actor("paman", [
        3.1,
        3.5
    ], {
        face: TIP,
        expr: "deadpan"
    }).act("point", 36, {
        face: TIP,
        expr: "smug",
        shape: "jab",
        rate: 1.6
    })
];
for (const k of [
    11,
    12,
    13,
    14
])S["s" + k] = [];
S.s15 = [
    actor("paman", [
        -4.3,
        3.9
    ], {
        face: BOTTLE,
        expr: "deadpan"
    }).act("point", 40, {
        face: BOTTLE,
        expr: "smug",
        shape: "jab",
        rate: 1.5
    }).act("shrug", 40, {
        face: BOTTLE,
        expr: "smug",
        rate: 1.3
    }).act("cross", 20, {
        face: BOTTLE,
        expr: "smug"
    }).act("point", 21, {
        face: BOTTLE,
        expr: "smug",
        shape: "jab",
        rate: 1.6
    }),
    actor("bagas", [
        -6.1,
        3.9
    ], {
        face: BOTTLE,
        expr: "nervous"
    }).act("reach", 40, {
        face: BOTTLE,
        expr: "nervous",
        shape: "outback"
    }).act("shrug", 40, {
        face: BOTTLE,
        expr: "relief",
        rate: 1.2
    }).act("handsUp", 41, {
        face: BOTTLE,
        expr: "grin",
        rate: 1.8
    })
];
S.s16 = [
    actor("bagas", [
        0.6,
        -3.4
    ], {
        face: POST,
        expr: "grin"
    }).act("reach", 91, {
        item: "tool",
        face: POST,
        expr: "grin",
        shape: "ping",
        rate: 1.8,
        lo: 0.4,
        hi: 1
    }),
    actor("paman", [
        -0.6,
        -3.4
    ], {
        face: POST,
        expr: "deadpan"
    }).act(null, 30, {
        hammer: true,
        face: POST,
        expr: "deadpan",
        rate: 1.6
    }).act(null, 30, {
        hammer: true,
        face: POST,
        expr: "deadpan",
        rate: 1.8
    }).act(null, 31, {
        hammer: true,
        face: POST,
        expr: "smile_closed",
        rate: 1.6
    })
];
S.s17 = [
    actor("bagas", [
        0.6,
        -2.6
    ], {
        face: [
            0,
            -6
        ],
        expr: "grin"
    }).act("handsUp", 53, {
        face: [
            0,
            -6
        ],
        expr: "laugh",
        hops: 2,
        hopH: 0.1,
        rate: 2.4
    }).act("clap", 53, {
        face: [
            0,
            -6
        ],
        expr: "laugh"
    }),
    actor("paman", [
        1.8,
        -2.4
    ], {
        face: [
            0,
            -6
        ],
        expr: "smile_closed"
    }).act("point", 30, {
        face: [
            0,
            -6
        ],
        expr: "smile_closed",
        shape: "jab",
        rate: 1.2
    }).act("shrug", 38, {
        face: [
            0,
            -6
        ],
        expr: "smile",
        rate: 1.3
    }).act("point", 38, {
        face: [
            0,
            -6
        ],
        expr: "smile_closed",
        shape: "jab",
        rate: 1.2
    })
];
export const SCENES = S;
export const sceneOfShot = (s)=>`s${s.id}`;
export const ROLES = [
    "bagas",
    "paman"
];
