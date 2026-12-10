"use client";

import { useId, useState, type CSSProperties } from "react";
import type { Hex } from "@/types";
import { cn } from "@/lib/utils/cn";
import { hexToHsl, hslToHex, normalizeHex, type Hsl } from "@/lib/utils/color";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { starterColors } from "./starter-colors";

interface ColorMixerProps {
  value: Hex;
  onChange: (hex: Hex) => void;
}

const round = (n: number) => Math.round(n);

/**
 * The color picker: start from a dab on the palette, then mix with three
 * sliders (hue, shade, softness) or type a HEX value. Built on native range
 * inputs, so it works with keyboard, touch and screen readers.
 */
export function ColorMixer({ value, onChange }: ColorMixerProps) {
  // Keep HSL as the source of truth while mixing, so hue isn't lost on greys.
  const [hsl, setHsl] = useState<Hsl>(() => hexToHsl(value));
  const [hexText, setHexText] = useState<string>(value.toUpperCase());
  const [hexError, setHexError] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState<Hex>(value);
  const hexId = useId();

  // If the parent swaps the color (e.g. a new step), resync local state.
  if (value !== lastValue) {
    setLastValue(value);
    if (hslToHex(hsl) !== value) setHsl(hexToHsl(value));
    setHexText(value.toUpperCase());
    setHexError(null);
  }

  function mix(next: Partial<Hsl>) {
    const merged = { ...hsl, ...next };
    const hex = hslToHex(merged);
    setHsl(merged);
    setLastValue(hex);
    setHexText(hex.toUpperCase());
    setHexError(null);
    onChange(hex);
  }

  function pick(hex: Hex) {
    setHsl(hexToHsl(hex));
    setLastValue(hex);
    setHexText(hex.toUpperCase());
    setHexError(null);
    onChange(hex);
  }

  function commitHexText() {
    const hex = normalizeHex(hexText);
    if (!hex) {
      setHexError("That isn't a HEX color. Try something like #7F8C5A.");
      return;
    }
    pick(hex);
  }

  const { h, s, l } = hsl;
  const thumb = { "--thumb": value } as CSSProperties;
  const hueTrack = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360].map((d) => `hsl(${d} ${s}% ${l}%)`).join(",")})`;
  const shadeTrack = `linear-gradient(to right, hsl(${h} ${s}% 92%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 8%))`;
  const softTrack = `linear-gradient(to right, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`;

  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className="mb-3 text-sm text-ink-soft">Start from a color on the palette</legend>
        <div className="grid grid-cols-8 gap-1.5">
          {starterColors.map((c) => {
            const selected = c.hex === value;
            return (
              <button
                key={c.hex}
                type="button"
                onClick={() => pick(c.hex)}
                aria-label={`${c.name}, ${c.hex.toUpperCase()}`}
                aria-pressed={selected}
                className={cn(
                  "group relative aspect-square rounded-full transition-transform duration-150 ease-[var(--ease-out)] hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                  selected && "scale-110",
                )}
              >
                <PaintSwatch hex={c.hex} shape="dab" decorative className="h-full w-full" />
                {selected ? <span className="absolute inset-[-3px] rounded-full ring-1 ring-ink" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-3 text-sm text-ink-soft">Then mix it</legend>
        <Slider label="Hue" min={0} max={359} value={round(h)} track={hueTrack} style={thumb}
          valueText={`hue ${round(h)} degrees`} onChange={(v) => mix({ h: v })} />
        <Slider label="Shade" hint={["lighter", "darker"]} min={8} max={92} value={round(100 - l)} track={shadeTrack} style={thumb}
          valueText={`${round(l)}% light`} onChange={(v) => mix({ l: 100 - v })} />
        <Slider label="Softness" hint={["muted", "vivid"]} min={0} max={100} value={round(s)} track={softTrack} style={thumb}
          valueText={`${round(s)}% saturated`} onChange={(v) => mix({ s: v })} />
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor={hexId} className="text-sm text-ink-soft">Or type a HEX value</label>
        <div className="flex items-center gap-3">
          <input
            id={hexId}
            value={hexText}
            onChange={(e) => setHexText(e.target.value)}
            onBlur={commitHexText}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); commitHexText(); }
            }}
            spellCheck={false}
            autoComplete="off"
            aria-invalid={hexError ? true : undefined}
            aria-describedby={hexError ? `${hexId}-err` : undefined}
            className="h-11 w-40 rounded-md border border-line bg-transparent px-3 font-medium tabular-nums tracking-wide uppercase transition-colors hover:border-ink/40 focus-visible:border-ink focus-visible:outline-none aria-invalid:border-[#a33a2a]"
          />
          {/* Small live sample beside the controls, so the color stays in view on phones. */}
          <PaintSwatch hex={value} shape="dab" decorative className="h-11 w-11" />
        </div>
        {hexError ? <p id={`${hexId}-err`} className="text-sm text-[#a33a2a]">{hexError}</p> : null}
      </div>
    </div>
  );
}

interface SliderProps {
  label: string;
  hint?: [string, string];
  min: number;
  max: number;
  value: number;
  track: string;
  valueText: string;
  style: CSSProperties;
  onChange: (v: number) => void;
}

function Slider({ label, hint, min, max, value, track, valueText, style, onChange }: SliderProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between text-sm">
        <label htmlFor={id} className="font-medium">{label}</label>
        {hint ? <span className="text-xs text-ink-soft">{hint[0]} to {hint[1]}</span> : null}
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mix-range"
        style={{ ...style, "--track": track } as CSSProperties}
      />
    </div>
  );
}
