import { Pen, registerDetail, ellPts, curve, rrect, shade } from "./toon.js";
export const COSTUME_FRAME = {
    on: false
};
const WHITE = "#f4f1e6", GOLD = "#e0b341", STEEL = "#9aa3ad", LEATHER = "#7a4a2a";
const star = (x, y, R, r, n, rot = -Math.PI / 2)=>{
    const o = [];
    for(let i = 0; i < 2 * n; i++){
        const a = rot + i * Math.PI / n;
        o.push([
            x + (i % 2 ? r : R) * Math.cos(a),
            y + (i % 2 ? r : R) * Math.sin(a)
        ]);
    }
    return o;
};
const part = (p, pts, col, c, R, ink = 0.8)=>{
    p.shadedFill(pts, col, shade(col, 0.66), c.light, R, 0.4);
    p.inkRing(pts, c.ow * ink, c.thick);
};
const hg = (c)=>{
    const side = c.view === "side";
    return {
        A: c.H.a * (side ? 0.88 : 1),
        b: c.H.b,
        cx: c.cx,
        by: c.hc - 0.6 * c.H.b,
        ty: c.hc - c.H.b,
        u: c.u,
        side
    };
};
const col = (c, d)=>c.o.cap ?? d;
const dome = (cx, baseY, rx, ry)=>ellPts(cx, baseY, rx, ry, 180, 360, 0, 24);
const hat = (name, draw)=>registerDetail(name, {
        head: (p, c)=>draw(p, c, hg(c))
    });
