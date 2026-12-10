import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import type { Hex } from "@/types";

// A painter's test dabs along the top of the page, from the moodboard.
const testDabs: Array<{ hex: Hex; tilt: string }> = [
  { hex: "#7f8c5a", tilt: "-8deg" },
  { hex: "#e5b3a8", tilt: "6deg" },
  { hex: "#2e4a8c", tilt: "-3deg" },
  { hex: "#c97b4a", tilt: "9deg" },
  { hex: "#e2cf8a", tilt: "-6deg" },
  { hex: "#6e2f47", tilt: "4deg" },
];

export default function Home() {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-20 pl-14 text-center sm:pl-20">
      <div className="flex items-end gap-1 sm:gap-2" aria-hidden="true">
        {testDabs.map((d, i) => (
          <PaintSwatch
            key={d.hex}
            hex={d.hex}
            shape="dab"
            decorative
            className="paint-settle w-9 sm:w-12"
            // Each dab lands a beat after the last, like a brush testing colors.
            style={{ "--r": d.tilt, "--delay": `${150 + i * 90}ms` } as CSSProperties}
          />
        ))}
      </div>

      <h1 className="font-display text-[clamp(4.5rem,15vw,10rem)]">hue are you?</h1>

      <p className="max-w-sm text-lg leading-relaxed text-ink-soft">
        Two colors: the one you&rsquo;re most drawn to right now, the one you&rsquo;re least drawn to, and why.
      </p>

      <Button href="/colors/new" size="lg" className="min-w-40">Begin</Button>
    </main>
  );
}
