import { seededRandom } from "@/lib/utils/seeded";

/**
 * A hand-drawn rectangle outline in pixel space: each side wobbles a little
 * and corners are slightly rounded and uneven, like a pencil line drawn freehand.
 */
export function roughRect(w: number, h: number, seed: number, inset = 1.5, radius = 6, wobble = 1.6): string {
  const r = seededRandom(seed);
  const j = () => (r() - 0.5) * 2 * wobble;
  const x0 = inset + j() * 0.5, y0 = inset + j() * 0.5;
  const x1 = w - inset + j() * 0.5, y1 = h - inset + j() * 0.5;
  const rr = () => radius * (0.7 + r() * 0.6);

  // One gently bowed segment from a to b.
  const side = (ax: number, ay: number, bx: number, by: number) => {
    const mx = (ax + bx) / 2 + j(), my = (ay + by) / 2 + j();
    return ` Q${mx.toFixed(1)},${my.toFixed(1)} ${bx.toFixed(1)},${by.toFixed(1)}`;
  };
  const a = rr(), b = rr(), c = rr(), d = rr();
  let p = `M${(x0 + a).toFixed(1)},${y0.toFixed(1)}`;
  p += side(x0 + a, y0, x1 - b, y0 + j() * 0.4);
  p += ` Q${x1.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${(y0 + b).toFixed(1)}`;
  p += side(x1, y0 + b, x1 + j() * 0.4, y1 - c);
  p += ` Q${x1.toFixed(1)},${y1.toFixed(1)} ${(x1 - c).toFixed(1)},${y1.toFixed(1)}`;
  p += side(x1 - c, y1, x0 + d, y1 + j() * 0.4);
  p += ` Q${x0.toFixed(1)},${y1.toFixed(1)} ${x0.toFixed(1)},${(y1 - d).toFixed(1)}`;
  p += side(x0, y1 - d, x0 + j() * 0.4, y0 + a);
  p += ` Q${x0.toFixed(1)},${y0.toFixed(1)} ${(x0 + a).toFixed(1)},${y0.toFixed(1)}`;
  return p + "Z";
}
