import * as THREE from "three";
const HASHF = new Set((typeof location !== "undefined" ? location.hash : "").replace("#", "").split(",").filter(Boolean));
export const PBR_ON = !HASHF.has("nopbr");
export const PBR_NAMES = [
    "stone_blocks",
    "cobble",
    "planks",
    "dirt",
    "sand",
    "grass",
    "strata",
    "plaster",
    "roof_tiles",
    "metal_plate"
];
const hash = (a, b, s)=>{
    let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 1274126177);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
};
const pnoise = (N, px, py, seed)=>{
    const lat = new Float32Array(px * py);
    for(let j = 0; j < py; j++)for(let i = 0; i < px; i++)lat[j * px + i] = hash(i, j, seed);
    const out = new Float32Array(N * N);
    for(let y = 0; y < N; y++){
        const fy = y * py / N, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty), r0 = iy % py * px, r1 = (iy + 1) % py * px;
        for(let x = 0; x < N; x++){
            const fx = x * px / N, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx), i0 = ix % px, i1 = (ix + 1) % px;
            const a = lat[r0 + i0] + (lat[r0 + i1] - lat[r0 + i0]) * sx, b = lat[r1 + i0] + (lat[r1 + i1] - lat[r1 + i0]) * sx;
            out[y * N + x] = a + (b - a) * sy;
        }
    }
    return out;
};
const fbm = (N, seed, oct)=>{
    const out = new Float32Array(N * N);
    let tot = 0;
    oct.forEach(([px, py, a], k)=>{
        const n = pnoise(N, px, py, seed * 31 + k * 7 + 1);
        for(let i = 0; i < out.length; i++)out[i] += n[i] * a;
        tot += a;
    });
    for(let i = 0; i < out.length; i++)out[i] /= tot;
    return out;
};
const rgb = (hex)=>{
    const c = new THREE.Color(hex);
    c.convertLinearToSRGB();
    return [
        c.r,
        c.g,
        c.b
    ];
};
const mix3 = (a, b, t)=>[
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
    ];
