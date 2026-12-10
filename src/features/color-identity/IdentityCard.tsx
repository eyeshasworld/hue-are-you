import type { Ref } from "react";
import type { Hex } from "@/types";
import { describeColor } from "@/lib/utils/color";
import { fitsDisplayFont } from "@/lib/utils/typography";
import { hashSeed } from "@/lib/utils/seeded";
import { paintPath } from "@/lib/utils/paint-shape";
import { PaintFilter, PAINT_VIEWBOX } from "@/components/color/PaintSwatch";

export const CARD_SIZE = { width: 1080, height: 1350 } as const;
/** Font family name used inside the card. The download step embeds the file under this name. */
export const CARD_FONT = "HueHand";
export const CARD_FONT_URL = "/fonts/AyeshaBold-Regular.otf";

interface IdentityCardProps {
  drawnHex: Hex;
  avoidHex: Hex;
  /** The person's own words. Leave out for a colors-only shared card. */
  drawnWhy?: string;
  avoidWhy?: string;
  dateLabel?: string;
  className?: string;
  ref?: Ref<SVGSVGElement>;
}

/** Break text into lines of roughly `max` characters, up to `maxLines`, ending with … if cut. */
function wrap(text: string, max: number, maxLines: number): string[] {
  const words = text.trim().replace(/\s+/g, " ").split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > max && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = (line + " " + word).trim();
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  const used = lines.join(" ").length;
  if (used < text.trim().replace(/\s+/g, " ").length && lines.length) {
    lines[lines.length - 1] = lines[lines.length - 1].replace(/[\s,.;:!?]*$/, "") + "…";
  }
  return lines;
}

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const INK = "#2f2b27";
const PENCIL = "#6e655b";

interface RowProps {
  hex: Hex;
  label: string;
  why?: string;
  y: number;
  swatchLeft: boolean;
  tilt: number;
}

function Row({ hex, label, why, y, swatchLeft, tilt }: RowProps) {
  const seed = hashSeed(hex + label) % 1000;
  const [vw, vh] = PAINT_VIEWBOX.swatch;
  const sw = 500, sh = (sw * vh) / vw;
  const swatchX = swatchLeft ? 70 : 1080 - 70 - sw;
  const textX = swatchLeft ? 610 : 70;
  const lines = why ? wrap(why, 20, 7) : [];
  const handwritten = why ? fitsDisplayFont(why) : true;
  const id = `card-paint-${seed}`;

  return (
    <g>
      <defs>
        <PaintFilter id={id} seed={seed} shape="swatch" />
      </defs>
      <g transform={`translate(${swatchX} ${y}) rotate(${tilt} ${sw / 2} ${sh / 2}) scale(${sw / vw})`}>
        <path d={paintPath("swatch", seed, vw, vh)} fill={hex} filter={`url(#${id})`} />
      </g>
      <text x={textX} y={y + 40} fontFamily={`${CARD_FONT}, ${SERIF}`} fontSize="54" fill={INK}>{label}</text>
      <text x={textX} y={y + 88} fontFamily={SANS} fontSize="24" fill={PENCIL} letterSpacing="1">
        {hex.toUpperCase()}  {describeColor(hex)}
      </text>
      {lines.map((line, i) => (
        <text
          key={i}
          x={textX}
          y={y + 156 + i * 50}
          fontFamily={handwritten ? `${CARD_FONT}, ${SERIF}` : SERIF}
          fontStyle={handwritten ? undefined : "italic"}
          fontSize={handwritten ? 40 : 30}
          fill={INK}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

/**
 * The shareable identity card, drawn as one SVG so the on-screen card and the
 * downloaded image are the same picture.
 */
export function IdentityCard({ drawnHex, avoidHex, drawnWhy, avoidWhy, dateLabel, className, ref }: IdentityCardProps) {
  const { width, height } = CARD_SIZE;
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-label={`Color identity card. Drawn to ${describeColor(drawnHex)} ${drawnHex.toUpperCase()}. Least drawn to ${describeColor(avoidHex)} ${avoidHex.toUpperCase()}.`}
    >
      <style data-card-font>{`@font-face { font-family: '${CARD_FONT}'; src: url('${CARD_FONT_URL}') format('opentype'); }`}</style>
      <defs>
        <filter id="card-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="3" seed="4" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0.1 0" />
        </filter>
      </defs>

      {/* Paper */}
      <rect width={width} height={height} fill="#f4efe4" />
      <rect width={width} height={height} filter="url(#card-grain)" />

      <text x={width / 2} y="150" textAnchor="middle" fontFamily={`${CARD_FONT}, ${SERIF}`} fontSize="96" fill={INK}>hue are you?</text>
      <line x1="380" x2="700" y1="200" y2="196" stroke={PENCIL} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />

      <Row hex={drawnHex} label="drawn to" why={drawnWhy} y={270} swatchLeft tilt={-2} />
      <Row hex={avoidHex} label="not for me" why={avoidWhy} y={700} swatchLeft={false} tilt={1.5} />

      <line x1="70" x2="1010" y1="1205" y2="1207" stroke={PENCIL} strokeWidth="1.5" strokeLinecap="round" opacity="0.45" />
      <text x="70" y="1262" fontFamily={`${CARD_FONT}, ${SERIF}`} fontSize="36" fill={PENCIL}>more than a favorite color</text>
      {dateLabel ? (
        <text x="1010" y="1262" textAnchor="end" fontFamily={SANS} fontSize="22" fill={PENCIL}>{dateLabel}</text>
      ) : null}
    </svg>
  );
}