const registerAll = ()=>{
    hat("c_hat_toque", (p, c, g)=>{
        const w = "#fbfaf4";
        for (const [dx, dy, rx, ry] of [
            [
                -0.46,
                -0.55,
                0.52,
                0.46
            ],
            [
                0.46,
                -0.55,
                0.52,
                0.46
            ],
            [
                0,
                -0.82,
                0.6,
                0.56
            ]
        ])part(p, ellPts(g.cx + dx * g.A, g.by + dy * g.b, rx * g.A, ry * g.b), w, c, g.A * 0.6);
        const band = rrect(g.cx - 0.82 * g.A, g.by - 0.26 * g.b, g.cx + 0.82 * g.A, g.by + 0.02 * g.b, 3 * g.u);
        p.poly(band, w, 1.8 * g.u);
        for (const s of [
            -0.5,
            0,
            0.5
        ])p.stroke([
            [
                g.cx + s * g.A,
                g.by - 0.24 * g.b
            ],
            [
                g.cx + s * g.A,
                g.by
            ]
        ], 1.3 * g.u, "#cfcabb");
    });
    hat("c_hat_hard", (p, c, g)=>{
        const y = col(c, "#f2c230");
        part(p, dome(g.cx, g.by + 0.02 * g.b, 0.95 * g.A, 0.8 * g.b), y, c, g.A);
        p.stroke([
            [
                g.cx,
                g.ty + 0.1 * g.b
            ],
            [
                g.cx,
                g.by - 0.02 * g.b
            ]
        ], 4 * g.u, shade(y, 0.78));
        p.poly(rrect(g.cx - 1.08 * g.A, g.by - 0.02 * g.b, g.cx + 1.08 * g.A, g.by + 0.13 * g.b, 3 * g.u), shade(y, 0.9), 1.8 * g.u);
    });
    hat("c_hat_fire", (p, c, g)=>{
        const r = col(c, "#d63a2e");
        p.poly([
            [
                g.cx - 1.05 * g.A,
                g.by + 0.02 * g.b
            ],
            [
                g.cx + 1.05 * g.A,
                g.by + 0.02 * g.b
            ],
            [
                g.cx + 1.2 * g.A,
                g.by + 0.2 * g.b
            ],
            [
                g.cx - 1.2 * g.A,
                g.by + 0.2 * g.b
            ]
        ], shade(r, 0.85), 1.8 * g.u);
        part(p, dome(g.cx, g.by + 0.02 * g.b, 0.95 * g.A, 0.82 * g.b), r, c, g.A);
        if (c.view !== "back") {
            p.poly([
                [
                    g.cx - 0.38 * g.A,
                    g.by - 0.12 * g.b
                ],
                [
                    g.cx + 0.38 * g.A,
                    g.by - 0.12 * g.b
                ],
                [
                    g.cx + 0.3 * g.A,
                    g.by - 0.62 * g.b
                ],
                [
                    g.cx,
                    g.by - 0.72 * g.b
                ],
                [
                    g.cx - 0.3 * g.A,
                    g.by - 0.62 * g.b
                ]
            ], WHITE, 1.8 * g.u);
            p.stroke([
                [
                    g.cx - 0.12 * g.A,
                    g.by - 0.52 * g.b
                ],
                [
                    g.cx + 0.12 * g.A,
                    g.by - 0.52 * g.b
                ],
                [
                    g.cx - 0.02 * g.A,
                    g.by - 0.2 * g.b
                ]
            ], 2.4 * g.u, "#c0392b");
        }
    });
    hat("c_hat_cowboy", (p, c, g)=>{
        const b = col(c, "#8a5a32");
        p.poly([
            [
                g.cx - 1.55 * g.A,
                g.by - 0.16 * g.b
            ],
            [
                g.cx - 0.8 * g.A,
                g.by + 0.2 * g.b
            ],
            [
                g.cx + 0.8 * g.A,
                g.by + 0.2 * g.b
            ],
            [
                g.cx + 1.55 * g.A,
                g.by - 0.16 * g.b
            ],
            [
                g.cx + 0.9 * g.A,
                g.by - 0.02 * g.b
            ],
            [
                g.cx - 0.9 * g.A,
                g.by - 0.02 * g.b
            ]
        ], shade(b, 0.85), 2 * g.u);
        part(p, [
            [
                g.cx - 0.58 * g.A,
                g.by
            ],
            [
                g.cx - 0.52 * g.A,
                g.by - 0.7 * g.b
            ],
            [
                g.cx - 0.2 * g.A,
                g.by - 0.84 * g.b
            ],
            [
                g.cx,
                g.by - 0.66 * g.b
            ],
            [
                g.cx + 0.2 * g.A,
                g.by - 0.84 * g.b
            ],
            [
                g.cx + 0.52 * g.A,
                g.by - 0.7 * g.b
            ],
            [
                g.cx + 0.58 * g.A,
                g.by
            ]
        ], b, c, g.A);
        p.stroke([
            [
                g.cx - 0.57 * g.A,
                g.by - 0.14 * g.b
            ],
            [
                g.cx + 0.57 * g.A,
                g.by - 0.14 * g.b
            ]
        ], 4 * g.u, "#3a2616");
    });
    hat("c_hat_wizard", (p, c, g)=>{
        const v = col(c, "#5b3fa0");
        p.poly(ellPts(g.cx, g.by + 0.04 * g.b, 1.28 * g.A, 0.17 * g.b), shade(v, 0.8), 2 * g.u);
        part(p, [
            [
                g.cx - 0.92 * g.A,
                g.by + 0.02 * g.b
            ],
            [
                g.cx - 0.5 * g.A,
                g.by - 0.8 * g.b
            ],
            [
                g.cx - 0.05 * g.A,
                g.by - 1.28 * g.b
            ],
            [
                g.cx + 0.5 * g.A,
                g.by - 1.5 * g.b
            ],
            [
                g.cx + 0.3 * g.A,
                g.by - 1.05 * g.b
            ],
            [
                g.cx + 0.6 * g.A,
                g.by - 0.5 * g.b
            ],
            [
                g.cx + 0.92 * g.A,
                g.by + 0.02 * g.b
            ]
        ], v, c, g.A);
        p.stroke([
            [
                g.cx - 0.9 * g.A,
                g.by - 0.1 * g.b
            ],
            [
                g.cx + 0.9 * g.A,
                g.by - 0.1 * g.b
            ]
        ], 4.5 * g.u, GOLD);
        if (c.view !== "back") for (const [dx, dy, s] of [
            [
                -0.2,
                -0.5,
                9
            ],
            [
                0.35,
                -0.8,
                7
            ],
            [
                -0.05,
                -0.95,
                6
            ]
        ])p.poly(star(g.cx + dx * g.A, g.by + dy * g.b, s * g.u * 0.5, s * g.u * 0.2, 4, 0), "#ffd23f", 1 * g.u);
    });
    hat("c_hat_nurse", (p, c, g)=>{
        p.poly([
            [
                g.cx - 0.6 * g.A,
                g.by + 0.02 * g.b
            ],
            [
                g.cx - 0.5 * g.A,
                g.by - 0.46 * g.b
            ],
            [
                g.cx + 0.5 * g.A,
                g.by - 0.46 * g.b
            ],
            [
                g.cx + 0.6 * g.A,
                g.by + 0.02 * g.b
            ]
        ], "#fbfaf4", 2 * g.u);
        if (c.view === "front" || c.view === "threeQuarter") {
            p.stroke([
                [
                    g.cx,
                    g.by - 0.38 * g.b
                ],
                [
                    g.cx,
                    g.by - 0.1 * g.b
                ]
            ], 3.4 * g.u, "#d63a2e");
            p.stroke([
                [
                    g.cx - 0.14 * g.A,
                    g.by - 0.24 * g.b
                ],
                [
                    g.cx + 0.14 * g.A,
                    g.by - 0.24 * g.b
                ]
            ], 3.4 * g.u, "#d63a2e");
        }
    });
    hat("c_hat_mirror", (p, c, g)=>{
        p.stroke(ellPts(g.cx, c.hc, 0.99 * g.A, 0.99 * g.b, 215, 325, 0, 16), 3.2 * g.u, "#d7dde5");
        if (c.view !== "back") {
            p.ell(g.cx - 0.12 * g.A, g.by - 0.04 * g.b, 0.3 * g.A, 0.3 * g.A, "#e8eef4", 2 * g.u);
            p.ell(g.cx - 0.12 * g.A, g.by - 0.04 * g.b, 0.08 * g.A, 0.08 * g.A, "#6b7385", 0);
        }
    });
    hat("c_hat_beret", (p, c, g)=>{
        const b = col(c, "#b3262c");
        part(p, ellPts(g.cx + 0.18 * g.A, g.by - 0.2 * g.b, 1.02 * g.A, 0.42 * g.b, 0, 360, -0.2), b, c, g.A);
        p.dot(g.cx + 0.45 * g.A, g.by - 0.58 * g.b, 3 * g.u, shade(b, 0.6));
    });
    hat("c_hat_viking", (p, c, g)=>{
        const horn = "#efe3c2";
        for (const s of [
            -1,
            1
        ])p.band(curve([
            g.cx + s * 0.88 * g.A,
            g.by - 0.05 * g.b
        ], [
            g.cx + s * 1.62 * g.A,
            g.by - 0.12 * g.b
        ], [
            g.cx + s * 1.5 * g.A,
            g.by - 0.95 * g.b
        ]), horn, 9 * g.u, 1.8 * g.u, "round");
        part(p, dome(g.cx, g.by + 0.04 * g.b, 0.96 * g.A, 0.78 * g.b), STEEL, c, g.A);
        p.poly(rrect(g.cx - 0.98 * g.A, g.by - 0.04 * g.b, g.cx + 0.98 * g.A, g.by + 0.12 * g.b, 2 * g.u), shade(STEEL, 0.8), 1.8 * g.u);
        if (c.view === "front" || c.view === "threeQuarter") p.stroke([
            [
                g.cx,
                g.by - 0.04 * g.b
            ],
            [
                g.cx,
                g.by + 0.4 * g.b
            ]
        ], 4.5 * g.u, STEEL);
    });
    hat("c_hat_jester", (p, c, g)=>{
        const cs = [
            "#d63a2e",
            "#f2c230",
            "#2f7fcf"
        ], tips = [
            [
                [
                    g.cx - 0.5 * g.A,
                    g.by - 0.05 * g.b
                ],
                [
                    g.cx - 1.4 * g.A,
                    g.by - 0.85 * g.b
                ],
                [
                    g.cx - 1.55 * g.A,
                    g.by - 0.1 * g.b
                ]
            ],
            [
                [
                    g.cx,
                    g.by - 0.2 * g.b
                ],
                [
                    g.cx - 0.1 * g.A,
                    g.by - 1.5 * g.b
                ],
                [
                    g.cx + 0.45 * g.A,
                    g.by - 1.25 * g.b
                ]
            ],
            [
                [
                    g.cx + 0.5 * g.A,
                    g.by - 0.05 * g.b
                ],
                [
                    g.cx + 1.4 * g.A,
                    g.by - 0.85 * g.b
                ],
                [
                    g.cx + 1.55 * g.A,
                    g.by - 0.1 * g.b
                ]
            ]
        ];
        tips.forEach(([a, k, e], i)=>{
            p.band(curve(a, k, e), cs[i], 10 * g.u, 1.8 * g.u, "round");
            p.dot(e[0], e[1], 4 * g.u, GOLD);
        });
        const bd = rrect(g.cx - 0.9 * g.A, g.by - 0.2 * g.b, g.cx + 0.9 * g.A, g.by + 0.06 * g.b, 2 * g.u);
        p.poly(bd, "#2a8a5a", 1.8 * g.u);
        for(let i = -3; i <= 3; i++)p.poly([
            [
                g.cx + i * 0.25 * g.A,
                g.by - 0.07 * g.b
            ],
            [
                g.cx + (i + 0.5) * 0.25 * g.A,
                g.by - 0.18 * g.b
            ],
            [
                g.cx + (i + 1) * 0.25 * g.A,
                g.by - 0.07 * g.b
            ],
            [
                g.cx + (i + 0.5) * 0.25 * g.A,
                g.by + 0.04 * g.b
            ]
        ], i % 2 ? "#f2c230" : "#d63a2e", 0.8 * g.u);
    });
    hat("c_hat_bandana", (p, c, g)=>{
        const r = col(c, "#c8332f");
        p.clip(ellPts(g.cx, c.hc, 1.0 * g.A, 1.0 * g.b), ()=>{
            p.poly([
                [
                    g.cx - 1.1 * g.A,
                    c.hc - 1.1 * g.b
                ],
                [
                    g.cx + 1.1 * g.A,
                    c.hc - 1.1 * g.b
                ],
                [
                    g.cx + 1.1 * g.A,
                    g.by + 0.05 * g.b
                ],
                [
                    g.cx,
                    g.by + 0.14 * g.b
                ],
                [
                    g.cx - 1.1 * g.A,
                    g.by + 0.05 * g.b
                ]
            ], r, 0);
            for (const [dx, dy] of [
                [
                    -0.5,
                    -0.45
                ],
                [
                    0.1,
                    -0.7
                ],
                [
                    0.55,
                    -0.4
                ],
                [
                    -0.1,
                    -0.25
                ],
                [
                    0.7,
                    -0.05
                ],
                [
                    -0.75,
                    -0.1
                ]
            ])p.dot(g.cx + dx * g.A, g.by + dy * g.b, 2.4 * g.u, WHITE);
        });
        p.stroke(ellPts(g.cx, c.hc, 1.0 * g.A, 1.0 * g.b, 195, 345, 0, 20), 2.6 * g.u);
        p.stroke([
            [
                g.cx - 0.98 * g.A,
                g.by + 0.04 * g.b
            ],
            [
                g.cx,
                g.by + 0.14 * g.b
            ],
            [
                g.cx + 0.98 * g.A,
                g.by + 0.04 * g.b
            ]
        ], 2.6 * g.u);
        const kx = g.cx + 1.02 * g.A;
        p.poly([
            [
                kx,
                g.by
            ],
            [
                kx + 0.5 * g.A,
                g.by - 0.2 * g.b
            ],
            [
                kx + 0.42 * g.A,
                g.by + 0.12 * g.b
            ]
        ], r, 1.6 * g.u);
        p.poly([
            [
                kx,
                g.by
            ],
            [
                kx + 0.4 * g.A,
                g.by + 0.32 * g.b
            ],
            [
                kx + 0.2 * g.A,
                g.by + 0.35 * g.b
            ]
        ], r, 1.6 * g.u);
    });
    hat("c_hat_straw", (p, c, g)=>{
        const s = col(c, "#e3c36e");
        p.poly(ellPts(g.cx, g.by + 0.05 * g.b, 1.6 * g.A, 0.3 * g.b), shade(s, 0.88), 2 * g.u);
        part(p, dome(g.cx, g.by + 0.04 * g.b, 0.8 * g.A, 0.62 * g.b), s, c, g.A);
        p.stroke([
            [
                g.cx - 0.78 * g.A,
                g.by - 0.04 * g.b
            ],
            [
                g.cx + 0.78 * g.A,
                g.by - 0.04 * g.b
            ]
        ], 4.5 * g.u, "#c8332f");
        for (const dx of [
            -1.1,
            -0.6,
            0.6,
            1.1
        ])p.stroke([
            [
                g.cx + dx * g.A,
                g.by + 0.0 * g.b
            ],
            [
                g.cx + dx * 1.15 * g.A,
                g.by + 0.2 * g.b
            ]
        ], 1 * g.u, shade(s, 0.7));
    });
    hat("c_hat_pith", (p, c, g)=>{
        const t = col(c, "#d8c8a0");
        part(p, dome(g.cx, g.by + 0.06 * g.b, 1.0 * g.A, 0.86 * g.b), t, c, g.A);
        p.poly([
            [
                g.cx - 1.1 * g.A,
                g.by + 0.04 * g.b
            ],
            [
                g.cx + 1.1 * g.A,
                g.by + 0.04 * g.b
            ],
            [
                g.cx + 1.05 * g.A,
                g.by + 0.2 * g.b
            ],
            [
                g.cx - 1.05 * g.A,
                g.by + 0.2 * g.b
            ]
        ], shade(t, 0.88), 1.8 * g.u);
        p.stroke([
            [
                g.cx - 0.98 * g.A,
                g.by - 0.1 * g.b
            ],
            [
                g.cx + 0.98 * g.A,
                g.by - 0.1 * g.b
            ]
        ], 6 * g.u, "#3f6fa8");
        p.dot(g.cx, g.ty - 0.02 * g.b, 3 * g.u, shade(t, 0.7));
    });
    hat("c_hat_wig", (p, c, g)=>{
        const w = "#f6f3ec", rolls = [
            [
                -0.34,
                -0.9,
                0.3
            ],
            [
                0.34,
                -0.9,
                0.3
            ],
            [
                -0.98,
                -0.25,
                0.3
            ],
            [
                0.98,
                -0.25,
                0.3
            ],
            [
                -1.04,
                0.2,
                0.3
            ],
            [
                1.04,
                0.2,
                0.3
            ],
            [
                -0.96,
                0.62,
                0.27
            ],
            [
                0.96,
                0.62,
                0.27
            ]
        ];
        if (c.view === "back") rolls.push([
            0,
            -0.1,
            0.9
        ]);
        for (const [dx, dy, r] of rolls){
            part(p, ellPts(g.cx + dx * g.A, c.hc + dy * g.b, r * g.A, r * g.A * 0.95), w, c, g.A * 0.3, 0.6);
            p.arc(g.cx + dx * g.A, c.hc + dy * g.b, r * g.A * 0.5, r * g.A * 0.5, 30, 300, 1.2 * g.u, "#bdb7a8");
        }
    });
    hat("c_hat_turban", (p, c, g)=>{
        const t = col(c, "#f08a3c");
        part(p, ellPts(g.cx, g.by - 0.2 * g.b, 1.04 * g.A, 0.78 * g.b), t, c, g.A);
        for (const k of [
            -0.45,
            0,
            0.45
        ])p.stroke(curve([
            g.cx - 1.0 * g.A,
            g.by - 0.2 * g.b + k * 0.4 * g.b
        ], [
            g.cx,
            g.by - 0.45 * g.b + k * 0.9 * g.b
        ], [
            g.cx + 1.0 * g.A,
            g.by - 0.2 * g.b + k * 0.4 * g.b
        ]), 1.4 * g.u, shade(t, 0.6));
        p.poly(rrect(g.cx - 0.98 * g.A, g.by - 0.02 * g.b, g.cx + 0.98 * g.A, g.by + 0.12 * g.b, 2 * g.u), "#e8688a", 1.8 * g.u);
        if (c.view === "front" || c.view === "threeQuarter") {
            p.ell(g.cx, g.by - 0.12 * g.b, 0.14 * g.A, 0.14 * g.A, "#d63a5a", 1.6 * g.u);
            p.dot(g.cx - 0.04 * g.A, g.by - 0.16 * g.b, 1.4 * g.u, WHITE);
        }
    });
    hat("c_hat_nemes", (p, c, g)=>{
        const bl = "#2f6fcf";
        if (c.view !== "side") for (const s of [
            -1,
            1
        ]){
            const x0 = g.cx + s * 0.78 * g.A, x1 = g.cx + s * 1.18 * g.A;
            p.poly([
                [
                    x0,
                    c.hc - 0.3 * g.b
                ],
                [
                    x1,
                    c.hc - 0.3 * g.b
                ],
                [
                    x1,
                    c.hc + 1.5 * g.b
                ],
                [
                    x0,
                    c.hc + 1.5 * g.b
                ]
            ], bl, 2 * g.u);
            for(let i = 0; i < 6; i++)p.stroke([
                [
                    x0,
                    c.hc + (0.0 + i * 0.28) * g.b
                ],
                [
                    x1,
                    c.hc + (0.0 + i * 0.28) * g.b
                ]
            ], 2.4 * g.u, GOLD);
        }
        part(p, dome(g.cx, g.by + 0.02 * g.b, 1.08 * g.A, 0.85 * g.b), bl, c, g.A);
        for(let i = 0; i < 5; i++)p.stroke(curve([
            g.cx - 1.05 * g.A,
            g.by - (0.02 + i * 0.16) * g.b
        ], [
            g.cx,
            g.by - (0.14 + i * 0.2) * g.b
        ], [
            g.cx + 1.05 * g.A,
            g.by - (0.02 + i * 0.16) * g.b
        ]), 2.2 * g.u, GOLD);
        p.poly(rrect(g.cx - 1.0 * g.A, g.by + 0.0 * g.b, g.cx + 1.0 * g.A, g.by + 0.14 * g.b, 2 * g.u), GOLD, 1.6 * g.u);
    });
    hat("c_hat_astro", (p, c, g)=>{
        p.ell(g.cx, c.hc, 1.22 * g.A, 1.2 * g.b, "rgba(170,215,255,0.2)", 3.2 * g.u);
        p.arc(g.cx, c.hc, 1.08 * g.A, 1.06 * g.b, 200, 270, 3 * g.u, "rgba(255,255,255,0.75)");
        p.dot(g.cx - 0.78 * g.A, c.hc - 0.52 * g.b, 2.2 * g.u, "rgba(255,255,255,0.8)");
        p.poly(ellPts(g.cx, c.hc + 1.08 * g.b, 1.05 * g.A, 0.2 * g.b), "#e9edf2", 2.4 * g.u);
    });
    hat("c_hat_beanie", (p, c, g)=>{
        const k = col(c, "#e8a53a");
        part(p, dome(g.cx, g.by + 0.04 * g.b, 0.98 * g.A, 0.74 * g.b), k, c, g.A);
        p.poly(rrect(g.cx - 1.0 * g.A, g.by - 0.04 * g.b, g.cx + 1.0 * g.A, g.by + 0.16 * g.b, 2.5 * g.u), shade(k, 0.85), 1.8 * g.u);
        for(let i = -4; i <= 4; i++)p.stroke([
            [
                g.cx + i * 0.22 * g.A,
                g.by - 0.02 * g.b
            ],
            [
                g.cx + i * 0.22 * g.A,
                g.by + 0.14 * g.b
            ]
        ], 1 * g.u, shade(k, 0.6));
        part(p, ellPts(g.cx, g.ty - 0.1 * g.b, 0.2 * g.A, 0.2 * g.A), "#f4efe2", c, g.A * 0.3, 0.6);
    });
    hat("c_hat_flowers", (p, c, g)=>{
        const pet = [
            "#f6a5c0",
            "#ffffff",
            "#f9d36b",
            "#b7a3f0",
            "#ff8a7a"
        ];
        for(let i = 0; i < 7; i++){
            const a = Math.PI * (1.08 + 0.84 * i / 6), x = g.cx + Math.cos(a) * 0.98 * g.A, y = c.hc + Math.sin(a) * 0.98 * g.b - 0.04 * g.b;
            for(let k = 0; k < 5; k++){
                const t = k / 5 * Math.PI * 2;
                p.ell(x + Math.cos(t) * 3.6 * g.u, y + Math.sin(t) * 3.6 * g.u, 3 * g.u, 3 * g.u, pet[i % 5], 1.1 * g.u);
            }
            p.dot(x, y, 2.2 * g.u, "#f2b230");
        }
    });
    hat("c_hat_hennin", (p, c, g)=>{
        const v = col(c, "#f2a6c6");
        p.stroke(curve([
            g.cx + 0.1 * g.A,
            g.by - 1.4 * g.b
        ], [
            g.cx + 0.9 * g.A,
            g.by - 0.9 * g.b
        ], [
            g.cx + 1.0 * g.A,
            g.by + 0.5 * g.b
        ]), 3 * g.u, "rgba(255,255,255,0.8)");
        part(p, [
            [
                g.cx - 0.55 * g.A,
                g.by + 0.06 * g.b
            ],
            [
                g.cx + 0.1 * g.A,
                g.by - 1.4 * g.b
            ],
            [
                g.cx + 0.62 * g.A,
                g.by + 0.06 * g.b
            ]
        ], v, c, g.A);
        p.stroke([
            [
                g.cx - 0.5 * g.A,
                g.by - 0.0 * g.b
            ],
            [
                g.cx + 0.58 * g.A,
                g.by - 0.0 * g.b
            ]
        ], 3.6 * g.u, GOLD);
    });
    hat("c_hat_robin", (p, c, g)=>{
        const gr = col(c, "#3f8f4a");
        part(p, dome(g.cx, g.by + 0.05 * g.b, 0.98 * g.A, 0.7 * g.b), gr, c, g.A);
        p.poly([
            [
                g.cx - 1.0 * g.A,
                g.by + 0.02 * g.b
            ],
            [
                g.cx + 1.2 * g.A,
                g.by - 0.05 * g.b
            ],
            [
                g.cx + 1.5 * g.A,
                g.by - 0.38 * g.b
            ],
            [
                g.cx + 0.9 * g.A,
                g.by + 0.2 * g.b
            ],
            [
                g.cx - 1.0 * g.A,
                g.by + 0.18 * g.b
            ]
        ], shade(gr, 0.8), 1.8 * g.u);
        p.band(curve([
            g.cx + 0.5 * g.A,
            g.by - 0.2 * g.b
        ], [
            g.cx + 1.2 * g.A,
            g.by - 0.9 * g.b
        ], [
            g.cx + 1.5 * g.A,
            g.by - 0.6 * g.b
        ]), "#d63a2e", 5 * g.u, 1.3 * g.u, "round");
    });
    hat("c_hat_knight", (p, c, g)=>{
        part(p, dome(g.cx, g.by + 0.08 * g.b, 1.0 * g.A, 0.92 * g.b), STEEL, c, g.A);
        p.poly(rrect(g.cx - 1.02 * g.A, g.by - 0.02 * g.b, g.cx + 1.02 * g.A, g.by + 0.14 * g.b, 2 * g.u), shade(STEEL, 0.78), 1.8 * g.u);
        if (c.view === "front" || c.view === "threeQuarter") p.stroke([
            [
                g.cx,
                g.by + 0.02 * g.b
            ],
            [
                g.cx,
                c.hc + 0.12 * g.b
            ]
        ], 5 * g.u, STEEL);
        p.band(curve([
            g.cx,
            g.ty + 0.02 * g.b
        ], [
            g.cx + 0.3 * g.A,
            g.ty - 0.5 * g.b
        ], [
            g.cx + 0.1 * g.A,
            g.ty - 0.15 * g.b
        ]), "#d63a2e", 7 * g.u, 1.5 * g.u, "round");
    });
    hat("c_hat_ninja", (p, c, g)=>{
        p.clip(ellPts(g.cx, c.hc, 1.0 * g.A, 1.0 * g.b), ()=>{
            p.poly([
                [
                    g.cx - 1.2 * g.A,
                    c.hc - 1.2 * g.b
                ],
                [
                    g.cx + 1.2 * g.A,
                    c.hc - 1.2 * g.b
                ],
                [
                    g.cx + 1.2 * g.A,
                    c.hc - 0.2 * g.b
                ],
                [
                    g.cx - 1.2 * g.A,
                    c.hc - 0.2 * g.b
                ]
            ], "#1d1b24", 0);
            p.poly([
                [
                    g.cx - 1.2 * g.A,
                    c.hc + 0.18 * g.b
                ],
                [
                    g.cx + 1.2 * g.A,
                    c.hc + 0.18 * g.b
                ],
                [
                    g.cx + 1.2 * g.A,
                    c.hc + 1.2 * g.b
                ],
                [
                    g.cx - 1.2 * g.A,
                    c.hc + 1.2 * g.b
                ]
            ], "#1d1b24", 0);
            if (c.view === "back") p.ell(g.cx, c.hc, 1.2 * g.A, 1.2 * g.b, "#1d1b24", 0);
        });
        p.stroke(ellPts(g.cx, c.hc, 1.0 * g.A, 1.0 * g.b), 3 * g.u);
    });
    hat("c_hat_goggles", (p, c, g)=>{
        if (c.view === "back") return;
        p.stroke([
            [
                g.cx - 1.0 * g.A,
                g.by - 0.1 * g.b
            ],
            [
                g.cx + 1.0 * g.A,
                g.by - 0.1 * g.b
            ]
        ], 3.4 * g.u, "#3a3a44");
        for (const s of c.view === "side" ? [
            0.2
        ] : [
            -0.42,
            0.42
        ]){
            p.ell(g.cx + s * g.A, g.by - 0.1 * g.b, 0.3 * g.A, 0.3 * g.A, "rgba(120,220,140,0.55)", 3 * g.u);
            p.dot(g.cx + (s - 0.1) * g.A, g.by - 0.2 * g.b, 2 * g.u, WHITE);
        }
    });
    registerDetail("c_dblbreast", {
        torso: (p, c)=>{
            if (!COSTUME_FRAME.on || c.view !== "front" && c.view !== "threeQuarter") return;
            p.stroke([
                [
                    c.x(0.02),
                    c.y(0.04)
                ],
                [
                    c.x(0.02),
                    c.y(0.98)
                ]
            ], 1.8 * c.u, "#cfcabb");
            for (const s of [
                -1,
                1
            ])for (const f of [
                0.22,
                0.46,
                0.7
            ]){
                p.dot(c.x(s * 0.34), c.y(f), 3.2 * c.u, "#e9e5d8");
                p.dot(c.x(s * 0.34), c.y(f), 1.4 * c.u, "#bdb7a8");
            }
        }
    });
    registerDetail("c_kerchief", {
        over: (p, c)=>{
            if (c.view === "back") return;
            p.poly([
                [
                    c.tcx - 0.5 * c.ta,
                    c.chin + 0.02 * c.HH
                ],
                [
                    c.tcx + 0.5 * c.ta,
                    c.chin + 0.02 * c.HH
                ],
                [
                    c.tcx,
                    c.chin + 0.3 * c.HH
                ]
            ], "#d63a2e", 1.8 * c.u);
        }
    });
    registerDetail("c_vest", {
        torso: (p, c)=>{
            if (c.view === "back") {
                p.stroke([
                    [
                        c.x(-0.5),
                        c.y(0.05)
                    ],
                    [
                        c.x(-0.5),
                        c.y(1)
                    ]
                ], 4 * c.u, "#d9dde2");
                p.stroke([
                    [
                        c.x(0.5),
                        c.y(0.05)
                    ],
                    [
                        c.x(0.5),
                        c.y(1)
                    ]
                ], 4 * c.u, "#d9dde2");
                return;
            }
            for (const s of [
                -1,
                1
            ])p.stroke([
                [
                    c.x(s * 0.55),
                    c.y(0.0)
                ],
                [
                    c.x(s * 0.55),
                    c.y(1)
                ]
            ], 4.5 * c.u, "#d9dde2");
            p.stroke([
                [
                    c.x(-1),
                    c.y(0.76)
                ],
                [
                    c.x(1),
                    c.y(0.76)
                ]
            ], 4.5 * c.u, "#d9dde2");
            p.stroke([
                [
                    c.x(-1),
                    c.y(0.9)
                ],
                [
                    c.x(1),
                    c.y(0.9)
                ]
            ], 3.5 * c.u, "#f2c230");
        }
    });
    registerDetail("c_stripes", {
        torso: (p, c)=>{
            for (const [f, w] of [
                [
                    0.62,
                    5
                ],
                [
                    0.84,
                    5
                ]
            ]){
                p.stroke([
                    [
                        c.x(-1),
                        c.y(f)
                    ],
                    [
                        c.x(1),
                        c.y(f)
                    ]
                ], w * c.u, "#f2c230");
                p.stroke([
                    [
                        c.x(-1),
                        c.y(f)
                    ],
                    [
                        c.x(1),
                        c.y(f)
                    ]
                ], 1.4 * c.u, "#d9dde2");
            }
        }
    });
    registerDetail("c_star", {
        over: (p, c)=>{
            if (c.view === "back" || c.view === "side") return;
            const x = c.tcx + 0.42 * c.ta, y = c.chin + 0.36 * c.HH;
            p.poly(star(x, y, 7.5 * c.u, 3.2 * c.u, 5), GOLD, 1.6 * c.u);
        }
    });
    registerDetail("c_stetho", {
        over: (p, c)=>{
            if (c.view === "back") return;
            const t = "#2b2d38";
            p.stroke(curve([
                c.tcx - 0.45 * c.ta,
                c.chin - 0.02 * c.HH
            ], [
                c.tcx - 0.6 * c.ta,
                c.chin + 0.7 * c.HH
            ], [
                c.tcx - 0.1 * c.ta,
                c.chin + 0.62 * c.HH
            ]), 2.4 * c.u, t);
            p.stroke(curve([
                c.tcx + 0.45 * c.ta,
                c.chin - 0.02 * c.HH
            ], [
                c.tcx + 0.7 * c.ta,
                c.chin + 0.5 * c.HH
            ], [
                c.tcx - 0.1 * c.ta,
                c.chin + 0.62 * c.HH
            ]), 2.4 * c.u, t);
            p.ell(c.tcx - 0.1 * c.ta, c.chin + 0.68 * c.HH, 5.5 * c.u, 5.5 * c.u, "#c9d2dc", 1.8 * c.u);
        }
    });
    registerDetail("c_labpocket", {
        torso: (p, c)=>{
            if (!COSTUME_FRAME.on || c.view !== "front" && c.view !== "threeQuarter") return;
            p.poly(rrect(c.x(0.18), c.y(0.5), c.x(0.66), c.y(0.76), 2 * c.u), "#e9eef3", 1.6 * c.u);
            p.stroke([
                [
                    c.x(0.3),
                    c.y(0.46)
                ],
                [
                    c.x(0.3),
                    c.y(0.58)
                ]
            ], 1.6 * c.u, "#2f6fd6");
            p.stroke([
                [
                    c.x(0.42),
                    c.y(0.46)
                ],
                [
                    c.x(0.42),
                    c.y(0.58)
                ]
            ], 1.6 * c.u, "#d63a2e");
        }
    });
    registerDetail("c_bowtie", {
        over: (p, c)=>{
            if (c.view === "back") return;
            const y = c.chin + 0.06 * c.HH;
            p.poly([
                [
                    c.tcx,
                    y
                ],
                [
                    c.tcx - 0.34 * c.ta,
                    y - 0.1 * c.HH
                ],
                [
                    c.tcx - 0.34 * c.ta,
                    y + 0.1 * c.HH
                ]
            ], "#b3262c", 1.6 * c.u);
            p.poly([
                [
                    c.tcx,
                    y
                ],
                [
                    c.tcx + 0.34 * c.ta,
                    y - 0.1 * c.HH
                ],
                [
                    c.tcx + 0.34 * c.ta,
                    y + 0.1 * c.HH
                ]
            ], "#b3262c", 1.6 * c.u);
            p.dot(c.tcx, y, 3 * c.u, "#7a1a20");
        }
    });
    registerDetail("c_stars", {
        torso: (p, c)=>{
            for (const [x, y, s] of [
                [
                    -0.55,
                    0.3,
                    5
                ],
                [
                    0.45,
                    0.2,
                    4
                ],
                [
                    0.1,
                    0.55,
                    5.5
                ],
                [
                    -0.4,
                    0.78,
                    4
                ],
                [
                    0.6,
                    0.72,
                    4.5
                ]
            ])p.poly(star(c.x(x), c.y(y), s * c.u, s * 0.4 * c.u, 5), "#ffd23f", 1 * c.u);
        }
    });
    registerDetail("c_toolbelt", {
        over: (p, c)=>{
            if (c.view === "back") return;
            const y = c.torsoBot - 0.16 * c.HH;
            p.poly(rrect(c.tcx - 1.02 * c.ta, y, c.tcx + 1.02 * c.ta, y + 0.12 * c.HH, 2 * c.u), LEATHER, 1.6 * c.u);
            for (const s of [
                -0.55,
                0.5
            ])p.poly(rrect(c.tcx + s * c.ta - 0.18 * c.ta, y + 0.04 * c.HH, c.tcx + s * c.ta + 0.18 * c.ta, y + 0.3 * c.HH, 2 * c.u), shade(LEATHER, 0.8), 1.5 * c.u);
        }
    });
    registerDetail("c_mailbag", {
        over: (p, c)=>{
            if (c.view === "back") return;
            p.band([
                [
                    c.tcx - 0.75 * c.ta,
                    c.chin + 0.02 * c.HH
                ],
                [
                    c.tcx + 0.7 * c.ta,
                    c.torsoBot - 0.18 * c.HH
                ]
            ], LEATHER, 5 * c.u, 1.5 * c.u, "round");
            const bx = c.tcx + 0.75 * c.ta, by = c.torsoBot - 0.4 * c.HH;
            p.poly(rrect(bx - 0.4 * c.ta, by, bx + 0.45 * c.ta, by + 0.4 * c.HH, 3 * c.u), shade(LEATHER, 0.85), 1.8 * c.u);
            p.poly([
                [
                    bx - 0.4 * c.ta,
                    by
                ],
                [
                    bx + 0.45 * c.ta,
                    by
                ],
                [
                    bx + 0.02 * c.ta,
                    by + 0.18 * c.HH
                ]
            ], LEATHER, 1.6 * c.u);
            p.poly(rrect(bx - 0.18 * c.ta, by - 0.08 * c.HH, bx + 0.28 * c.ta, by + 0.04 * c.HH, 1 * c.u), "#fbfaf4", 1.2 * c.u);
        }
    });
    registerDetail("c_astrosuit", {
        torso: (p, c)=>{
            if (c.view !== "front" && c.view !== "threeQuarter") return;
            p.poly(rrect(c.x(-0.5), c.y(0.3), c.x(0.5), c.y(0.62), 3 * c.u), "#cfd6de", 1.6 * c.u);
            p.dot(c.x(-0.22), c.y(0.46), 4 * c.u, "#d63a2e");
            p.dot(c.x(0.22), c.y(0.46), 4 * c.u, "#2f7fcf");
            p.stroke([
                [
                    c.x(-1),
                    c.y(0.84)
                ],
                [
                    c.x(1),
                    c.y(0.84)
                ]
            ], 3 * c.u, "#9aa3ad");
        }
    });
    registerDetail("c_apronbib", {
        over: (p, c)=>{
            if (c.view === "back") return;
            const y = c.chin + 0.5 * (c.torsoBot - c.chin), a = c.o.apron ?? "#f4f1e6";
            p.poly([
                [
                    c.tcx - 0.7 * c.ta,
                    y
                ],
                [
                    c.tcx + 0.7 * c.ta,
                    y
                ],
                [
                    c.tcx + 0.8 * c.ta,
                    c.torsoBot
                ],
                [
                    c.tcx - 0.8 * c.ta,
                    c.torsoBot
                ]
            ], a, 1.8 * c.u);
            p.stroke([
                [
                    c.tcx - 0.7 * c.ta,
                    y
                ],
                [
                    c.tcx + 0.7 * c.ta,
                    y
                ]
            ], 2 * c.u, shade(a, 0.7));
        }
    });
    registerDetail("c_heart", {
        torso: (p, c)=>{
            if (c.view !== "front" && c.view !== "threeQuarter") return;
            const x = c.x(0.4), y = c.y(0.3), s = 4.6 * c.u, pts = [];
            for(let i = 0; i < 24; i++){
                const t = i / 24 * Math.PI * 2;
                pts.push([
                    x + s * Math.pow(Math.sin(t), 3),
                    y - s / 16 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
                ]);
            }
            p.poly(pts, "#e8434f", 1.2 * c.u);
        }
    });
    const sv = (c)=>c.view === "side" ? 0.7 : 1;
    const skirt = (p, c, color, top, len, flare, zig = false)=>{
        const k = sv(c), y0 = c.torsoBot - top * c.HH, y1 = c.torsoBot + len * c.HH, xt = 1.0 * c.ta * k, xb = (1 + flare) * c.ta * k, ym = (y0 + y1) / 2;
        const pts = [
            [
                c.tcx - xt,
                y0
            ],
            [
                c.tcx + xt,
                y0
            ],
            [
                c.tcx + (xt + xb) / 2 * 1.02,
                ym
            ]
        ];
        if (zig) for(let i = 0; i <= 6; i++)pts.push([
            c.tcx + xb - i * 2 * xb / 6,
            y1 + (i % 2 ? 0.07 * c.HH : 0)
        ]);
        else pts.push([
            c.tcx + xb,
            y1
        ], [
            c.tcx - xb,
            y1
        ]);
        pts.push([
            c.tcx - (xt + xb) / 2 * 1.02,
            ym
        ]);
        part(p, pts, color, c, c.ta * 1.4);
        return {
            y0,
            y1,
            xb
        };
    };
    const coat = (name, o)=>registerDetail(name, {
            over: (p, c)=>{
                const j = c.o.jacket, { y0, y1 } = skirt(p, c, j, 0.34, o.len, o.flare);
                const trim = o.trim ?? shade(j, 0.55);
                if (c.view === "back") {
                    if (COSTUME_FRAME.on) {
                        p.stroke([
                            [
                                c.tcx,
                                y0
                            ],
                            [
                                c.tcx,
                                y1
                            ]
                        ], 1.8 * c.u, shade(j, 0.55));
                        if (o.tails) p.stroke([
                            [
                                c.tcx,
                                y0 + 0.2 * c.HH
                            ],
                            [
                                c.tcx - 0.18 * c.ta,
                                y1
                            ]
                        ], 1.6 * c.u, shade(j, 0.45));
                    }
                    p.stroke([
                        [
                            c.tcx - 1.0 * c.ta,
                            y1 - 0.03 * c.HH
                        ],
                        [
                            c.tcx + 1.0 * c.ta,
                            y1 - 0.03 * c.HH
                        ]
                    ], 2.4 * c.u, trim);
                    return;
                }
                p.stroke([
                    [
                        c.tcx - (1 + o.flare) * c.ta * sv(c),
                        y1 - 0.02 * c.HH
                    ],
                    [
                        c.tcx + (1 + o.flare) * c.ta * sv(c),
                        y1 - 0.02 * c.HH
                    ]
                ], 3 * c.u, trim);
                if (c.view === "side") return;
                if (o.inner) p.poly([
                    [
                        c.tcx - 0.34 * c.ta,
                        c.chin + 0.0 * c.HH
                    ],
                    [
                        c.tcx + 0.34 * c.ta,
                        c.chin + 0.0 * c.HH
                    ],
                    [
                        c.tcx + 0.07 * c.ta,
                        c.torsoBot - 0.1 * c.HH
                    ],
                    [
                        c.tcx - 0.07 * c.ta,
                        c.torsoBot - 0.1 * c.HH
                    ]
                ], o.inner, 1.6 * c.u);
                if (COSTUME_FRAME.on && o.lapel) for (const s of [
                    -1,
                    1
                ])p.poly([
                    [
                        c.tcx + s * 0.34 * c.ta,
                        c.chin - 0.04 * c.HH
                    ],
                    [
                        c.tcx + s * 0.7 * c.ta,
                        c.chin + 0.06 * c.HH
                    ],
                    [
                        c.tcx + s * 0.22 * c.ta,
                        c.chin + 0.5 * c.HH
                    ],
                    [
                        c.tcx + s * 0.1 * c.ta,
                        c.chin + 0.3 * c.HH
                    ]
                ], shade(j, 0.78), 1.6 * c.u);
                if (COSTUME_FRAME.on) p.stroke([
                    [
                        c.tcx,
                        o.inner ? c.torsoBot - 0.1 * c.HH : c.chin + 0.05 * c.HH
                    ],
                    [
                        c.tcx,
                        y1 - 0.03 * c.HH
                    ]
                ], 1.8 * c.u, shade(j, 0.5));
                const bc = c.o.buttons ?? GOLD, n = !COSTUME_FRAME.on ? 0 : Math.max(3, Math.round(0.5 + (y1 - c.chin) / (0.32 * c.HH)));
                for(let i = 0; i < n; i++)for (const sx of o.button === "double" ? [
                    -0.34,
                    0.34
                ] : [
                    0
                ]){
                    const yy = c.chin + 0.28 * c.HH + i * 0.27 * c.HH;
                    if (yy < y1 - 0.1 * c.HH) {
                        p.dot(c.tcx + sx * c.ta, yy, 3.2 * c.u, "#120c18");
                        p.dot(c.tcx + sx * c.ta, yy, 2.3 * c.u, bc);
                    }
                }
                if (o.belt) p.band([
                    [
                        c.tcx - 1.02 * c.ta,
                        c.torsoBot - 0.28 * c.HH
                    ],
                    [
                        c.tcx + 1.02 * c.ta,
                        c.torsoBot - 0.28 * c.HH
                    ]
                ], o.belt, 5 * c.u, 1.5 * c.u);
                if (COSTUME_FRAME.on && o.pockets) for (const s of [
                    -1,
                    1
                ])p.stroke([
                    [
                        c.tcx + s * 0.45 * c.ta,
                        c.torsoBot + 0.06 * c.HH
                    ],
                    [
                        c.tcx + s * 0.8 * c.ta,
                        c.torsoBot + 0.1 * c.HH
                    ]
                ], 2 * c.u, shade(j, 0.5));
                if (COSTUME_FRAME.on && o.collar) p.poly([
                    [
                        c.tcx - 0.5 * c.ta,
                        c.chin - 0.02 * c.HH
                    ],
                    [
                        c.tcx + 0.5 * c.ta,
                        c.chin - 0.02 * c.HH
                    ],
                    [
                        c.tcx + 0.34 * c.ta,
                        c.chin + 0.12 * c.HH
                    ],
                    [
                        c.tcx - 0.34 * c.ta,
                        c.chin + 0.12 * c.HH
                    ]
                ], o.collar, 1.5 * c.u);
            }
        });
    coat("c_coat_lab", {
        len: 0.75,
        flare: 0.14,
        button: "single",
        lapel: true,
        pockets: true,
        trim: "#cfd6de"
    });
    coat("c_coat_lab_short", {
        len: 0.5,
        flare: 0.1,
        button: "single",
        lapel: true,
        pockets: true,
        trim: "#cfd6de"
    });
    coat("c_coat_turnout", {
        len: 0.7,
        flare: 0.16,
        button: "double",
        belt: "#2b2b2b",
        trim: "#f2c230"
    });
    coat("c_coat_sherwani", {
        len: 0.85,
        flare: 0.1,
        button: "single",
        collar: "#e0b341",
        trim: "#e0b341"
    });
    coat("c_coat_tail", {
        len: 0.5,
        flare: 0.06,
        button: "single",
        lapel: true,
        tails: true,
        inner: "#f4f1e6"
    });
    coat("c_coat_cardigan", {
        len: 0.28,
        flare: 0.08,
        button: "single",
        inner: "#f4f1e6",
        trim: "#5a2a40"
    });
    registerDetail("c_robe", {
        over: (p, c)=>{
            const j = c.o.jacket, { y1, xb } = skirt(p, c, j, 0.36, 1.0, 0.55);
            p.stroke([
                [
                    c.tcx - xb,
                    y1 - 0.04 * c.HH
                ],
                [
                    c.tcx + xb,
                    y1 - 0.04 * c.HH
                ]
            ], 4 * c.u, c.o.trim ?? GOLD);
            if (c.view === "back") return;
            p.stroke([
                [
                    c.tcx - 1.02 * c.ta,
                    c.torsoBot - 0.3 * c.HH
                ],
                [
                    c.tcx + 1.02 * c.ta,
                    c.torsoBot - 0.3 * c.HH
                ]
            ], 3.6 * c.u, "#e8d9a8");
            if (c.view !== "side") {
                p.poly([
                    [
                        c.tcx - 0.42 * c.ta,
                        c.chin - 0.02 * c.HH
                    ],
                    [
                        c.tcx + 0.42 * c.ta,
                        c.chin - 0.02 * c.HH
                    ],
                    [
                        c.tcx,
                        c.chin + 0.42 * c.HH
                    ]
                ], c.o.shirt ?? "#f4f1e6", 1.6 * c.u);
            }
        }
    });
    registerDetail("c_apron_full", {
        over: (p, c)=>{
            if (c.view === "back") {
                p.stroke([
                    [
                        c.tcx - 0.6 * c.ta,
                        c.chin + 0.05 * c.HH
                    ],
                    [
                        c.tcx + 0.6 * c.ta,
                        c.torsoBot - 0.3 * c.HH
                    ]
                ], 2.6 * c.u, c.o.apron ?? "#5a6a8a");
                return;
            }
            const a = c.o.apron ?? "#3b4a6a", k = sv(c), y0 = c.chin + 0.34 * c.HH, y1 = c.torsoBot + 0.62 * c.HH;
            for (const s of [
                -1,
                1
            ])p.stroke([
                [
                    c.tcx + s * 0.5 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + s * 0.62 * c.ta * k,
                    c.chin + 0.0 * c.HH
                ]
            ], 2.6 * c.u, shade(a, 0.7));
            part(p, [
                [
                    c.tcx - 0.58 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + 0.58 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + 0.92 * c.ta * k,
                    c.torsoBot - 0.25 * c.HH
                ],
                [
                    c.tcx + 1.0 * c.ta * k,
                    y1
                ],
                [
                    c.tcx - 1.0 * c.ta * k,
                    y1
                ],
                [
                    c.tcx - 0.92 * c.ta * k,
                    c.torsoBot - 0.25 * c.HH
                ]
            ], a, c, c.ta);
            if (c.view !== "side") {
                p.poly(rrect(c.tcx - 0.45 * c.ta, c.torsoBot - 0.05 * c.HH, c.tcx + 0.45 * c.ta, c.torsoBot + 0.3 * c.HH, 2 * c.u), shade(a, 0.82), 1.4 * c.u);
                p.stroke([
                    [
                        c.tcx - 0.58 * c.ta,
                        c.torsoBot - 0.25 * c.HH
                    ],
                    [
                        c.tcx + 0.58 * c.ta,
                        c.torsoBot - 0.25 * c.HH
                    ]
                ], 2.4 * c.u, shade(a, 0.6));
            }
        }
    });
    const vest = (name, fringe)=>registerDetail(name, {
            over: (p, c)=>{
                const v = c.o.bib ?? "#6a4a2a", k = sv(c);
                if (c.view === "back") {
                    part(p, [
                        [
                            c.tcx - 0.95 * c.ta,
                            c.chin + 0.04 * c.HH
                        ],
                        [
                            c.tcx + 0.95 * c.ta,
                            c.chin + 0.04 * c.HH
                        ],
                        [
                            c.tcx + 0.98 * c.ta,
                            c.torsoBot
                        ],
                        [
                            c.tcx - 0.98 * c.ta,
                            c.torsoBot
                        ]
                    ], v, c, c.ta);
                    return;
                }
                for (const s of [
                    -1,
                    1
                ]){
                    part(p, [
                        [
                            c.tcx + s * 0.95 * c.ta * k,
                            c.chin + 0.03 * c.HH
                        ],
                        [
                            c.tcx + s * 0.4 * c.ta * k,
                            c.chin + 0.0 * c.HH
                        ],
                        [
                            c.tcx + s * 0.14 * c.ta * k,
                            c.torsoBot - 0.02 * c.HH
                        ],
                        [
                            c.tcx + s * 0.98 * c.ta * k,
                            c.torsoBot + 0.04 * c.HH
                        ]
                    ], v, c, c.ta * 0.7, 0.7);
                    if (fringe) for(let i = 0; i < 6; i++)p.stroke([
                        [
                            c.tcx + s * (0.2 + i * 0.13) * c.ta * k,
                            c.torsoBot + 0.03 * c.HH
                        ],
                        [
                            c.tcx + s * (0.2 + i * 0.13) * c.ta * k,
                            c.torsoBot + 0.16 * c.HH
                        ]
                    ], 1.6 * c.u, shade(v, 0.8));
                }
                if (COSTUME_FRAME.on && c.view !== "side") for(let i = 0; i < 3; i++)p.dot(c.tcx + 0.16 * c.ta, c.chin + (0.4 + i * 0.28) * c.HH, 2.4 * c.u, GOLD);
            }
        });
    vest("c_vest_open", false);
    vest("c_vest_fringe", true);
    registerDetail("c_tunic", {
        over: (p, c)=>{
            const j = c.o.jacket, { y1, xb } = skirt(p, c, j, 0.3, 0.42, 0.22, true);
            p.band([
                [
                    c.tcx - 1.02 * c.ta,
                    c.torsoBot - 0.2 * c.HH
                ],
                [
                    c.tcx + 1.02 * c.ta,
                    c.torsoBot - 0.2 * c.HH
                ]
            ], LEATHER, 5.5 * c.u, 1.5 * c.u);
            if (c.view !== "back" && c.view !== "side") {
                p.dot(c.tcx, c.torsoBot - 0.2 * c.HH, 4.5 * c.u, GOLD);
            }
            if (c.o.fur) p.ell(c.tcx, c.chin + 0.04 * c.HH, 0.98 * c.ta, 0.17 * c.HH, "#e9e1d0", 1.8 * c.u);
            void y1;
            void xb;
        }
    });
    registerDetail("c_armor", {
        over: (p, c)=>{
            const k = sv(c);
            for(let i = 0; i < 4; i++)p.poly(rrect(c.tcx - (0.95 + i * 0.04) * c.ta * k, c.torsoBot - 0.1 * c.HH + i * 0.14 * c.HH, c.tcx + (0.95 + i * 0.04) * c.ta * k, c.torsoBot + 0.06 * c.HH + i * 0.14 * c.HH, 3 * c.u), i % 2 ? shade(STEEL, 0.85) : STEEL, 1.6 * c.u);
            part(p, [
                [
                    c.tcx - 0.98 * c.ta * k,
                    c.chin + 0.03 * c.HH
                ],
                [
                    c.tcx + 0.98 * c.ta * k,
                    c.chin + 0.03 * c.HH
                ],
                [
                    c.tcx + 0.88 * c.ta * k,
                    c.torsoBot - 0.05 * c.HH
                ],
                [
                    c.tcx - 0.88 * c.ta * k,
                    c.torsoBot - 0.05 * c.HH
                ]
            ], STEEL, c, c.ta);
            if (c.view !== "back" && c.view !== "side") {
                p.stroke([
                    [
                        c.tcx - 0.3 * c.ta,
                        c.chin + 0.5 * c.HH
                    ],
                    [
                        c.tcx + 0.3 * c.ta,
                        c.chin + 0.5 * c.HH
                    ]
                ], 5 * c.u, "#d63a2e");
            }
            for (const s of c.view === "side" ? [
                0
            ] : [
                -1,
                1
            ])p.ell(c.tcx + s * 1.0 * c.ta, c.chin + 0.12 * c.HH, 0.34 * c.ta, 0.2 * c.HH, STEEL, 1.8 * c.u);
        }
    });
    registerDetail("c_kilt", {
        over: (p, c)=>{
            const k = sv(c), y0 = c.torsoBot - 0.3 * c.HH, y1 = c.torsoBot + 0.85 * c.HH;
            part(p, [
                [
                    c.tcx - 0.86 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + 0.86 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + 1.18 * c.ta * k,
                    y1
                ],
                [
                    c.tcx - 1.18 * c.ta * k,
                    y1
                ]
            ], "#fbf8ee", c, c.ta, 0.7);
            for(let i = -3; i <= 3; i++)p.stroke([
                [
                    c.tcx + i * 0.26 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + i * 0.34 * c.ta * k,
                    y1
                ]
            ], 1.1 * c.u, "#d8d1bd");
            p.band([
                [
                    c.tcx - 0.9 * c.ta * k,
                    y0
                ],
                [
                    c.tcx + 0.9 * c.ta * k,
                    y0
                ]
            ], GOLD, 5 * c.u, 1.5 * c.u);
            if (c.view === "front" || c.view === "threeQuarter") for (const [r, col2] of [
                [
                    0.98,
                    GOLD
                ],
                [
                    0.78,
                    "#2f6fcf"
                ],
                [
                    0.58,
                    "#d63a2e"
                ]
            ])p.stroke(ellPts(c.tcx, c.chin - 0.02 * c.HH, r * c.ta, r * 0.55 * c.HH, 10, 170, 0, 20), 5 * c.u, col2);
        }
    });
    registerDetail("c_wings", {
        over: (p, c)=>{
            if (c.view === "back" || c.view === "side") return;
            const x = c.tcx + 0.4 * c.ta, y = c.chin + 0.34 * c.HH;
            for (const s of [
                -1,
                1
            ])p.poly([
                [
                    x,
                    y
                ],
                [
                    x + s * 9 * c.u,
                    y - 4 * c.u
                ],
                [
                    x + s * 10 * c.u,
                    y + 1 * c.u
                ],
                [
                    x + s * 3 * c.u,
                    y + 3 * c.u
                ]
            ], GOLD, 1.2 * c.u);
            p.ell(x, y, 2.6 * c.u, 2.6 * c.u, GOLD, 1.2 * c.u);
            for (const k of [
                0,
                1
            ])p.stroke([
                [
                    c.tcx - 0.9 * c.ta,
                    c.torsoBot - 0.3 * c.HH + k * 0.1 * c.HH
                ],
                [
                    c.tcx + 0.9 * c.ta,
                    c.torsoBot - 0.3 * c.HH + k * 0.1 * c.HH
                ]
            ], 2.4 * c.u, GOLD);
        }
    });
    registerDetail("c_motley", {
        torso: (p, c)=>{
            if (c.view === "side") return;
            p.poly([
                [
                    c.x(-1.2),
                    c.y(-0.1)
                ],
                [
                    c.x(0),
                    c.y(-0.1)
                ],
                [
                    c.x(0),
                    c.y(1.1)
                ],
                [
                    c.x(-1.2),
                    c.y(1.1)
                ]
            ], c.o.bib ?? "#2f7fcf", 0);
            for(let r = 0; r < 3; r++)for(let q = -2; q <= 2; q++){
                const xx = c.x(q * 0.4 + r % 2 * 0.2), yy = c.y(0.2 + r * 0.3);
                p.poly([
                    [
                        xx,
                        yy - 6 * c.u
                    ],
                    [
                        xx + 5 * c.u,
                        yy
                    ],
                    [
                        xx,
                        yy + 6 * c.u
                    ],
                    [
                        xx - 5 * c.u,
                        yy
                    ]
                ], (q + r) % 2 ? "#f2c230" : "rgba(0,0,0,0.18)", 0.9 * c.u);
            }
        },
        over: (p, c)=>{
            if (c.view === "back") return;
            for(let i = -3; i <= 3; i++)p.poly([
                [
                    c.tcx + i * 0.28 * c.ta - 0.14 * c.ta,
                    c.chin - 0.02 * c.HH
                ],
                [
                    c.tcx + i * 0.28 * c.ta + 0.14 * c.ta,
                    c.chin - 0.02 * c.HH
                ],
                [
                    c.tcx + i * 0.28 * c.ta,
                    c.chin + 0.2 * c.HH
                ]
            ], i % 2 ? "#f2c230" : "#d63a2e", 1.4 * c.u);
        }
    });
};
registerAll();
const SK = "#26272b";
const base = (o)=>({
        pants: "#2b2f3a",
        boots: "#2a2630",
        style: "plain",
        hat: null,
        ...o
    });
