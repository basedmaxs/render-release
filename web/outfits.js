import { registerDetail, ellPts, curve, rrect, shade } from "./toon.js";
const SHOW = (v)=>v === "front" || v === "threeQuarter";
export const registerStoryDetails = ()=>{
    registerDetail("backpack", {
        behind: (p, c)=>{
            if (c.view === "back") return;
            const y0 = c.chin + 0.04 * c.HH, y1 = c.torsoBot - 0.02 * c.HH, col = "#d9534f";
            const pts = c.view === "side" ? rrect(c.tcx - 1.45 * c.ta, y0, c.tcx - 0.25 * c.ta, y1, 7 * c.u) : rrect(c.tcx - 1.2 * c.ta, y0, c.tcx + 1.2 * c.ta, y1, 7 * c.u);
            p.shadedFill(pts, col, shade(col, 0.66), c.light, 1.3 * c.ta, 0.4);
            p.inkRing(pts, c.ow * 0.9, c.thick);
        },
        over: (p, c)=>{
            const col = "#d9534f", H = c.torsoBot - c.chin;
            if (c.view === "back") {
                const pts = rrect(c.tcx - 1.0 * c.ta, c.chin + 0.04 * c.HH, c.tcx + 1.0 * c.ta, c.torsoBot - 0.02 * c.HH, 7 * c.u);
                p.shadedFill(pts, col, shade(col, 0.66), c.light, 1.3 * c.ta, 0.4);
                p.clip(pts, ()=>{
                    p.stroke([
                        [
                            c.tcx - 0.9 * c.ta,
                            c.chin + 0.34 * H
                        ],
                        [
                            c.tcx + 0.9 * c.ta,
                            c.chin + 0.34 * H
                        ]
                    ], 2 * c.u, shade(col, 0.55));
                    p.poly(rrect(c.tcx - 0.55 * c.ta, c.chin + 0.5 * H, c.tcx + 0.55 * c.ta, c.chin + 0.86 * H, 4 * c.u), shade(col, 0.82), 1.8 * c.u);
                });
                p.inkRing(pts, c.ow * 0.9, c.thick);
            } else if (c.view === "side") {
                p.band([
                    [
                        c.tcx - 0.3 * c.ta,
                        c.chin + 0.02 * c.HH
                    ],
                    [
                        c.tcx + 0.25 * c.ta,
                        c.chin + 0.7 * H
                    ]
                ], col, 5 * c.u, 1.6 * c.u, "round");
            } else {
                for (const s of [
                    -1,
                    1
                ])p.band([
                    [
                        c.tcx + s * 0.55 * c.ta,
                        c.chin + 0.01 * c.HH
                    ],
                    [
                        c.tcx + s * 0.72 * c.ta,
                        c.chin + 0.62 * H
                    ]
                ], col, 5.2 * c.u, 1.6 * c.u, "round");
            }
        }
    });
    registerDetail("badge", {
        over: (p, c)=>{
            if (!SHOW(c.view)) return;
            const H = c.torsoBot - c.chin, by = c.chin + 0.5 * H, lan = "#2f6fd6";
            for (const s of [
                -1,
                1
            ])p.band([
                [
                    c.tcx + s * 0.5 * c.ta,
                    c.chin - 0.02 * c.HH
                ],
                [
                    c.tcx + s * 0.03 * c.ta,
                    by
                ]
            ], lan, 3.2 * c.u, 1.2 * c.u, "round");
            const card = rrect(c.tcx - 0.22 * c.ta, by, c.tcx + 0.22 * c.ta, by + 0.3 * H, 2.5 * c.u);
            p.poly(card, "#f6f4ec", 1.8 * c.u);
            p.ell(c.tcx, by + 0.11 * H, 0.08 * c.ta, 0.07 * H, "#9aa3b2", 0);
            p.stroke([
                [
                    c.tcx - 0.14 * c.ta,
                    by + 0.23 * H
                ],
                [
                    c.tcx + 0.14 * c.ta,
                    by + 0.23 * H
                ]
            ], 1.6 * c.u, "#6b7385");
        }
    });
    registerDetail("headset", {
        head: (p, c)=>{
            const col = "#2b2d38", { H, cx, hc, u } = c;
            p.band(ellPts(cx, hc, 1.0 * H.a, 1.0 * H.b, 198, 342, 0, 22), col, 3.4 * u, 1.2 * u, "round");
            const cups = c.view === "side" ? [
                -0.1
            ] : [
                -1,
                1
            ];
            for (const s of cups)p.ell(cx + s * 1.0 * H.a, hc + 0.1 * H.b, 0.17 * H.a, 0.3 * H.b, col, 1.6 * u);
            if (c.view !== "back" && c.view !== "side") {
                p.stroke(curve([
                    cx + 1.0 * H.a,
                    hc + 0.32 * H.b
                ], [
                    cx + 0.92 * H.a,
                    hc + 0.78 * H.b
                ], [
                    cx + 0.42 * H.a,
                    hc + 0.72 * H.b
                ]), 2.2 * u, col);
                p.dot(cx + 0.42 * H.a, hc + 0.72 * H.b, 3 * u, col);
            }
        }
    });
    registerDetail("pocketSquare", {
        torso: (p, c)=>{
            if (!SHOW(c.view)) return;
            const x = c.x, y = c.y, u = c.u;
            p.stroke([
                [
                    x(0.2),
                    y(0.24)
                ],
                [
                    x(0.56),
                    y(0.24)
                ]
            ], 1.6 * u, shade(c.o.jacket, 0.6));
            p.poly([
                [
                    x(0.24),
                    y(0.245)
                ],
                [
                    x(0.28),
                    y(0.14)
                ],
                [
                    x(0.36),
                    y(0.2)
                ],
                [
                    x(0.43),
                    y(0.12)
                ],
                [
                    x(0.5),
                    y(0.245)
                ]
            ], "#f4efe2", 1.5 * u);
        }
    });
    registerDetail("necklace", {
        over: (p, c)=>{
            if (!SHOW(c.view)) return;
            for(let i = -4; i <= 4; i++){
                const t = i / 4, x = c.tcx + t * 0.5 * c.ta, y = c.chin + 0.03 * c.HH + 0.16 * c.HH * (1 - t * t);
                p.dot(x, y, 3.4 * c.u, "#2a2630");
                p.dot(x, y, 2.4 * c.u, "#f2e8cf");
            }
            p.dot(c.tcx, c.chin + 0.25 * c.HH, 4.4 * c.u, "#2a2630");
            p.dot(c.tcx, c.chin + 0.25 * c.HH, 3.3 * c.u, "#d62839");
        }
    });
};