const sstep = (a, b, x)=>{
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const ramp = (stops, v)=>{
    const s = stops.map(([t, h])=>[
            t,
            rgb(h)
        ]);
    if (v <= s[0][0]) return s[0][1];
    for(let i = 1; i < s.length; i++)if (v <= s[i][0]) return mix3(s[i - 1][1], s[i][1], (v - s[i - 1][0]) / (s[i][0] - s[i - 1][0]));
    return s[s.length - 1][1];
};
const blur = (src, N, r)=>{
    const tmp = new Float32Array(N * N), out = new Float32Array(N * N), w = 2 * r + 1;
    for(let y = 0; y < N; y++){
        let s = 0;
        for(let k = -r; k <= r; k++)s += src[y * N + (k + N) % N];
        for(let x = 0; x < N; x++){
            tmp[y * N + x] = s / w;
            s += src[y * N + (x + r + 1) % N] - src[y * N + (x - r + N) % N];
        }
    }
    for(let x = 0; x < N; x++){
        let s = 0;
        for(let k = -r; k <= r; k++)s += tmp[(k + N) % N * N + x];
        for(let y = 0; y < N; y++){
            out[y * N + x] = s / w;
            s += tmp[(y + r + 1) % N * N + x] - tmp[(y - r + N) % N * N + x];
        }
    }
    return out;
};
const voronoi = (N, G, seed, jitter = 0.85)=>{
    const F1 = new Float32Array(N * N), F2 = new Float32Array(N * N), ID = new Float32Array(N * N);
    const px = new Float32Array(G * G), py = new Float32Array(G * G);
    for(let j = 0; j < G; j++)for(let i = 0; i < G; i++){
        px[j * G + i] = i + 0.5 + (hash(i, j, seed) - 0.5) * jitter;
        py[j * G + i] = j + 0.5 + (hash(i, j, seed + 99) - 0.5) * jitter;
    }
    for(let y = 0; y < N; y++)for(let x = 0; x < N; x++){
        const u = x * G / N, v = y * G / N, cx = Math.floor(u), cy = Math.floor(v);
        let d1 = 9, d2 = 9, id = 0;
        for(let dj = -1; dj <= 1; dj++)for(let di = -1; di <= 1; di++){
            const gi = cx + di, gj = cy + dj, wi = (gi % G + G) % G, wj = (gj % G + G) % G, k = wj * G + wi;
            const ox = px[k] + (gi - wi), oy = py[k] + (gj - wj), d = Math.hypot(u - ox, v - oy);
            if (d < d1) {
                d2 = d1;
                d1 = d;
                id = hash(wi, wj, seed + 5);
            } else if (d < d2) d2 = d;
        }
        const o = y * N + x;
        F1[o] = d1;
        F2[o] = d2;
        ID[o] = id;
    }
    return {
        F1,
        F2,
        ID
    };
};
const newRaw = (N)=>({
        h: new Float32Array(N * N),
        c: new Float32Array(N * N * 3),
        r: new Float32Array(N * N).fill(0.8)
    });
const put3 = (R, o, c, k = 1)=>{
    R.c[o * 3] = c[0] * k;
    R.c[o * 3 + 1] = c[1] * k;
    R.c[o * 3 + 2] = c[2] * k;
};
const GEN = {
    stone_blocks (N) {
        const R = newRaw(N), rows = 6, rh = N / rows, fine = fbm(N, 3, [
            [
                64,
                64,
                1
            ],
            [
                128,
                128,
                0.6
            ],
            [
                256,
                256,
                0.35
            ]
        ]), mid = fbm(N, 4, [
            [
                8,
                8,
                1
            ],
            [
                16,
                16,
                0.5
            ]
        ]), streak = fbm(N, 5, [
            [
                24,
                3,
                1
            ],
            [
                48,
                6,
                0.5
            ]
        ]);
        const pal = [
            "#b4aca0",
            "#a39b90",
            "#c0b8ab",
            "#9a9388",
            "#aaa296"
        ].map(rgb), mortar = rgb("#6e675f"), g = N * 0.013, bev = N * 0.03;
        for(let r = 0; r < rows; r++){
            const widths = [];
            let sum = 0;
            while(sum < N - N * 0.1){
                const w = N * (0.2 + hash(r, widths.length, 11) * 0.22);
                widths.push(w);
                sum += w;
            }
            const sc = N / (sum + (N - sum));
            const edges = [
                0
            ];
            let acc = 0;
            widths.forEach((w)=>{
                acc += w * (N / sum);
                edges.push(acc);
            });
            void sc;
            const off = hash(r, 77, 3) * 0.3 * N;
            for(let y = Math.floor(r * rh); y < Math.floor((r + 1) * rh); y++)for(let x = 0; x < N; x++){
                const xs = (x + off) % N;
                let b = 0;
                while(b < edges.length - 2 && xs >= edges[b + 1])b++;
                const dx = Math.min(xs - edges[b], edges[b + 1] - xs), dy = Math.min(y - r * rh, (r + 1) * rh - y), d = Math.min(dx, dy), o = y * N + x, id = hash(r, b, 21);
                const inGroove = d < g, e = sstep(g, g + bev, d), n = fine[o], m = mid[o];
                R.h[o] = inGroove ? 0 : 0.35 + 0.45 * e + 0.2 * n + 0.1 * (id - 0.5);
                const base = pal[Math.floor(id * pal.length) % pal.length], k = 0.82 + 0.3 * m + 0.14 * (n - 0.5) - 0.22 * (1 - streak[o]) * 0.6;
                if (inGroove) put3(R, o, mortar, 0.8 + 0.3 * n);
                else put3(R, o, base, k * (0.92 + 0.1 * e));
                R.r[o] = inGroove ? 0.98 : 0.78 + 0.2 * n;
            }
        }
        R.ns = 5;
        return R;
    },
    cobble (N) {
        const R = newRaw(N), V = voronoi(N, 11, 8, 0.7), fine = fbm(N, 9, [
            [
                48,
                48,
                1
            ],
            [
                128,
                128,
                0.5
            ]
        ]), mid = fbm(N, 10, [
            [
                6,
                6,
                1
            ],
            [
                14,
                14,
                0.5
            ]
        ]);
        const pal = [
            "#8d8a86",
            "#a09a90",
            "#7b7f88",
            "#9a8f82",
            "#b0a89a",
            "#76726c"
        ].map(rgb), gap = rgb("#2e2a26");
        for(let o = 0; o < N * N; o++){
            const d = V.F2[o] - V.F1[o], dome = sstep(0.0, 0.34, d), id = V.ID[o];
            R.h[o] = dome * (0.7 + 0.3 * fine[o]) - 0.1 * (1 - dome);
            const base = pal[Math.floor(id * pal.length) % pal.length], k = 0.78 + 0.3 * mid[o] + 0.18 * (fine[o] - 0.5) + 0.15 * (id - 0.5);
            put3(R, o, mix3(gap, base, sstep(0.02, 0.22, d)), k * (0.55 + 0.45 * dome));
            R.r[o] = 0.92 - 0.2 * dome * fine[o];
        }
        R.ns = 6;
        return R;
    },
    planks (N) {
        const R = newRaw(N), nb = 6, bh = N / nb, grain = fbm(N, 12, [
            [
                3,
                110,
                1
            ],
            [
                6,
                220,
                0.7
            ],
            [
                2,
                40,
                0.9
            ],
            [
                9,
                330,
                0.4
            ]
        ]), big = fbm(N, 13, [
            [
                4,
                4,
                1
            ],
            [
                10,
                10,
                0.4
            ]
        ]), knots = fbm(N, 14, [
            [
                12,
                12,
                1
            ]
        ]);
        const pal = [
            "#8a5a36",
            "#7a4c2c",
            "#96633c",
            "#6f4529",
            "#82552f"
        ].map(rgb), gapc = rgb("#1c120b");
        for(let r = 0; r < nb; r++){
            const j = hash(r, 1, 5) * N, id = hash(r, 2, 6), len = N * (0.75 + hash(r, 3, 7) * 0.25);
            for(let y = Math.floor(r * bh); y < Math.floor((r + 1) * bh); y++)for(let x = 0; x < N; x++){
                const o = y * N + x, dy = Math.min(y - r * bh, (r + 1) * bh - y), xs = (x + j) % N, seg = Math.floor(xs / len), dj = Math.min(xs - seg * len, (seg + 1) * len - xs);
                const gap = Math.min(dy, dj * 0.6) < N * 0.0035, bid = hash(r, seg, 9), gr = grain[o];
                R.h[o] = gap ? 0 : 0.6 + 0.3 * gr + 0.08 * (bid - 0.5) + 0.1 * sstep(0.62, 0.8, knots[o]);
                const base = pal[Math.floor((id * 0.5 + bid * 0.5) * pal.length) % pal.length], k = 0.62 + 0.75 * gr + 0.2 * (big[o] - 0.5) - 0.2 * sstep(0.7, 0.85, knots[o]);
                if (gap) put3(R, o, gapc, 1);
                else put3(R, o, base, k * (0.92 + 0.08 * sstep(0, N * 0.01, dy)));
                R.r[o] = gap ? 1 : 0.6 + 0.28 * gr;
            }
        }
        R.ns = 2.2;
        return R;
    },
    dirt (N) {
        const R = newRaw(N), a = fbm(N, 15, [
            [
                4,
                4,
                1
            ],
            [
                8,
                8,
                0.7
            ],
            [
                16,
                16,
                0.5
            ],
            [
                64,
                64,
                0.35
            ],
            [
                200,
                200,
                0.2
            ]
        ]), p = voronoi(N, 40, 16, 0.9), c = fbm(N, 17, [
            [
                6,
                6,
                1
            ],
            [
                12,
                12,
                0.6
            ]
        ]);
        for(let o = 0; o < N * N; o++){
            const peb = p.ID[o] > 0.82 ? sstep(0.34, 0.12, p.F1[o]) : 0;
            R.h[o] = 0.3 + 0.5 * a[o] + 0.35 * peb;
            const col = ramp([
                [
                    0,
                    "#5a3a22"
                ],
                [
                    0.45,
                    "#9a6a3c"
                ],
                [
                    0.75,
                    "#c18a52"
                ],
                [
                    1,
                    "#d8a56c"
                ]
            ], a[o] * 0.8 + 0.2 * c[o]);
            put3(R, o, peb > 0.2 ? mix3(col, rgb("#a79a8a"), 0.6 * peb) : col, 0.9 + 0.2 * a[o]);
            R.r[o] = 0.96;
        }
        R.ns = 4;
        return R;
    },
    sand (N) {
        const R = newRaw(N), rip = fbm(N, 18, [
            [
                10,
                3,
                1
            ],
            [
                22,
                7,
                0.5
            ]
        ]), g = fbm(N, 19, [
            [
                200,
                200,
                1
            ],
            [
                90,
                90,
                0.5
            ]
        ]), m = fbm(N, 20, [
            [
                3,
                3,
                1
            ],
            [
                8,
                8,
                0.5
            ]
        ]);
        for(let o = 0; o < N * N; o++){
            const rp = Math.abs(Math.sin(rip[o] * 40)) * 0.5;
            R.h[o] = 0.5 + 0.3 * rp + 0.12 * g[o];
            put3(R, o, ramp([
                [
                    0,
                    "#b8743c"
                ],
                [
                    0.5,
                    "#df9a55"
                ],
                [
                    1,
                    "#f0b878"
                ]
            ], 0.4 + 0.45 * m[o] + 0.18 * (g[o] - 0.5) + 0.12 * rp), 1);
            R.r[o] = 0.93;
        }
        R.ns = 2;
        return R;
    },
    grass (N) {
        const R = newRaw(N), bl = fbm(N, 21, [
            [
                160,
                24,
                1
            ],
            [
                300,
                40,
                0.6
            ]
        ]), m = fbm(N, 22, [
            [
                4,
                4,
                1
            ],
            [
                10,
                10,
                0.6
            ],
            [
                30,
                30,
                0.3
            ]
        ]), cl = fbm(N, 23, [
            [
                14,
                14,
                1
            ]
        ]), fl = voronoi(N, 36, 24, 1);
        for(let o = 0; o < N * N; o++){
            const dry = sstep(0.55, 0.8, m[o]);
            R.h[o] = 0.35 + 0.6 * bl[o];
            let col = ramp([
                [
                    0,
                    "#1f3d14"
                ],
                [
                    0.4,
                    "#3f7a22"
                ],
                [
                    0.75,
                    "#6aa83a"
                ],
                [
                    1,
                    "#9bcf52"
                ]
            ], bl[o] * 0.75 + 0.25 * m[o]);
            col = mix3(col, rgb("#a08a4a"), dry * 0.5);
            if (cl[o] > 0.68) col = mix3(col, rgb("#2f8a3a"), 0.4);
            if (fl.ID[o] > 0.93 && fl.F1[o] < 0.07) col = rgb(fl.ID[o] > 0.965 ? "#f4e9a8" : "#e8e8f0");
            put3(R, o, col, 0.85 + 0.25 * bl[o]);
            R.r[o] = 0.9;
        }
        R.ns = 3;
        return R;
    },
    strata (N) {
        const R = newRaw(N), warp = fbm(N, 25, [
            [
                2,
                2,
                1
            ],
            [
                5,
                4,
                0.5
            ],
            [
                12,
                6,
                0.25
            ]
        ]), fine = fbm(N, 26, [
            [
                48,
                6,
                1
            ],
            [
                120,
                14,
                0.5
            ]
        ]), ero = fbm(N, 27, [
            [
                40,
                2,
                1
            ],
            [
                90,
                3,
                0.5
            ]
        ]), col = fbm(N, 28, [
            [
                2,
                5,
                1
            ],
            [
                4,
                11,
                0.5
            ]
        ]);
        const bands = 9;
        for(let y = 0; y < N; y++)for(let x = 0; x < N; x++){
            const o = y * N + x, t = y / N * bands + warp[o] * 1.6, fr = t - Math.floor(t), id = hash(Math.floor(t) % bands, 0, 31), edge = sstep(0, 0.1, fr) * sstep(1, 0.88, fr);
            R.h[o] = 0.3 + 0.35 * fr + 0.3 * fine[o] * edge + 0.2 * ero[o];
            const c0 = ramp([
                [
                    0,
                    "#3b2a6a"
                ],
                [
                    0.3,
                    "#8a2f7a"
                ],
                [
                    0.55,
                    "#d4506a"
                ],
                [
                    0.8,
                    "#f08a4a"
                ],
                [
                    1,
                    "#f8b070"
                ]
            ], (id * 0.7 + col[o] * 0.5) % 1);
            put3(R, o, c0, (0.72 + 0.35 * edge) * (0.8 + 0.3 * fine[o]) * (0.85 + 0.25 * ero[o]));
            R.r[o] = 0.88;
        }
        R.ns = 5;
        return R;
    },
    plaster (N) {
        const R = newRaw(N), a = fbm(N, 29, [
            [
                3,
                3,
                1
            ],
            [
                7,
                7,
                0.7
            ],
            [
                20,
                20,
                0.4
            ],
            [
                80,
                80,
                0.3
            ]
        ]), st = fbm(N, 30, [
            [
                6,
                2,
                1
            ],
            [
                12,
                5,
                0.5
            ]
        ]), ch = voronoi(N, 18, 31, 1);
        for(let o = 0; o < N * N; o++){
            const chip = ch.ID[o] > 0.9 ? sstep(0.25, 0.05, ch.F1[o]) : 0;
            R.h[o] = 0.55 + 0.3 * a[o] - 0.3 * chip;
            put3(R, o, mix3(ramp([
                [
                    0,
                    "#c9bfae"
                ],
                [
                    1,
                    "#efe6d6"
                ]
            ], a[o]), rgb("#7e7260"), 0.35 * sstep(0.45, 0.85, st[o]) + 0.6 * chip), 0.92 + 0.15 * a[o]);
            R.r[o] = 0.9;
        }
        R.ns = 2.5;
        return R;
    },
    roof_tiles (N) {
        const R = newRaw(N), rows = 10, cols = 8, rh = N / rows, cw = N / cols, n = fbm(N, 32, [
            [
                40,
                40,
                1
            ],
            [
                100,
                100,
                0.5
            ]
        ]), m = fbm(N, 33, [
            [
                5,
                5,
                1
            ],
            [
                11,
                11,
                0.5
            ]
        ]);
        for(let y = 0; y < N; y++)for(let x = 0; x < N; x++){
            const o = y * N + x, r = Math.floor(y / rh), fy = (y - r * rh) / rh, xs = x + r % 2 * cw * 0.5, c = Math.floor(xs % N / cw), fx = (xs % N - c * cw) / cw, id = hash(r, c, 34);
            const curve = Math.sqrt(Math.max(0, 1 - Math.pow(fx * 2 - 1, 2))), lip = sstep(0, 0.28, fy), side = sstep(0, 0.08, Math.min(fx, 1 - fx));
            R.h[o] = (0.25 + 0.6 * lip * (0.5 + 0.5 * curve)) * (0.6 + 0.4 * side) + 0.08 * n[o];
            put3(R, o, ramp([
                [
                    0,
                    "#6a2a1c"
                ],
                [
                    0.5,
                    "#a8442a"
                ],
                [
                    1,
                    "#c8663a"
                ]
            ], id * 0.6 + m[o] * 0.5), (0.55 + 0.45 * lip * side) * (0.85 + 0.2 * n[o]));
            R.r[o] = 0.75 + 0.2 * n[o];
        }
        R.ns = 4;
        return R;
    },
    metal_plate (N) {
        const R = newRaw(N), br = fbm(N, 35, [
            [
                2,
                160,
                1
            ],
            [
                4,
                300,
                0.6
            ]
        ]), m = fbm(N, 36, [
            [
                5,
                5,
                1
            ],
            [
                12,
                12,
                0.6
            ]
        ]), sc = voronoi(N, 6, 37, 0.3);
        for(let o = 0; o < N * N; o++){
            const x = o % N, y = o / N | 0, seam = Math.min(Math.abs(x * 2 % N - N / 2) / N, 1), riv = Math.hypot(x * 12 % N / N - 0.5, y * 12 % N / N - 0.5) < 0.12 && x % (N / 2) < N * 0.07 ? 1 : 0;
            R.h[o] = 0.5 + 0.1 * br[o] + 0.3 * riv - 0.25 * (sc.F2[o] - sc.F1[o] < 0.03 ? 1 : 0);
            put3(R, o, ramp([
                [
                    0,
                    "#5a5f68"
                ],
                [
                    1,
                    "#a8aeb8"
                ]
            ], br[o] * 0.6 + m[o] * 0.4), 0.9 + 0.2 * (riv ? 1 : 0) - 0.12 * (1 - seam) * 0);
            R.r[o] = 0.3 + 0.35 * m[o] + 0.1 * br[o];
        }
        R.metal = 1;
        R.ns = 2;
        return R;
    }
};
const tex = (data, N, srgb)=>{
    const cv = document.createElement("canvas");
    cv.width = cv.height = N;
    const g = cv.getContext("2d");
    const id = g.createImageData(N, N);
    id.data.set(data);
    g.putImageData(id, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.needsUpdate = true;
    return t;
};
const CACHE = new Map();
export function pbrSet(name, N = 1024) {
    const key = `${name}|${N}`;
    const hit = CACHE.get(key);
    if (hit) return hit;
    const R = GEN[name](N), A = new Uint8ClampedArray(N * N * 4), Nm = new Uint8ClampedArray(N * N * 4), Ar = new Uint8ClampedArray(N * N * 4), cav = blur(R.h, N, Math.max(3, N >> 7)), ns = R.ns ?? 3;
    let mean = 0;
    for(let y = 0; y < N; y++)for(let x = 0; x < N; x++){
        const o = y * N + x, xl = y * N + (x - 1 + N) % N, xr = y * N + (x + 1) % N, yu = (y - 1 + N) % N * N + x, yd = (y + 1) % N * N + x;
        const dhdu = (R.h[xr] - R.h[xl]) * 0.5 * N * 0.012 * ns, dhdv = (R.h[yu] - R.h[yd]) * 0.5 * N * 0.012 * ns, il = 1 / Math.hypot(dhdu, dhdv, 1);
        const q = o * 4;
        Nm[q] = (-dhdu * il * 0.5 + 0.5) * 255;
        Nm[q + 1] = (-dhdv * il * 0.5 + 0.5) * 255;
        Nm[q + 2] = (il * 0.5 + 0.5) * 255;
        Nm[q + 3] = 255;
        const r = Math.min(1, R.c[o * 3]), gg = Math.min(1, R.c[o * 3 + 1]), b = Math.min(1, R.c[o * 3 + 2]);
        A[q] = r * 255;
        A[q + 1] = gg * 255;
        A[q + 2] = b * 255;
        A[q + 3] = 255;
        mean += 0.2126 * r + 0.7152 * gg + 0.0722 * b;
        const ao = Math.min(1, Math.max(0, 1 - Math.max(0, cav[o] - R.h[o]) * 3.2));
        Ar[q] = ao * 255;
        Ar[q + 1] = R.r[o] * 255;
        Ar[q + 2] = (R.metal ?? 0) * 255;
        Ar[q + 3] = 255;
    }
    const out = {
        albedo: tex(A, N, true),
        normal: tex(Nm, N, false),
        arm: tex(Ar, N, false),
        mean: mean / (N * N)
    };
    CACHE.set(key, out);
    return out;
}
export async function loadPbr(id, fallback = "plaster", base = "tex/") {
    const L = new THREE.TextureLoader(), get = (suffix, srgb)=>new Promise((ok)=>L.load(`${base}${id}/${id}_${suffix}.jpg`, (t)=>{
                t.wrapS = t.wrapT = THREE.RepeatWrapping;
                t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
                t.anisotropy = 8;
                t.needsUpdate = true;
                ok(t);
            }, undefined, ()=>ok(null)));
    const [albedo, normal, arm] = await Promise.all([
        get("diff", true),
        get("nor", false),
        get("arm", false)
    ]);
    if (!albedo) {
        console.warn(`pbr: ${id} not found under ${base}, using the procedural ${fallback}`);
        return pbrSet(fallback);
    }
    return {
        albedo,
        normal,
        arm,
        mean: 0.5
    };
}
const FLAT_N = (()=>{
    const t = new THREE.DataTexture(new Uint8Array([
        128,
        128,
        255,
        255
    ]), 1, 1);
    t.needsUpdate = true;
    return t;
})();
const FLAT_ARM = (()=>{
    const t = new THREE.DataTexture(new Uint8Array([
        255,
        255,
        0,
        255
    ]), 1, 1);
    t.needsUpdate = true;
    return t;
})();
let UID = 0;
export function pbrOn(m, maps, o = {}) {
    const M = typeof maps === "string" ? pbrSet(maps) : maps;
    if (!PBR_ON) {
        m.userData.richDone = false;
        return m;
    }
    const tint = new THREE.Color(o.tint ?? "#ffffff"), id = ++UID;
    const U = {
        uAlb: {
            value: M.albedo
        },
        uNor: {
            value: M.normal ?? FLAT_N
        },
        uArm: {
            value: M.arm ?? FLAT_ARM
        },
        uTile: {
            value: o.tile ?? 2
        },
        uNS: {
            value: o.normal ?? 1
        },
        uRough: {
            value: o.rough ?? 1
        },
        uAo: {
            value: o.ao ?? 1
        },
        uMacro: {
            value: o.macro ?? 0.25
        },
        uKeep: {
            value: o.keep ?? 1
        },
        uMean: {
            value: Math.max(0.05, M.mean ?? 0.5)
        },
        uMetal: {
            value: o.metal ?? 1
        },
        uHasArm: {
            value: M.arm ? 1 : 0
        }
    };
    m.userData.richDone = true;
    m.userData.pbr = true;
    m.color.copy(tint);
    m.map = null;
    m.normalMap = null;
    m.roughnessMap = null;
    m.aoMap = null;
    m.metalness = M.arm ? 1 : m.metalness;
    if (o.side !== undefined) m.side = o.side;
    if (o.transparent) {
        m.transparent = true;
        m.opacity = o.opacity ?? 1;
    }
    if (o.emissive) {
        m.emissive.set(o.emissive);
        m.emissiveIntensity = o.emissiveIntensity ?? 1;
    }
    m.customProgramCacheKey = ()=>`pbr${id}`;
    m.onBeforeCompile = (s)=>{
        Object.assign(s.uniforms, U);
        s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vPW; varying vec3 vPN;").replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n  vec3 pbrN = objectNormal;\n#ifdef USE_INSTANCING\n  pbrN = mat3(instanceMatrix) * pbrN;\n#endif\n  vPN = normalize(mat3(modelMatrix) * pbrN);").replace("#include <begin_vertex>", "#include <begin_vertex>\n  vec4 pbrP = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n  pbrP = instanceMatrix * pbrP;\n#endif\n  vPW = (modelMatrix * pbrP).xyz;");
        s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec3 vPW; varying vec3 vPN;
uniform sampler2D uAlb, uNor, uArm; uniform float uTile, uNS, uRough, uAo, uMacro, uKeep, uMean, uMetal, uHasArm;
float pbH(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pbN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pbH(i), pbH(i + vec3(1,0,0)), f.x), mix(pbH(i + vec3(0,1,0)), pbH(i + vec3(1,1,0)), f.x), f.y), mix(mix(pbH(i + vec3(0,0,1)), pbH(i + vec3(1,0,1)), f.x), mix(pbH(i + vec3(0,1,1)), pbH(i + vec3(1,1,1)), f.x), f.y), f.z); }`).replace("#include <map_fragment>", `
  vec3 pbW = pow(abs(normalize(vPN)), vec3(4.0)); pbW /= (pbW.x + pbW.y + pbW.z);
  vec2 pbUx = vPW.zy / uTile, pbUy = vPW.xz / uTile, pbUz = vPW.xy / uTile;
  vec3 pbAl = vec3(0.0), pbArm = vec3(0.0);
  if (pbW.x > 0.02) { pbAl += texture2D(uAlb, pbUx).rgb * pbW.x; pbArm += texture2D(uArm, pbUx).rgb * pbW.x; }
  if (pbW.y > 0.02) { pbAl += texture2D(uAlb, pbUy).rgb * pbW.y; pbArm += texture2D(uArm, pbUy).rgb * pbW.y; }
  if (pbW.z > 0.02) { pbAl += texture2D(uAlb, pbUz).rgb * pbW.z; pbArm += texture2D(uArm, pbUz).rgb * pbW.z; }
  float pbL = dot(pbAl, vec3(0.2126, 0.7152, 0.0722));
  vec3 pbCol = mix(vec3(pbL / uMean), pbAl, uKeep);
  float pbM = pbN(vPW * 0.07) * 0.6 + pbN(vPW * 0.23 + 7.0) * 0.4;
  pbCol *= 1.0 + (pbM - 0.5) * 2.0 * uMacro;
  diffuseColor.rgb *= pbCol;`).replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(roughness * mix(1.0, pbArm.g, uHasArm) * uRough, 0.04, 1.0);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * mix(1.0, pbArm.b, uHasArm) * uMetal;").replace("#include <normal_fragment_maps>", `
  { vec3 nw = normalize(vPN) * faceDirection;
    vec3 tx = texture2D(uNor, pbUx).xyz * 2.0 - 1.0, ty = texture2D(uNor, pbUy).xyz * 2.0 - 1.0, tz = texture2D(uNor, pbUz).xyz * 2.0 - 1.0;
    tx.xy *= uNS; ty.xy *= uNS; tz.xy *= uNS;
    tx = vec3(tx.xy + nw.zy, abs(tx.z) * nw.x); ty = vec3(ty.xy + nw.xz, abs(ty.z) * nw.y); tz = vec3(tz.xy + nw.xy, abs(tz.z) * nw.z);
    vec3 nwp = normalize(tx.zyx * pbW.x + ty.xzy * pbW.y + tz.xyz * pbW.z);
    normal = normalize((viewMatrix * vec4(nwp, 0.0)).xyz); }`).replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse *= mix(1.0, pbArm.r, uAo * uHasArm); reflectedLight.directDiffuse *= mix(1.0, mix(1.0, pbArm.r, 0.6), uAo * uHasArm);");
    };
    m.needsUpdate = true;
    return m;
}
export const pbr = (name, o = {})=>pbrOn(new THREE.MeshStandardMaterial({
        roughness: 1,
        metalness: name === "metal_plate" ? 1 : 0
    }), name, o);
export const pbrMaps = (maps, o = {})=>pbrOn(new THREE.MeshStandardMaterial({
        roughness: 1,
        metalness: 0
    }), maps, o);
