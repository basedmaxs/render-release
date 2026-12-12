import { actor, Track } from "./action.js";
const TOWER = [
    55,
    -17
];
export const ROLES = [
    "ana",
    "ben"
];
const S1_BEN = actor("ben", [
    -9.0,
    4.4
], {
    scale: 0.8,
    dir: [
        1,
        0
    ],
    expr: "smile"
}).walk([
    -5.0,
    4.4
], {
    carry: "mug",
    speed: 1.25,
    expr: "grin"
}).act("point", 40, {
    item: "mug",
    face: [
        -8,
        0
    ],
    expr: "grin",
    shape: "jab",
    rate: 1.6
}).walk([
    0.0,
    4.4
], {
    carry: "mug",
    speed: 1.2,
    expr: "smile"
});
const S1_ANA = actor("ana", [
    -13.0,
    4.7
], {
    scale: 0.85,
    dir: [
        1,
        0
    ],
    expr: "smile"
}).walk([
    -7.0,
    4.7
], {
    speed: 1.5,
    expr: "smile"
}).act("shrug", 36, {
    face: [
        -5,
        4.4
    ],
    expr: "laugh",
    rate: 1.8
}).walk([
    -1.5,
    4.7
], {
    speed: 1.2,
    expr: "awe"
});
export const ROLLS_IN = [
    S1_BEN,
    S1_ANA
];
const BEN2 = [
    41.6,
    4.2
], ANA2 = [
    40.0,
    4.6
];
export const WATER_TOWER = [
    actor("ben", BEN2, {
        scale: 0.8,
        face: TOWER,
        expr: "grin"
    }).act("point", 44, {
        face: TOWER,
        expr: "grin",
        shape: "jab",
        rate: 1.6
    }).act("handsUp", 44, {
        face: ANA2,
        expr: "smile",
        rate: 1.8
    }).act("reach", 40, {
        item: "mug",
        face: ANA2,
        expr: "smile",
        shape: "outback"
    }).act("shrug", 49, {
        face: ANA2,
        expr: "squint",
        rate: 1.4
    }),
    actor("ana", ANA2, {
        scale: 0.85,
        face: TOWER,
        expr: "smile"
    }).act("reach", 40, {
        item: "mug",
        face: TOWER,
        expr: "awe",
        shape: "outback",
        rate: 1.8
    }).act("reach", 45, {
        item: "mug",
        face: BEN2,
        expr: "smile",
        shape: "jab",
        rate: 1.5
    }).act("toFace", 30, {
        face: BEN2,
        expr: "confused",
        rate: 2.2
    }).act("handsUp", 30, {
        face: BEN2,
        expr: "confused",
        rate: 2.0
    }).act("shrug", 32, {
        face: BEN2,
        expr: "confused",
        rate: 1.8
    })
];
const BEN3 = [
    17.5,
    3.7
], ANA3 = [
    19.1,
    4.0
], FIREBOX = [
    17.0,
    0
], WHEELS = [
    22.5,
    0
];
export const FIRE_AND_STEAM = [
    actor("ben", BEN3, {
        scale: 0.8,
        face: FIREBOX,
        expr: "grin"
    }).act("reach", 30, {
        item: "box",
        face: FIREBOX,
        expr: "grin",
        shape: "outback"
    }).act("handsUp", 25, {
        face: ANA3,
        expr: "smile",
        rate: 2
    }).act("point", 42, {
        face: WHEELS,
        expr: "squint",
        shape: "jab",
        rate: 1.7
    }).act("handsUp", 34, {
        face: ANA3,
        expr: "smile",
        rate: 1.8
    }),
    actor("ana", ANA3, {
        scale: 0.85,
        face: BEN3,
        expr: "confused"
    }).act("shrug", 45, {
        face: BEN3,
        expr: "confused",
        rate: 2.4
    }).act("handsUp", 40, {
        item: "mug",
        face: WHEELS,
        expr: "awe",
        rate: 1.6
    }).act("shrug", 46, {
        face: BEN3,
        expr: "smile",
        rate: 1.6
    })
];
const BEN4 = [
    18.0,
    3.8
], ANA4 = [
    19.6,
    3.9
], TENDER = [
    19.5,
    0
];
export const COAL_AND_WATER = [
    actor("ben", BEN4, {
        scale: 0.8,
        face: ANA4,
        expr: "grin"
    }).act("reach", 34, {
        item: "box",
        face: ANA4,
        expr: "grin",
        shape: "outback"
    }).act("handsUp", 36, {
        face: ANA4,
        expr: "smile",
        rate: 2
    }).act("point", 40, {
        face: TENDER,
        expr: "squint",
        shape: "jab",
        rate: 1.6
    }).act("shrug", 36, {
        face: ANA4,
        expr: "stern",
        rate: 1.6
    }),
    actor("ana", ANA4, {
        scale: 0.85,
        face: BEN4,
        expr: "smile"
    }).act("reach", 30, {
        item: "mug",
        face: BEN4,
        expr: "smile",
        shape: "outback"
    }).act("reach", 30, {
        item: "mug",
        face: BEN4,
        expr: "awe",
        shape: "outback"
    }).act("reach", 30, {
        item: "mug",
        face: BEN4,
        expr: "awe",
        shape: "outback"
    }).act("handsUp", 56, {
        face: TENDER,
        hops: 1,
        hopH: 0.1,
        expr: "shock"
    })
];
const BEN5 = [
    35.0,
    3.9
], ANA5 = [
    33.4,
    4.0
], LOCO5 = [
    38,
    0
];
export const STOPS = [
    actor("ben", BEN5, {
        scale: 0.8,
        face: LOCO5,
        expr: "smile"
    }).act("toFace", 30, {
        face: LOCO5,
        expr: "smile",
        rate: 1.6
    }).act("shrug", 32, {
        face: ANA5,
        expr: "smile",
        rate: 1.6
    }).act("handsUp", 31, {
        face: LOCO5,
        expr: "grin",
        rate: 1.8
    }),
    actor("ana", ANA5, {
        scale: 0.85,
        face: LOCO5,
        expr: "awe"
    }).act("toFace", 31, {
        face: LOCO5,
        expr: "awe",
        rate: 1.4
    }).act("point", 32, {
        face: LOCO5,
        expr: "shock",
        shape: "jab",
        rate: 1.7
    }).act("handsUp", 30, {
        face: LOCO5,
        hops: 1,
        hopH: 0.1,
        expr: "shock"
    })
];
export const SCENES = {
    "rolls-in": ROLLS_IN,
    "water-tower": WATER_TOWER,
    "fire-and-steam": FIRE_AND_STEAM,
    "coal-and-water": COAL_AND_WATER,
    "stops": STOPS
};
export const sceneOfShot = (s)=>s.scene ?? String(s.id);
