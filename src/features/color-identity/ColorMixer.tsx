"use client";

import { useId, useState, type CSSProperties } from "react";
import type { Hex } from "@/types";
import { hexToHsl, hslToHex, normalizeHex, type Hsl } from "@/lib/utils/color";
import { Button } from "@/components/ui/Button";

interface ColorMixerProps {
  value: Hex;
  onChange: (hex: Hex) => void;
}

const round = (n: number) => Math.round(n);

/**
 * Mix the color with hue, shade and softness. (Starting points are on the
 * ColorRing; typing a HEX is HexField.)
 * Built on native range inputs, so it works with keyboard, touch and screen readers.
 */
export function ColorMixer({ value, onChange }: ColorMixerProps) {
  // HSL is the source of truth while mixing, so hue isn't lost on greys.
  const [hsl, setHsl] = useState<Hsl>(() => hexToHsl(value));
  const [lastValue, setLastValue] = useState<Hex>(value);

  // If the parent swaps the color, resync.
  if (value !== lastValue) {
    setLastValue(value);
    if (hslToHex(hsl) !== value) setHsl(hexToHsl(value));
  }

  function apply(hex: Hex, nextHsl: Hsl) {
    setHsl(nextHsl);
    setLastValue(hex);
    onChange(hex);
  }

  const mix = (next: Partial<Hsl>) => {
    const merged = { ...hsl, ...next };
    apply(hslToHex(merged), merged);
  };

  const { h, s, l } = hsl;
  const thumb = { "--thumb": value } as CSSProperties;
  const hueTrack = `linear-gradient(to right, ${[0, 60, 120, 180, 240, 300, 360].map((d) => `hsl(${d} ${s}% ${l}%)`).join(",")})`;
  const shadeTrack = `linear-gradient(to right, hsl(${h} ${s}% 92%), hsl(${h} ${s}% 50%), hsl(${h} ${s}% 8%))`;
  const softTrack = `linear-gradient(to right, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`;

  return (
    <div className="flex flex-col">
      <fieldset className="flex flex-col">
        <legend className="sr-only">Mix the color</legend>
        <Slider label="Hue" min={0} max={359} value={round(h)} track={hueTrack} style={thumb}
          valueText={`hue ${round(h)} degrees`} onChange={(v) => mix({ h: v })} />
        <Slider label="Shade" min={8} max={92} value={round(100 - l)} track={shadeTrack} style={thumb}
          valueText={`${round(l)}% light`} onChange={(v) => mix({ l: 100 - v })} />
        <Slider label="Softness" min={0} max={100} value={round(s)} track={softTrack} style={thumb}
          valueText={`${round(s)}% vivid`} onChange={(v) => mix({ s: v })} />
      </fieldset>

    </div>
  );
}

interface SliderProps {
  label: string;
  min: number;
  max: number;
  value: number;
  track: string;
  valueText: string;
  style: CSSProperties;
  onChange: (v: number) => void;
}

function Slider({ label, min, max, value, track, valueText, style, onChange }: SliderProps) {
  const id = useId();
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="w-20 shrink-0 text-sm">{label}</label>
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

/** "add hex value instead": a small option that opens a field for an exact HEX. */
export function HexOption({ value, onChange }: ColorMixerProps) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div>
        <Button size="sm" onClick={() => setOpen(true)} aria-expanded={false}>add hex value instead</Button>
      </div>
    );
  }
  return <HexField value={value} onChange={onChange} autoFocus onDone={() => setOpen(false)} />;
}

/** Type a HEX value directly. Keeps its own text while typing; applies on Enter or blur. */
export function HexField({ value, onChange, autoFocus, onDone }: ColorMixerProps & { autoFocus?: boolean; onDone?: () => void }) {
  const [text, setText] = useState<string>(value.toUpperCase());
  const [error, setError] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState<Hex>(value);
  const id = useId();
  if (value !== lastValue) {
    setLastValue(value);
    setText(value.toUpperCase());
    setError(null);
  }
  function commit() {
    const hex = normalizeHex(text);
    if (!hex) { setError("Try a HEX like #7F8C5A."); return; }
    setError(null);
    setLastValue(hex);
    setText(hex.toUpperCase());
    onChange(hex);
    onDone?.();
  }
  return (
    <div className="flex shrink-0 flex-col">
      <label htmlFor={id} className="sr-only">HEX value</label>
      <input
        id={id}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); commit(); }
          if (e.key === "Escape") { e.preventDefault(); onDone?.(); }
        }}
        autoFocus={autoFocus}
        placeholder="#7F8C5A"
        spellCheck={false}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className="font-hex h-9 w-[6.5rem] rounded-md border border-ink/25 bg-transparent px-2 text-sm font-medium tracking-wide uppercase tabular-nums transition-colors hover:border-ink/50 focus-visible:border-ink focus-visible:outline-none aria-invalid:border-[#a33a2a]"
      />
      {error ? <p id={`${id}-err`} className="text-xs text-[#a33a2a]">{error}</p> : null}
    </div>
  );
}
