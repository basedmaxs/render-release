import { registerDetail, ellPts, rrect, shade } from "./toon.js";
const SHOW = (v)=>v === "front" || v === "threeQuarter";
export const registerStoryDetails = ()=>{
    registerDetail("caping", {
        head: (p, c)=>{
            const { H, cx, hc, u } = c, straw = "#e0be6a", dark = shade(straw, 0.7);
            const topY = hc - 1.25 * H.b, brimY = hc - 0.5 * H.b, rx = 1.75 * H.a;
            const x0 = cx + (c.view === "side" ? -0.15 * H.a : 0);
            p.ell(x0, brimY + 0.04 * H.b, rx, 0.2 * H.b, dark, 1.6 * u);
            const cone = [
                [
                    x0 - rx * 0.96,
                    brimY
                ],
                [
                    x0,
                    topY
                ],
                [
                    x0 + rx * 0.96,
                    brimY
                ],
                ...ellPts(x0, brimY, rx * 0.96, 0.17 * H.b, 0, 180, 0)
            ];
            p.poly(cone, straw, 1.8 * u);
            for(let i = 1; i <= 3; i++){
                const t = i / 4, yy = brimY + (topY - brimY) * t, hw = rx * 0.96 * (1 - t);
                p.stroke([
                    [
                        x0 - hw,
                        yy + 0.1 * H.b * (1 - t)
                    ],
                    [
                        x0,
                        yy + 0.16 * H.b * (1 - t)
                    ],
                    [
                        x0 + hw,
                        yy + 0.1 * H.b * (1 - t)
                    ]
                ], 1.1 * u, dark);
            }
            if (SHOW(c.view)) for (const s of [
                -1,
                1
            ])p.stroke([
                [
                    x0 + s * 0.92 * H.a,
                    hc - 0.35 * H.b
                ],
                [
                    x0 + s * 0.82 * H.a,
                    hc + 0.85 * H.b
                ]
            ], 1.5 * u, "#7b4a2b");
        }
    });
    registerDetail("selendang", {
        over: (p, c)=>{
            if (c.view === "back") return;
            const H = c.torsoBot - c.chin, col = "#6b3f2a", mot = "#e9c46a";
            const a = [
                c.tcx - 0.75 * c.ta,
                c.chin + 0.02 * c.HH
            ], b = [
                c.tcx + 0.7 * c.ta,
                c.chin + 0.78 * H
            ];
            p.band([
                a,
                b
            ], col, 7 * c.u, 1.6 * c.u, "round");
            for(let i = 1; i < 6; i++){
                const t = i / 6;
                p.dot(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1.6 * c.u, mot);
            }
            p.dot(b[0], b[1], 3.6 * c.u, col);
            p.dot(b[0], b[1], 1.8 * c.u, mot);
        }
    });
    registerDetail("badge", {
        over: (p, c)=>{
            if (!SHOW(c.view)) return;
            const H = c.torsoBot - c.chin, by = c.chin + 0.5 * H, lan = "#2f6f4a";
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
};
