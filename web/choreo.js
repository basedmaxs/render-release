import { actor, Track } from "./action.js";
const EDGE = (z)=>[
        -12.4,
        z
    ];
const RK = 0.68, AY = 0.85, TA = 0.82, TB = 0.78;
const S1 = [
    actor("raka", [
        -10.6,
        -1.8
    ], {
        scale: RK,
        face: EDGE(-5.2),
        expr: "stern"
    }).act("swing", 26, {
        item: "tool",
        face: EDGE(-3.5),
        expr: "stern",
        shape: "ping",
        rate: 1.4
    }).act("swing", 18, {
        item: "tool",
        face: EDGE(-3.5),
        expr: "shock",
        shape: "jab",
        rate: 2.4,
        hops: 1,
        hopH: 0.05
    }).act("shrug", 37, {
        face: EDGE(-5.2),
        expr: "dazed",
        rate: 1.2
    }),
    actor("ayah", EDGE(-5.4), {
        scale: AY,
        face: [
            -13.6,
            -5.4
        ],
        expr: "neutral"
    }).act("reach", 30, {
        face: [
            -13.6,
            -5.4
        ],
        rate: 1.0
    }).walk(EDGE(-6.4), {
        speed: 0.7
    }).act("reach", 25, {
        face: [
            -13.6,
            -6.4
        ],
        rate: 1.0
    })
];
const S2 = [
    actor("raka", [
        -18.0,
        -2.2
    ], {
        scale: RK,
        face: [
            -20.2,
            -2.2
        ],
        expr: "stern"
    }).act("reach", 18, {
        item: "paper",
        face: [
            -20.2,
            -2.2
        ],
        expr: "stern",
        shape: "jab",
        rate: 2.0
    }).act("shrug", 27, {
        item: "paper",
        face: [
            -20.2,
            -2.2
        ],
        expr: "nervous",
        rate: 1.6
    })
];
const S3 = [
    actor("ayah", EDGE(-3.4), {
        scale: AY,
        face: [
            -13.6,
            -4.2
        ],
        expr: "neutral"
    }).act("reach", 20, {
        face: [
            -13.6,
            -4.2
        ],
        shape: "jab",
        rate: 2.2
    }).act("reach", 22, {
        face: [
            -13.6,
            -4.2
        ],
        shape: "outback",
        rate: 2.0
    })
];
const S4 = [
    actor("ayah", EDGE(-4.5), {
        scale: AY,
        face: [
            -13.6,
            -5.0
        ],
        expr: "neutral"
    }).act("reach", 18, {
        face: [
            -13.6,
            -5.0
        ],
        rate: 1.6
    }).walk(EDGE(-6.4), {
        speed: 0.9
    }).act("reach", 22, {
        face: [
            -13.6,
            -6.4
        ],
        rate: 1.6
    }).walk(EDGE(-8.2), {
        speed: 0.9
    }),
    actor("raka", [
        -10.4,
        -3.8
    ], {
        scale: RK,
        face: EDGE(-6.0),
        expr: "stern"
    }).act("shrug", 30, {
        face: EDGE(-6.0),
        expr: "stern",
        rate: 1.5
    }).act("point", 45, {
        face: EDGE(-6.5),
        expr: "nervous",
        shape: "jab",
        rate: 1.4
    })
];
const S5 = [
    actor("ayah", EDGE(-8.2), {
        scale: AY,
        face: [
            -13.6,
            -9.4
        ],
        expr: "neutral"
    }).walk(EDGE(-9.0), {
        speed: 1.2,
        carry: "box",
        expr: "neutral"
    }).act("reach", 17, {
        item: "box",
        face: [
            -13.6,
            -9.6
        ],
        shape: "jab",
        rate: 2.2
    })
];
const S6 = [
    actor("ayah", EDGE(-9.4), {
        scale: AY,
        face: [
            -13.6,
            -9.8
        ],
        expr: "neutral"
    }).act("swing", 30, {
        item: "tool",
        face: [
            -13.6,
            -9.8
        ],
        shape: "ping",
        rate: 1.6
    }).act("reach", 30, {
        face: [
            -13.6,
            -10.2
        ],
        rate: 1.5
    }).act("swing", 30, {
        item: "mug",
        face: [
            -13.6,
            -10.2
        ],
        shape: "ping",
        rate: 1.3
    }),
    actor("raka", [
        -10.4,
        -6.0
    ], {
        scale: RK,
        face: EDGE(-9.4),
        expr: "nervous"
    }).act("toFace", 45, {
        face: EDGE(-9.4),
        expr: "nervous",
        shape: "pulse",
        rate: 2.2
    }).act("shrug", 45, {
        face: EDGE(-9.4),
        expr: "dazed",
        rate: 1.6
    })
];
const S7 = [
    actor("tetA", [
        -11.2,
        -2.0
    ], {
        scale: TA,
        expr: "neutral"
    }).walk([
        -11.2,
        -4.2
    ], {
        speed: 1.1,
        gesture: "point",
        expr: "grin"
    }),
    actor("ayah", EDGE(-9.4), {
        scale: AY,
        face: [
            -13.6,
            -10.2
        ],
        expr: "neutral"
    }).act("reach", 31, {
        face: [
            -13.6,
            -10.2
        ],
        shape: "jab",
        rate: 2.0
    }).act("reach", 32, {
        face: [
            -13.6,
            -10.2
        ],
        shape: "outback",
        rate: 2.0
    }),
    actor("raka", [
        -10.4,
        -5.0
    ], {
        scale: RK,
        face: [
            -8.2,
            -2.0
        ],
        expr: "dazed"
    }).act("shrug", 63, {
        face: [
            -8.2,
            -2.0
        ],
        expr: "dazed",
        rate: 1.2
    })
];
const S8 = [
    actor("raka", [
        -10.4,
        -5.0
    ], {
        scale: RK,
        face: EDGE(-9.4),
        expr: "dazed"
    }).act("toFace", 34, {
        face: EDGE(-9.4),
        expr: "dazed",
        rate: 1.4
    }).act("point", 26, {
        face: EDGE(-9.4),
        expr: "squint",
        shape: "jab",
        rate: 1.8
    }).act("shrug", 30, {
        face: EDGE(-9.4),
        expr: "nervous",
        rate: 1.3
    }),
    actor("ayah", EDGE(-9.4), {
        scale: AY,
        face: [
            -13.6,
            -10.2
        ],
        expr: "neutral"
    }).act("swing", 90, {
        item: "mug",
        face: [
            -13.6,
            -10.2
        ],
        shape: "ping",
        rate: 0.9
    })
];
const S9 = [
    actor("ayah", EDGE(-8.6), {
        scale: AY,
        face: [
            -13.6,
            -9.0
        ],
        expr: "neutral"
    }).act("swing", 36, {
        item: "mug",
        face: [
            -13.6,
            -9.0
        ],
        shape: "ping",
        rate: 1.0
    }),
    actor("raka", [
        -10.4,
        -5.0
    ], {
        scale: RK,
        face: EDGE(-8.6),
        expr: "neutral"
    }).act("shrug", 36, {
        face: EDGE(-8.6),
        expr: "neutral",
        rate: 1.1
    })
];
const S10 = [
    actor("tetA", [
        -47,
        -3.0
    ], {
        scale: TA,
        face: [
            -47,
            -10
        ],
        expr: "nervous"
    }).act("shrug", 16, {
        face: [
            -47,
            -10
        ],
        expr: "nervous",
        rate: 2.0
    }).walk([
        -47,
        -10.0
    ], {
        speed: 0.9,
        expr: "nervous"
    }).act("handsUp", 40, {
        face: [
            -47,
            -13
        ],
        expr: "shock",
        shape: "jab",
        rate: 1.6
    }),
    actor("tetB", [
        -41,
        -16.0
    ], {
        scale: TB,
        face: [
            -41,
            -9
        ],
        expr: "dazed"
    }).act("reach", 16, {
        face: [
            -41,
            -9
        ],
        shape: "jab",
        expr: "dazed",
        rate: 2.0
    }).walk([
        -41,
        -9.0
    ], {
        speed: 0.9,
        expr: "dazed"
    }).act("shrug", 40, {
        face: [
            -45,
            -9
        ],
        expr: "dazed",
        rate: 1.5
    })
];
const S11 = [
    actor("tetA", [
        -47,
        -6.0
    ], {
        scale: TA,
        face: [
            -44,
            -9
        ],
        expr: "shock"
    }).act("handsUp", 28, {
        face: [
            -44,
            -9
        ],
        expr: "shock",
        rate: 1.8
    }).act("toFace", 36, {
        face: [
            -44,
            -9
        ],
        expr: "dazed",
        rate: 1.3
    }),
    actor("tetB", [
        -42,
        -12.0
    ], {
        scale: TB,
        face: [
            -47,
            -6
        ],
        expr: "dazed"
    }).act("shrug", 30, {
        face: [
            -47,
            -6
        ],
        expr: "dazed",
        rate: 1.3
    }).act("point", 34, {
        face: [
            -46.5,
            -9.5
        ],
        expr: "nervous",
        shape: "jab",
        rate: 1.5
    })
];
const S12 = [
    actor("tetA", [
        -46.9,
        -12.6
    ], {
        scale: TA,
        face: [
            -46.6,
            -10
        ],
        expr: "dazed"
    }).act("reach", 30, {
        face: [
            -46.5,
            -10
        ],
        expr: "dazed",
        shape: "jab",
        rate: 2.0
    }).act("reach", 31, {
        face: [
            -46.5,
            -10
        ],
        expr: "dazed",
        shape: "outback",
        rate: 2.0
    })
];
const S13 = [
    actor("raka", [
        3.9,
        4.6
    ], {
        scale: RK,
        face: [
            4.8,
            1.0
        ],
        expr: "neutral"
    }).walk([
        5.1,
        3.5
    ], {
        speed: 0.8,
        expr: "neutral"
    }).act("reach", 30, {
        face: [
            4.8,
            2.6
        ],
        expr: "shock",
        rate: 1.2
    }).act("handsUp", 40, {
        face: "cam",
        expr: "shock",
        hops: 1,
        hopH: 0.1,
        rate: 2.0
    })
];
const S14 = [
    actor("raka", [
        -11.6,
        1.6
    ], {
        scale: RK,
        expr: "neutral"
    }).walk([
        -12.3,
        3.0
    ], {
        speed: 1.0,
        expr: "stern"
    }).act("reach", 25, {
        face: [
            -13.6,
            3.0
        ],
        expr: "stern",
        shape: "outback",
        rate: 1.4
    }).act("handsUp", 14, {
        face: [
            -13.6,
            3.0
        ],
        expr: "dazed",
        rate: 1.6
    })
];
const S15 = [
    actor("raka", [
        -12.3,
        3.0
    ], {
        scale: RK,
        face: "cam",
        expr: "shock"
    }).act("handsUp", 20, {
        face: "cam",
        expr: "shock",
        hops: 1,
        hopH: 0.05,
        rate: 1.8
    }).act("toFace", 18, {
        face: "cam",
        expr: "relief",
        shape: "outback",
        rate: 1.6
    })
];
const S21 = [
    actor("ayah", [
        -12.4,
        -5.0
    ], {
        scale: AY,
        face: [
            -6,
            -14
        ],
        expr: "neutral"
    }).act("point", 57, {
        face: [
            -6,
            -14
        ],
        expr: "neutral",
        shape: "jab",
        rate: 0.9
    }),
    actor("raka", [
        -11.2,
        -5.4
    ], {
        scale: RK,
        face: [
            -12.4,
            -5.0
        ],
        expr: "relief"
    }).act("toFace", 30, {
        face: [
            -12.4,
            -5.0
        ],
        expr: "relief",
        rate: 1.2
    }).act("shrug", 27, {
        face: [
            -12.4,
            -5.0
        ],
        expr: "relief",
        rate: 1.1
    })
];
const S22 = [
    actor("ayah", [
        -16.0,
        -13.8
    ], {
        scale: AY,
        face: [
            -14.0,
            -12.4
        ],
        expr: "neutral"
    }).act("reach", 20, {
        face: [
            -14.0,
            -12.0
        ],
        shape: "jab",
        rate: 2.2
    }).act("reach", 21, {
        face: [
            -14.0,
            -12.0
        ],
        shape: "outback",
        rate: 2.2
    }),
    actor("raka", [
        -15.2,
        -14.8
    ], {
        scale: RK,
        face: [
            -16.0,
            -13.8
        ],
        expr: "relief"
    }).act("shrug", 41, {
        face: [
            -12.4,
            -11.2
        ],
        expr: "relief",
        rate: 1.1
    })
];
const S23 = [
    actor("ayah", [
        -12.4,
        -7.0
    ], {
        scale: AY,
        face: [
            -6,
            -14
        ],
        expr: "neutral"
    }).act("point", 20, {
        face: [
            -6,
            -14
        ],
        shape: "jab",
        rate: 2.0
    }).walk([
        -12.4,
        -9.0
    ], {
        speed: 0.6
    }).act("point", 33, {
        face: [
            -6,
            -14
        ],
        shape: "outback",
        rate: 1.6
    }),
    actor("raka", [
        -11.2,
        -7.4
    ], {
        scale: RK,
        face: [
            -6,
            -14
        ],
        expr: "relief"
    }).act("handsUp", 20, {
        face: [
            -6,
            -14
        ],
        hops: 1,
        hopH: 0.06,
        rate: 2.0
    }).walk([
        -11.2,
        -9.4
    ], {
        speed: 0.6
    }).act("handsUp", 33, {
        face: [
            -6,
            -14
        ],
        rate: 1.8
    })
];
export const SCENES = {
    s16: [],
    s17: [],
    s18: [],
    s19: [],
    s20: [],
    s1: S1,
    s2: S2,
    s3: S3,
    s4: S4,
    s5: S5,
    s6: S6,
    s7: S7,
    s8: S8,
    s9: S9,
    s10: S10,
    s11: S11,
    s12: S12,
    s13: S13,
    s14: S14,
    s15: S15,
    s21: S21,
    s22: S22,
    s23: S23
};
export const sceneOfShot = (s)=>`s${s.id}`;
export const ROLES = [
    "raka",
    "ayah",
    "tetA",
    "tetB"
];
