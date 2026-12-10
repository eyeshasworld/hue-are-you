import type { Hex } from "@/types";

const HEX_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** True for "#abc", "abc", "#aabbcc" or "aabbcc". */
export function isHex(value: string): boolean {
  return HEX_PATTERN.test(value.trim());
}

/** Turn any valid HEX input into lowercase "#rrggbb". Returns null if invalid. */
export function normalizeHex(value: string): Hex | null {
  const match = value.trim().match(HEX_PATTERN);
  if (!match) return null;
  let digits = match[1].toLowerCase();
  if (digits.length === 3) digits = digits.split("").map((d) => d + d).join("");
  return `#${digits}`;
}

export interface Rgb { r: number; g: number; b: number }
/** Hue 0–360, saturation and lightness 0–100. */
export interface Hsl { h: number; s: number; l: number }

export function hexToRgb(hex: Hex): Rgb {
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }: Rgb): Hex {
  const part = (v: number) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

export function hexToHsl(hex: Hex): Hsl {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: l * 100 };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s: s * 100, l: l * 100 };
}

export function hslToHex({ h, s, l }: Hsl): Hex {
  const sn = s / 100, ln = l / 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return rgbToHex({ r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 });
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: Hex): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(a: Hex, b: Hex): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Pick dark or light ink so text stays readable on top of any swatch. */
export function readableInkOn(background: Hex, dark: Hex = "#2b2723", light: Hex = "#fbf8f2"): Hex {
  return contrastRatio(background, dark) >= contrastRatio(background, light) ? dark : light;
}

/**
 * A rough, friendly color-family name ("muted green", "deep red").
 * Useful as a text label so meaning never relies on color alone.
 */
export function describeColor(hex: Hex): string {
  const { h, s, l } = hexToHsl(hex);
  if (s < 10) {
    if (l > 88) return "off-white";
    if (l < 15) return "near black";
    return l > 55 ? "light grey" : "grey";
  }
  const families: Array<[number, string]> = [
    [15, "red"], [40, "orange"], [65, "yellow"], [160, "green"],
    [195, "teal"], [250, "blue"], [290, "violet"], [335, "pink"], [360, "red"],
  ];
  let family = (families.find(([limit]) => h < limit) ?? families[0])[1];
  if (family === "orange" && l < 40) family = "brown";
  const tone = l > 75 ? "pale " : l < 30 ? "deep " : s < 35 ? "muted " : "";
  return `${tone}${family}`;
}