export const COSTUMES = {
    chef: base({
        jacket: "#f6f4ec",
        pants: "#4a4f5c",
        apron: "#3b4a6a",
        moustache: "#2b1d18",
        details: [
            "c_hat_toque",
            "c_dblbreast",
            "c_kerchief",
            "c_apron_full"
        ],
        gender: "m",
        build: "stout"
    }),
    firefighter: base({
        jacket: "#e5a52a",
        pants: "#3a3f4a",
        boots: "#2b2b2b",
        details: [
            "c_hat_fire",
            "c_stripes",
            "c_coat_turnout"
        ],
        gender: "m",
        glasses: "#1d1d22"
    }),
    police: base({
        jacket: "#2a3f6f",
        belt: "#141820",
        pants: "#1f2a45",
        hat: "peaked",
        cap: "#22345f",
        hatCol: "#141820",
        details: [
            "c_star"
        ],
        gender: "m"
    }),
    builder: base({
        jacket: "#d9dde2",
        style: "overalls",
        bib: "#f08a2c",
        pants: "#46505e",
        boots: "#4a3a2a",
        details: [
            "c_hat_hard",
            "c_vest",
            "c_toolbelt"
        ],
        gender: "m",
        moustache: "#3a2a22"
    }),
    scientist: base({
        jacket: "#f4f7fa",
        pants: "#3a3f4a",
        hat: "hair",
        hair: "#e9e9f0",
        hairCut: "tufts",
        details: [
            "c_hat_goggles",
            "c_coat_lab",
            "c_labpocket"
        ],
        gender: "m"
    }),
    doctor: base({
        jacket: "#f4f7fa",
        pants: "#3b4a5a",
        hat: "hair",
        hair: "#3a2a22",
        hairCut: "swept",
        details: [
            "c_hat_mirror",
            "c_coat_lab_short",
            "c_stetho"
        ],
        gender: "m"
    }),
    nurse: base({
        jacket: "#f6a5c0",
        pants: "#f6a5c0",
        boots: "#f4f1ea",
        dress: "#f6a5c0",
        hat: "hair",
        hair: "#7a4a2a",
        hairCut: "bob",
        details: [
            "c_hat_nurse",
            "c_heart"
        ],
        gender: "f"
    }),
    teacher: base({
        jacket: "#8a3b5a",
        dress: "#4a2f3f",
        hat: "hair",
        hair: "#5a3b2a",
        hairCut: "bun",
        glasses: "#1d1d22",
        details: [
            "c_coat_cardigan"
        ],
        gender: "f"
    }),
    astronaut: base({
        jacket: "#e9edf2",
        pants: "#e9edf2",
        boots: "#9aa3ad",
        details: [
            "c_hat_astro",
            "c_astrosuit"
        ],
        gender: "m"
    }),
    pilot: base({
        jacket: "#1f2a45",
        pants: "#1b2238",
        hat: "peaked",
        cap: "#1b2238",
        hatCol: "#e0b341",
        goggles: "#3a3a44",
        details: [
            "c_wings"
        ],
        gender: "m",
        moustache: "#2b1d18"
    }),
    judge: base({
        jacket: "#1d1b24",
        shirt: "#f4f1e6",
        pants: "#1d1b24",
        trim: "#f4f1e6",
        details: [
            "c_hat_wig",
            "c_robe"
        ],
        gender: "m",
        build: "stout"
    }),
    farmer: base({
        jacket: "#d8c9a6",
        style: "overalls",
        bib: "#3f6aa8",
        pants: "#6a5a48",
        boots: "#5a3b2a",
        details: [
            "c_hat_straw"
        ],
        gender: "m"
    }),
    mailman: base({
        jacket: "#3f7fcf",
        pants: "#2b3a5a",
        details: [
            "c_hat_pith",
            "c_mailbag"
        ],
        gender: "m"
    }),
    waiter: base({
        jacket: "#f4f1e6",
        pants: SK,
        apron: "#f4f1e6",
        hat: "hair",
        hair: "#1c1c22",
        hairCut: "slick",
        bib: "#1d1b24",
        details: [
            "c_vest_open",
            "c_bowtie",
            "c_apron_full"
        ],
        gender: "m",
        moustache: "#1c1c22"
    }),
    barista: base({
        jacket: "#f4f1e6",
        pants: SK,
        apron: "#8a5a32",
        details: [
            "c_hat_beanie",
            "c_apron_full"
        ],
        cap: "#e8a53a",
        gender: "f"
    }),
    cowboy: base({
        jacket: "#d8c9a6",
        pants: "#46505e",
        boots: "#3a2616",
        bib: "#6a4a2a",
        details: [
            "c_hat_cowboy",
            "c_vest_open",
            "c_kerchief"
        ],
        cap: "#8a5a32",
        moustache: "#5a3b2a",
        gender: "m"
    }),
    sheriff: base({
        jacket: "#c9c0a0",
        pants: "#3a3f4a",
        boots: "#3a2616",
        bib: "#4a3a2a",
        details: [
            "c_hat_cowboy",
            "c_vest_open",
            "c_star"
        ],
        cap: "#c9b48a",
        moustache: "#9a9a9a",
        gender: "m"
    }),
    viking: base({
        jacket: "#7a5a3a",
        pants: "#4a3a2a",
        boots: "#3a2616",
        fur: true,
        details: [
            "c_hat_viking",
            "c_tunic"
        ],
        beard: "#d9702f",
        beardScale: 1,
        gender: "m",
        build: "stout"
    }),
    knight: base({
        jacket: "#4a525c",
        pants: "#6a7480",
        boots: "#4a525c",
        details: [
            "c_hat_knight",
            "c_armor"
        ],
        gender: "m",
        build: "stout"
    }),
    pharaoh: base({
        jacket: "#f1ead8",
        pants: "#f1ead8",
        boots: "#c9a24f",
        details: [
            "c_hat_nemes",
            "c_kilt"
        ],
        gender: "m"
    }),
    maharaja: base({
        jacket: "#2a8a8a",
        pants: "#f4f1e6",
        boots: "#5a3b2a",
        details: [
            "c_hat_turban",
            "c_coat_sherwani"
        ],
        cap: "#f08a3c",
        moustache: "#1c1c22",
        mustacheCurl: true,
        gender: "m"
    }),
    ninja: base({
        jacket: "#1d1b24",
        pants: "#1d1b24",
        boots: "#1d1b24",
        sash: "#c8332f",
        details: [
            "c_hat_ninja"
        ],
        gender: "m"
    }),
    wizard: base({
        jacket: "#5b3fa0",
        pants: "#5b3fa0",
        shirt: "#f4f1e6",
        trim: "#e0b341",
        details: [
            "c_hat_wizard",
            "c_stars",
            "c_robe"
        ],
        beard: "#e9e9f0",
        beardScale: 1,
        gender: "m",
        build: "stout"
    }),
    witch: base({
        jacket: "#26272b",
        pants: "#26272b",
        shirt: "#6a3fa0",
        trim: "#6a3fa0",
        details: [
            "c_hat_wizard",
            "c_robe"
        ],
        cap: "#2b2433",
        gender: "f"
    }),
    jester: base({
        jacket: "#d63a2e",
        bib: "#2f7fcf",
        pants: "#f2c230",
        boots: "#2a8a5a",
        details: [
            "c_hat_jester",
            "c_motley"
        ],
        gender: "m"
    }),
    princess: base({
        jacket: "#f2a6c6",
        pants: "#f2a6c6",
        dress: "#f2a6c6",
        boots: "#c25a7a",
        hat: "hair",
        hair: "#e8c45a",
        hairCut: "long",
        details: [
            "c_hat_hennin"
        ],
        gender: "f"
    }),
    robin: base({
        jacket: "#3f8f4a",
        pants: "#6a5a48",
        boots: "#5a3b2a",
        details: [
            "c_hat_robin",
            "c_tunic"
        ],
        cap: "#3f8f4a",
        gender: "m"
    }),
    hippie: base({
        jacket: "#7a4a9a",
        pants: "#4a6a8a",
        boots: "#8a5a3a",
        bib: "#8a5a3a",
        hat: "hair",
        hair: "#7a4a2a",
        hairCut: "long",
        details: [
            "c_hat_flowers",
            "c_vest_fringe"
        ],
        emblem: [
            "#e8434f",
            "#f2c230",
            "#3aa65a",
            "#2f7fcf"
        ],
        gender: "f"
    }),
    pirate: base({
        jacket: "#c8332f",
        style: "pirate",
        shirt: "#f4f1e6",
        pants: "#3a2a22",
        boots: "#2a1d16",
        details: [
            "c_hat_bandana"
        ],
        cap: "#c8332f",
        beard: "#2b1d18",
        eyepatch: true,
        gender: "m"
    }),
    gentleman: base({
        jacket: "#26272b",
        pants: "#26272b",
        hat: "tophat",
        hatCol: "#1d1b24",
        moustache: "#1c1c22",
        details: [
            "c_coat_tail",
            "c_bowtie"
        ],
        gender: "m"
    })
};
export const COSTUME_NAMES = Object.keys(COSTUMES);
export const costume = (name, over = {})=>({
        ...COSTUMES[name],
        ...over
    });
