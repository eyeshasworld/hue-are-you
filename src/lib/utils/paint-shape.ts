import { seededRandom } from "./seeded";

export type PaintShape = "swatch" | "dab";

/**
 * A closed, slightly wobbly outline: a squarish brushed patch ("swatch") or
 * a round blot ("dab"). Points sit on a superellipse with seeded jitter and
 * are joined with smooth curves, so every color gets its own hand-made edge.
 */
export function paintPath(shape: PaintShape, seed: number, w: number, h: number): string {
  const rand = seededRandom(seed);
  const cx = w / 2, cy = h / 2;
  const rx = w * (shape === "dab" ? 0.42 : 0.44);
  const ry = h * (shape === "dab" ? 0.42 : 0.4);
  const exponent = shape === "dab" ? 2.2 : 5; // higher = squarer corners
  const count = shape === "dab" ? 14 : 22;
  const jitter = shape === "dab" ? 0.07 : 0.035;

  const points: Array<[number, number]> = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2 + rand() * 0.08;
    const cos = Math.cos(t), sin = Math.sin(t);
    const k = 2 / exponent;
    const x = Math.sign(cos) * Math.abs(cos) ** k;
    const y = Math.sign(sin) * Math.abs(sin) ** k;
    const r = 1 + (rand() - 0.5) * 2 * jitter;
    points.push([cx + x * rx * r, cy + y * ry * r]);
  }

  // Catmull-Rom to cubic Bézier for a smooth closed outline.
  const p = (i: number) => points[(i + count) % count];
  let d = `M${p(0)[0].toFixed(1)},${p(0)[1].toFixed(1)}`;
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}
