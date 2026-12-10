// Story details (docs/outfit-design.md): what comes from THIS story on top of the seeded wardrobe.
//   kakek: a black peci (songkok), the cap every elder of a Javanese village wears
import { registerDetail, rrect, shade } from "./toon";
export const registerStoryDetails = () => {
  registerDetail("peci", {
    head: (p, c) => {
      const { H, cx, hc, u } = c, by = hc - 0.62 * H.b, col = "#1c1a1c";
      const pts = rrect(cx - 0.93 * H.a, by - 0.5 * H.b, cx + 0.93 * H.a, by + 0.05 * H.b, 5 * u);
      p.shadedFill(pts, col, shade(col, 0.7), c.light, H.a * 0.8, 0.4);
      p.inkRing(pts, c.ow * 0.9, c.thick);
      p.stroke([[cx - 0.8 * H.a, by + 0.0 * H.b], [cx + 0.8 * H.a, by + 0.0 * H.b]], 1.6 * u, "#d4a93a");   // the thin gold edge
    },
  });
};
