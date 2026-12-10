import { actor, Track } from "./action.js";
const TIN = [
    1.12,
    1.52
], ASH = [
    1.2,
    1.7
], CHAIR = [
    5.3,
    1.0
], DOOR = [
    6.4,
    2.4
], APRON = [
    3.5,
    0.05
], YARD = [
    8.5,
    2.4
], WINDOW = [
    3.4,
    5.0
];
const A = {
    scale: 0.8
}, K = {
    scale: 0.74
};
export const SCENES = {
    s1: [
        actor("ardi", [
            3.7,
            3.7
        ], {
            ...A,
            face: [
                3.0,
                3.2
            ],
            expr: "neutral"
        }).act("swing", 20, {
            item: "broom",
            face: [
                3.2,
                3.3
            ],
            expr: "neutral",
            rate: 1.6
        }).walk([
            3.2,
            3.35
        ], {
            carry: "broom",
            dur: 28,
            expr: "neutral"
        })
    ],
    s2: [
        actor("ardi", [
            3.2,
            3.35
        ], {
            ...A,
            face: [
                2.2,
                2.6
            ],
            expr: "neutral"
        }).walk([
            2.6,
            2.9
        ], {
            carry: "broom",
            dur: 24,
            expr: "neutral"
        }).act("swing", 24, {
            item: "broom",
            face: [
                2.0,
                2.5
            ],
            expr: "neutral",
            rate: 1.7
        }).walk([
            2.2,
            2.6
        ], {
            carry: "broom",
            dur: 24,
            expr: "neutral"
        })
    ],
    s3: [
        actor("ardi", [
            1.6,
            2.4
        ], {
            ...A,
            face: [
                1.1,
                1.8
            ],
            expr: "neutral"
        }).walk([
            0.85,
            2.0
        ], {
            carry: "broom",
            dur: 42,
            expr: "neutral"
        }).act("lean", 12, {
            item: "broom",
            face: TIN,
            expr: "dazed"
        }).act("reach", 30, {
            face: TIN,
            expr: "nervous",
            shape: "outback"
        }).act("reach", 27, {
            face: TIN,
            expr: "deadpan",
            shape: "outback"
        })
    ],
    s4: [
        actor("ardi", [
            0.85,
            2.0
        ], {
            ...A,
            face: TIN,
            expr: "deadpan"
        }).act("reach", 28, {
            item: "box",
            face: TIN,
            expr: "deadpan",
            shape: "outback"
        }).walk([
            1.9,
            2.6
        ], {
            carry: "box",
            dur: 40,
            expr: "deadpan"
        }).act("shrug", 28, {
            item: "box",
            face: ASH,
            expr: "deadpan",
            shape: "pulse",
            rate: 1
        })
    ],
    s5: [
        actor("ardi", [
            1.9,
            2.6
        ], {
            ...A,
            face: [
                2.2,
                2.0
            ],
            expr: "deadpan"
        }).act("handsUp", 18, {
            item: "box",
            face: [
                2.2,
                2.0
            ],
            expr: "deadpan",
            hops: 1,
            hopH: 0.03,
            shape: "outback"
        }).act("shrug", 23, {
            item: "box",
            face: [
                2.2,
                2.0
            ],
            expr: "deadpan",
            shape: "pulse",
            rate: 1.4
        })
    ],
    s6: [
        actor("ardi", [
            1.9,
            2.6
        ], {
            ...A,
            face: [
                1.9,
                2.0
            ],
            expr: "deadpan"
        }).act("reach", 30, {
            item: "box",
            face: [
                1.9,
                2.0
            ],
            expr: "deadpan",
            shape: "outback"
        }).act("shrug", 26, {
            item: "box",
            face: [
                2.2,
                2.0
            ],
            expr: "dazed",
            shape: "pulse",
            rate: 1.2
        }).act("shrug", 30, {
            item: "box",
            face: CHAIR,
            expr: "deadpan",
            shape: "pulse",
            rate: 1
        }).walk([
            3.0,
            2.7
        ], {
            carry: "box",
            dur: 38,
            expr: "deadpan"
        })
    ],
    s7: [
        actor("ardi", [
            3.0,
            2.7
        ], {
            ...A,
            face: DOOR,
            expr: "stern"
        }).walk([
            5.4,
            2.4
        ], {
            carry: "box",
            dur: 66,
            expr: "stern"
        }).act("swing", 34, {
            item: "box",
            face: YARD,
            expr: "stern",
            rate: 1.4,
            shape: "outback"
        })
    ],
    s8: [
        actor("ardi", [
            5.4,
            2.4
        ], {
            ...A,
            face: YARD,
            expr: "stern"
        }).act("swing", 50, {
            item: "box",
            face: YARD,
            expr: "stern",
            rate: 1.6,
            shape: "ping"
        }).act("handsUp", 36, {
            item: "box",
            face: [
                6.4,
                2.0
            ],
            expr: "shock",
            hops: 1,
            hopH: 0.04
        }),
        actor("karto", [
            7.8,
            1.0
        ], {
            ...K,
            dir: [
                -1,
                0.6
            ],
            expr: "nervous"
        }).walk([
            6.4,
            2.0
        ], {
            carry: "cane",
            dur: 50,
            expr: "nervous"
        }).act("reach", 36, {
            face: [
                5.6,
                2.4
            ],
            expr: "nervous",
            shape: "outback"
        })
    ],
    s9: [
        actor("ardi", [
            5.5,
            2.4
        ], {
            ...A,
            face: [
                6.4,
                2.0
            ],
            expr: "shock"
        }).act("shrug", 30, {
            item: "box",
            face: [
                6.4,
                2.0
            ],
            expr: "shock",
            shape: "pulse",
            rate: 1.5
        }).act("shrug", 35, {
            item: "box",
            face: [
                6.4,
                2.0
            ],
            expr: "dazed",
            shape: "pulse",
            rate: 1.3
        }).act("shrug", 40, {
            item: "box",
            face: [
                6.4,
                2.0
            ],
            expr: "deadpan",
            shape: "pulse",
            rate: 1
        }),
        actor("karto", [
            6.4,
            2.0
        ], {
            ...K,
            face: [
                5.5,
                2.4
            ],
            expr: "nervous"
        }).act("reach", 30, {
            face: [
                5.5,
                2.4
            ],
            expr: "nervous",
            shape: "outback"
        }).act("toFace", 40, {
            face: [
                5.5,
                2.4
            ],
            expr: "nervous",
            nod: true
        }).act("point", 35, {
            face: [
                1.2,
                1.6
            ],
            expr: "nervous",
            shape: "jab",
            talk: true
        })
    ],
    s10: [
        actor("ardi", [
            5.5,
            2.4
        ], {
            ...A,
            face: [
                6.2,
                2.1
            ],
            expr: "dazed"
        }).walk([
            4.9,
            2.7
        ], {
            carry: "box",
            dur: 36,
            expr: "dazed"
        }).act("shrug", 37, {
            item: "box",
            face: [
                6.0,
                2.1
            ],
            expr: "deadpan",
            shape: "pulse",
            rate: 1
        }),
        actor("karto", [
            6.4,
            2.0
        ], {
            ...K,
            face: [
                1.2,
                1.6
            ],
            expr: "smile"
        }).act("point", 40, {
            face: [
                1.2,
                1.6
            ],
            expr: "smile",
            shape: "jab",
            talk: true
        }).walk([
            5.7,
            2.2
        ], {
            carry: "cane",
            dur: 33,
            expr: "smile"
        })
    ],
    s11: [
        actor("ardi", [
            4.9,
            2.7
        ], {
            ...A,
            face: [
                5.7,
                2.2
            ],
            expr: "deadpan"
        }).act("shrug", 28, {
            item: "box",
            face: [
                5.7,
                2.2
            ],
            expr: "dazed",
            shape: "pulse",
            rate: 1.2
        }).act("shrug", 29, {
            item: "box",
            face: [
                5.7,
                2.2
            ],
            expr: "relief",
            shape: "pulse",
            rate: 1.2
        }),
        actor("karto", [
            5.7,
            2.2
        ], {
            ...K,
            face: [
                4.9,
                2.7
            ],
            expr: "smile"
        }).act("point", 28, {
            face: [
                1.2,
                1.6
            ],
            expr: "smile",
            shape: "jab",
            talk: true
        }).act("shrug", 29, {
            face: [
                4.9,
                2.7
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.3,
            talk: true
        })
    ],
    s12: [],
    s13: [],
    s14: [
        actor("ardi", [
            1.9,
            2.4
        ], {
            ...A,
            face: ASH,
            expr: "dazed"
        }).act("reach", 28, {
            face: ASH,
            expr: "dazed",
            shape: "outback"
        }).act("swing", 32, {
            face: ASH,
            expr: "relief",
            rate: 2.6,
            shape: "cycle"
        }),
        actor("karto", [
            3.0,
            2.9
        ], {
            ...K,
            face: [
                1.9,
                2.4
            ],
            expr: "smile"
        }).act("point", 30, {
            face: ASH,
            expr: "smile",
            shape: "jab",
            talk: true
        }).act("shrug", 30, {
            face: [
                1.9,
                2.4
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1.2,
            talk: true
        })
    ],
    s15: [
        actor("ardi", [
            2.6,
            2.0
        ], {
            ...A,
            face: WINDOW,
            expr: "relief"
        }).walk([
            3.4,
            1.9
        ], {
            dur: 30,
            expr: "relief"
        }).act("reach", 50, {
            face: WINDOW,
            expr: "relief_open",
            shape: "ping",
            rate: 1.1
        }).act("shrug", 48, {
            face: WINDOW,
            expr: "smile_closed",
            shape: "pulse",
            rate: 1.0
        }),
        actor("karto", [
            4.4,
            1.7
        ], {
            ...K,
            face: [
                3.4,
                1.9
            ],
            expr: "smile"
        }).act("shrug", 64, {
            face: [
                3.4,
                1.9
            ],
            expr: "smile",
            shape: "pulse",
            rate: 1,
            nod: true
        }).act("point", 64, {
            face: [
                3.4,
                1.9
            ],
            expr: "smile",
            shape: "jab",
            rate: 0.8
        })
    ],
    s16: [
        actor("ardi", [
            3.4,
            1.9
        ], {
            ...A,
            face: APRON,
            expr: "smile_closed"
        }).act("reach", 36, {
            face: APRON,
            expr: "smile_closed",
            shape: "ping",
            rate: 1.6
        })
    ],
    s17: [
        actor("ardi", [
            3.1,
            2.1
        ], {
            ...A,
            face: APRON,
            expr: "smile_closed"
        }).act("shrug", 57, {
            item: "box",
            face: APRON,
            expr: "smile_closed",
            shape: "pulse",
            rate: 0.9
        }),
        actor("karto", [
            4.2,
            2.4
        ], {
            ...K,
            face: [
                3.1,
                2.1
            ],
            expr: "smile"
        }).walk([
            3.7,
            2.2
        ], {
            carry: "cane",
            dur: 30,
            expr: "smile"
        }).act("reach", 27, {
            face: [
                3.1,
                2.1
            ],
            expr: "smile",
            shape: "outback"
        })
    ],
    s18: []
};
export const sceneOfShot = (s)=>`s${s.id}`;
export const ROLES = [
    "ardi",
    "karto"
];
void DOOR;
