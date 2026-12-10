import { registerDetail, ellPts, curve, rrect, shade } from "./toon.js";
export const registerStoryDetails = ()=>{
    registerDetail("caping", {
        head: (p, c)=>{
            const { H, cx, hc, u } = c, straw = "#d9b36a", dark = shade(straw, 0.68);
            const bx = 1.78 * H.a, by = 0.3 * H.b, y0 = hc - 0.62 * H.b;
            const cone = [
                [
                    cx - bx,
                    y0 + 0.02 * H.b
                ],
                [
                    cx - 0.06 * H.a,
                    hc - 2.05 * H.b
                ],
                [
                    cx + 0.06 * H.a,
                    hc - 2.05 * H.b
                ],
                [
                    cx + bx,
                    y0 + 0.02 * H.b
                ]
            ];
            const brim = ellPts(cx, y0, bx, by, 0, 360, 0, 40);
            p.shadedFill(brim, straw, dark, c.light, bx, 0.35);
            p.inkRing(brim, c.ow * 0.9, c.thick);
            p.shadedFill(cone, straw, dark, c.light, bx, 0.45);
            p.clip(cone, ()=>{
                for(let i = 1; i <= 5; i++){
                    const t = i / 6, yy = y0 - t * (y0 - (hc - 2.05 * H.b));
                    p.stroke([
                        [
                            cx - bx * (1 - t),
                            yy
                        ],
                        [
                            cx + bx * (1 - t),
                            yy
                        ]
                    ], 1.3 * u, dark);
                }
            });
            p.inkRing(cone, c.ow * 0.9, c.thick);
            if (c.view === "front" || c.view === "threeQuarter") for (const s of [
                -1,
                1
            ])p.stroke(curve([
                cx + s * 0.9 * H.a,
                y0 + 0.12 * H.b
            ], [
                cx + s * 0.95 * H.a,
                hc + 0.6 * H.b
            ], [
                cx + s * 0.6 * H.a,
                hc + 1.02 * H.b
            ]), 1.6 * u, "#7a4a2a");
        }
    });
    registerDetail("handuk", {
        over: (p, c)=>{
            const col = "#f2efe6", H = c.torsoBot - c.chin;
            const pts = rrect(c.tcx - 0.95 * c.ta, c.chin - 0.01 * c.HH, c.tcx + 0.95 * c.ta, c.chin + 0.2 * H, 5 * c.u);
            p.shadedFill(pts, col, shade(col, 0.74), c.light, 1.2 * c.ta, 0.4);
            p.clip(pts, ()=>{
                for(let i = 0; i < 3; i++)p.stroke([
                    [
                        c.tcx - 0.95 * c.ta,
                        c.chin + (0.05 + i * 0.05) * H
                    ],
                    [
                        c.tcx + 0.95 * c.ta,
                        c.chin + (0.05 + i * 0.05) * H
                    ]
                ], 1.2 * c.u, "#d86a4a");
            });
            p.inkRing(pts, c.ow * 0.8, c.thick);
        }
    });
};
