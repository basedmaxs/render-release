export const S = (i)=>[
        i * 5000,
        0,
        0
    ];
export const PLACES = [
    "slope",
    "pump",
    "rows",
    "sunrise",
    "dead",
    "leaf"
];
export const PI = (n)=>PLACES.indexOf(n);
export const A = [
    0,
    250,
    481,
    765,
    952,
    1095
];
export const FR = [
    250,
    231,
    284,
    187,
    143,
    652
];
export const BEDS = [
    -6.2,
    -3.0,
    0.2,
    3.4
];
export const LANES = [
    -4.6,
    -1.4,
    1.8
];
export const U0 = -12, U1 = 14;
export const HEADS = [
    [
        -5,
        -1.4
    ],
    [
        4.5,
        -1.4
    ],
    [
        10,
        -1.4
    ],
    [
        -3,
        1.8
    ],
    [
        3,
        1.8
    ],
    [
        9,
        1.8
    ],
    [
        -3,
        -4.6
    ],
    [
        3,
        -4.6
    ],
    [
        9,
        -4.6
    ]
];
export const WP = (p, x, y, z)=>[
        S(PI(p))[0] + x,
        y,
        z
    ];
export const LEVER = [
    -1.5,
    0,
    -7.9
];
export const TARP = [
    2.4,
    0,
    -9.1
];
export const POST = [
    -0.8,
    0,
    -5.2
];
export const SECTION_X = 14;
export const THERMO = [
    -4.2,
    0,
    0.6
];
