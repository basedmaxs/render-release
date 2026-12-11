import { registerDetail, ellPts, rrect, shade } from "./toon.js";
const SHOW = (v)=>v === "front" || v === "threeQuarter";
export const registerStoryDetails = ()=>{
    registerDetail("caping", {
        head: (p, c)=>{
            const { H, cx, hc, u } = c, col = "#d8b25a", dark = shade(col, 0.72), A = H.a, B = H.b, by = hc - 0.5 * B, ty = hc - 2.05 * B;
            const sh = c.view === "threeQuarter" ? c.facing * 0.1 * A : 0;
            const cone = [
                [
                    cx + sh - 2.05 * A,
                    by + 0.14 * B
                ],
                [
                    cx + sh,
                    ty
                ],
                [
                    cx + sh + 2.05 * A,
                    by + 0.14 * B
                ],
                [
                    cx + sh + 1.3 * A,
                    by + 0.34 * B
                ],
                [
                    cx + sh - 1.3 * A,
                    by + 0.34 * B
                ]
            ];
            p.shadedFill(cone, col, dark, c.light, 2.0 * A, 0.35);
            p.clip(cone, ()=>{
                for(let i = 1; i < 6; i++){
                    const k = i / 6;
                    p.stroke([
                        [
                            cx + sh - 2.0 * A * k,
                            by + 0.2 * B
                        ],
                        [
                            cx + sh,
                            ty + 0.12 * B + (1 - k) * 0.0
                        ]
                    ], 1.1 * u, dark);
                    p.stroke([
                        [
                            cx + sh + 2.0 * A * k,
                            by + 0.2 * B
                        ],
                        [
                            cx + sh,
                            ty + 0.12 * B
                        ]
                    ], 1.1 * u, dark);
                }
                for(let k = 1; k < 5; k++)p.stroke([
                    [
                        cx + sh - 2.0 * A * (1 - k / 5),
                        ty + (by - ty) * (k / 5)
                    ],
                    [
                        cx + sh + 2.0 * A * (1 - k / 5),
                        ty + (by - ty) * (k / 5)
                    ]
                ], 1.0 * u, dark);
            });
            p.inkRing(cone, c.ow * 0.9, c.thick);
            if (c.view !== "back") for (const s of [
                -1,
                1
            ])p.stroke([
                [
                    cx + s * 0.92 * A,
                    hc + 0.1 * B
                ],
                [
                    cx + s * 0.55 * A,
                    hc + 1.0 * B
                ]
            ], 1.6 * u, "#6a4a2a");
        }
    });
    registerDetail("peci", {
        head: (p, c)=>{
            const { H, cx, hc, u } = c, A = H.a, B = H.b, sh = c.view === "threeQuarter" ? c.facing * 0.08 * A : 0, col = "#1d1b24";
            const cap = rrect(cx + sh - 0.98 * A, hc - 1.38 * B, cx + sh + 0.98 * A, hc - 0.62 * B, 9 * u);
            p.shadedFill(cap, col, shade(col, 0.6), c.light, 2 * A, 0.3);
            p.stroke([
                [
                    cx + sh - 0.9 * A,
                    hc - 0.7 * B
                ],
                [
                    cx + sh + 0.9 * A,
                    hc - 0.7 * B
                ]
            ], 2.2 * u, "#3a3744");
            p.inkRing(cap, c.ow * 0.9, c.thick);
        }
    });
    registerDetail("sarung", {
        torso: (p, c)=>{
            if (!SHOW(c.view)) return;
            const x = c.x, y = c.y, u = c.u, col = "#3a5a8a", dark = "#1e2f52", light = "#9ab4dc";
            const band = [
                [
                    x(-0.04),
                    y(0.5)
                ],
                [
                    x(1.04),
                    y(0.5)
                ],
                [
                    x(1.06),
                    y(1.0)
                ],
                [
                    x(-0.06),
                    y(1.0)
                ]
            ];
            p.poly(band, col, 1.6 * u);
            p.clip(band, ()=>{
                for(let i = 0; i < 9; i++){
                    p.stroke([
                        [
                            x(-0.05 + i * 0.13),
                            y(0.5)
                        ],
                        [
                            x(-0.05 + i * 0.13),
                            y(1.0)
                        ]
                    ], 1.4 * u, i % 2 ? dark : light);
                }
                for(let j = 0; j < 5; j++)p.stroke([
                    [
                        x(-0.06),
                        y(0.52 + j * 0.1)
                    ],
                    [
                        x(1.06),
                        y(0.52 + j * 0.1)
                    ]
                ], 1.4 * u, j % 2 ? dark : light);
            });
            p.stroke([
                [
                    x(-0.04),
                    y(0.5)
                ],
                [
                    x(1.04),
                    y(0.5)
                ]
            ], 2.4 * u, "#e8d9a8");
        }
    });
    registerDetail("kerudung", {
        head: (p, c)=>{
            const { H, cx, hc, u } = c, A = H.a, B = H.b, col = "#4f9a6a", sh = c.view === "threeQuarter" ? c.facing * 0.08 * A : 0;
            const scarf = [
                ...ellPts(cx + sh, hc - 0.05 * B, 1.14 * A, 1.14 * B, 180, 360, 0, 28),
                [
                    cx + sh + 1.12 * A,
                    hc + 0.95 * B
                ],
                [
                    cx + sh - 1.12 * A,
                    hc + 0.95 * B
                ]
            ];
            p.shadedFill(scarf, col, shade(col, 0.66), c.light, 2.2 * A, 0.3);
            p.inkRing(scarf, c.ow * 0.9, c.thick);
        }
    });
    const blanket = (up)=>({
            over: (p, c)=>{
                if (c.view === "back") return;
                const col = "#5f3a52", cream = "#e6cf98", top = up ? c.chin - 0.06 * c.HH : c.chin + 0.42 * (c.torsoBot - c.chin), bot = c.sole, w = 1.55 * c.ta, hgt = bot - top, N = 14;
                const pts = [];
                for(let i = 0; i <= N; i++){
                    const k = i / N, x = c.tcx - w + 2 * w * k;
                    pts.push([
                        x,
                        top + (0.05 * Math.sin(k * 9) + 0.07 * Math.sin(k * 3.1 + 1) - 0.05) * hgt
                    ]);
                }
                for(let i = 1; i <= 6; i++){
                    const k = i / 6;
                    pts.push([
                        c.tcx + w * (1 + 0.09 * Math.sin(k * 3.14)),
                        top + k * hgt
                    ]);
                }
                for(let i = 1; i <= 6; i++){
                    const k = i / 6;
                    pts.push([
                        c.tcx + w * (1.09 - 0.26 * k) * (1 - 2 * k) + 0 * k,
                        bot - 3 * c.u * Math.sin(k * 6)
                    ]);
                }
                for(let i = 5; i >= 0; i--){
                    const k = i / 6;
                    pts.push([
                        c.tcx - w * (1 + 0.09 * Math.sin(k * 3.14)),
                        top + k * hgt
                    ]);
                }
                p.shadedFill(pts, col, shade(col, 0.6), c.light, 2.6 * c.ta, 0.35);
                p.clip(pts, ()=>{
                    const sx = 0.42 * c.ta, sy = 0.1 * hgt;
                    for(let j = -1; j < 12; j++)for(let k = -1; k < 9; k++){
                        const px = c.tcx - w + (k + (j % 2 ? 0.5 : 0)) * 2 * sx, py = top + j * sy;
                        p.stroke([
                            [
                                px - sx * 0.8,
                                py
                            ],
                            [
                                px,
                                py - sy * 0.8
                            ],
                            [
                                px + sx * 0.8,
                                py
                            ],
                            [
                                px,
                                py + sy * 0.8
                            ],
                            [
                                px - sx * 0.8,
                                py
                            ]
                        ], 1.5 * c.u, cream);
                        p.dot(px, py, 2.1 * c.u, cream);
                    }
                    for(let i = 0; i < 4; i++)p.stroke([
                        [
                            c.tcx - w,
                            top + (0.15 + 0.24 * i) * hgt
                        ],
                        [
                            c.tcx + w,
                            top + (0.1 + 0.24 * i) * hgt
                        ]
                    ], 1.1 * c.u, shade(col, 0.5));
                });
                p.stroke(pts.slice(0, N + 1), 4.2 * c.u, cream);
                p.inkRing(pts, c.ow * 0.9, c.thick);
            }
        });
    registerDetail("selimutLow", blanket(false));
    registerDetail("selimutUp", blanket(true));
};
