import { Pen, headBlob, galeaDraw, INK } from "./toon.js";
const rad = (d)=>d * Math.PI / 180;
const base = {
    style: "roman",
    pants: "#2a2630",
    boots: "#5a3b2a"
};
export const ROMAN = {
    legion: {
        ...base,
        pants: "#7a3a2c",
        jacket: "#b8322f",
        cape: "#8f2228",
        hat: "galea",
        hatCol: "#d2372f",
        armor: "legion",
        skirt: true,
        boots: "#7a4a2a",
        headShape: "szSquare",
        gender: "m"
    },
    veteran: {
        ...base,
        pants: "#5a2e2a",
        jacket: "#9c4a3c",
        cape: "#6e3330",
        hat: "galea_old",
        armor: "old",
        skirt: true,
        beard: "#f4f1ea",
        brows: "#f4f1ea",
        build: "stout",
        headShape: "szOval",
        gender: "m"
    },
    king: {
        ...base,
        pants: "#4a2a6a",
        jacket: "#5b2a86",
        cape: "#b3202c",
        hat: "crown",
        locks: "#9a5a2a",
        beard: "#b4642a",
        beardScale: 0.62,
        fur: true,
        skirt: true,
        build: "stout",
        headShape: "szRound",
        gender: "m"
    },
    senator: {
        ...base,
        pants: "#8a8790",
        jacket: "#f1ead8",
        toga: "#6b3c8f",
        skirt: true,
        hat: "hair",
        hair: "#3b2a20",
        hairCut: "bowl",
        build: "stout",
        headShape: "ref",
        gender: "m"
    },
    civA: {
        ...base,
        jacket: "#4f7fb8",
        hat: "hair",
        hair: "#5a3b2a",
        hairCut: "swept",
        headShape: "szOval",
        gender: "m"
    },
    civB: {
        ...base,
        jacket: "#d9a441",
        dress: "#c25a7a",
        hat: "hair",
        hair: "#2b211c",
        hairCut: "bob",
        hairTie: "#c25a7a",
        headShape: "szRound",
        gender: "f"
    },
    civC: {
        ...base,
        jacket: "#5d8a3a",
        hat: "hair",
        hair: "#1e1714",
        hairCut: "crop",
        build: "stout",
        headShape: "szSquare",
        gender: "m"
    },
    workA: {
        ...base,
        jacket: "#8a5d3b",
        hat: "cap",
        cap: "#c2733a",
        hair: "#3a2a22",
        apron: "#d8c9a6",
        headShape: "ref",
        gender: "m"
    },
    workB: {
        ...base,
        jacket: "#3f6a6f",
        hat: "cap",
        cap: "#5b4a8a",
        hair: "#2b1d18",
        moustache: "#4a3020",
        headShape: "szSquare",
        gender: "m"
    }
};
export const helmetCard = (p)=>{
    const H = headBlob(3, 118, 0, "ref"), u = 2 * H.a / 100, hc = 560, bandY = hc - H.b * 0.42;
    p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
    galeaDraw(p, H, 300, hc, rad(-120), 5 * u, true);
};
export const cobweb = (p, cx, cy, r, u)=>{
    const g = p.g;
    g.save();
    g.globalAlpha = 0.8;
    for(let i = 0; i < 7; i++){
        const a = -Math.PI * (0.05 + 0.9 * i / 6);
        p.stroke([
            [
                cx,
                cy
            ],
            [
                cx + Math.cos(a) * r,
                cy + Math.sin(a) * r
            ]
        ], 1.1 * u, "#f2f2f2");
    }
    for(let k = 1; k <= 4; k++){
        const rr = r * k / 4.3, pts = [];
        for(let i = 0; i < 7; i++){
            const a = -Math.PI * (0.05 + 0.9 * i / 6);
            pts.push([
                cx + Math.cos(a) * rr,
                cy + Math.sin(a) * rr
            ]);
        }
        p.stroke(pts, 1 * u, "#f2f2f2");
    }
    g.restore();
};
export const fxZ = (p, t)=>{
    const g = p.g;
    g.save();
    g.font = "900 120px Arial Black, Arial";
    g.lineJoin = "round";
    for(let i = 0; i < 3; i++){
        const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        g.globalAlpha = Math.min(1, (1 - k) * 2.5);
        g.lineWidth = 16;
        g.strokeStyle = INK;
        g.strokeText("Z", 0, 0);
        g.fillStyle = "#ffffff";
        g.fillText("Z", 0, 0);
        g.restore();
    }
    g.restore();
};
export const fxLeaf = (p, col)=>{
    p.poly([
        [
            300,
            380
        ],
        [
            420,
            470
        ],
        [
            300,
            620
        ],
        [
            180,
            470
        ]
    ], col, 14);
    p.stroke([
        [
            300,
            400
        ],
        [
            300,
            600
        ]
    ], 8);
};
export const fxDust = (p, k, col = "#e8dcc4")=>{
    const g = p.g;
    g.save();
    g.globalAlpha = Math.max(0, 1 - k * k);
    for(let i = 0; i < 7; i++){
        const a = i / 7 * Math.PI * 2, r = 90 + 150 * k;
        p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12);
    }
    p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
    g.restore();
};
export const fxDrip = (p)=>p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, _seed = 0)=>{
    p.poly([
        [
            200,
            420
        ],
        [
            400,
            400
        ],
        [
            420,
            560
        ],
        [
            230,
            600
        ]
    ], "#5b3d22", 14);
    p.stroke([
        [
            240,
            450
        ],
        [
            380,
            440
        ]
    ], 6, "#3a2614");
    p.ell(330, 520, 26, 18, "#4d7a32", 0);
};
