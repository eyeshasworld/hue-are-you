"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { Hex } from "@/types";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { describeColor } from "@/lib/utils/color";
import { handwrittenClass } from "@/lib/utils/typography";
import { cn } from "@/lib/utils/cn";
import { ColorMixer } from "./ColorMixer";
import { IdentityCard } from "./IdentityCard";
import { downloadCard, sharePath } from "./download-card";
import { clearDraft, updateDraft, useIdentityDraft, type IdentityDraft } from "./draft-store";

const FLIP_MS = 850;
const PAGES = ["drawn", "avoid", "palette"] as const;

const DEFAULT_DRAWN: Hex = "#7f8c5a";
const DEFAULT_AVOID: Hex = "#c9a03a";

/**
 * The whole personal-identity experience as a top-bound sketchbook.
 * Closed on the desk, the cover flips up to open it, and each answer is a
 * page that flips up and over the spiral to reveal the next.
 */
export function Sketchbook({ startOpen = false }: { startOpen?: boolean }) {
  const draft = useIdentityDraft();
  const [open, setOpen] = useState(startOpen);
  const [page, setPage] = useState(0);
  const headings = useRef<Array<HTMLHeadingElement | null>>([]);
  const coverRef = useRef<HTMLButtonElement>(null);

  // After a flip lands, hand focus to the new page's question.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => headings.current[page]?.focus({ preventScroll: true }), startOpen && page === 0 ? 0 : FLIP_MS);
    return () => window.clearTimeout(t);
  }, [open, page, startOpen]);

  const turnTo = (next: number) => setPage(Math.max(0, Math.min(PAGES.length - 1, next)));

  return (
    <div className="book-stage flex min-h-dvh flex-1 items-start justify-center overflow-x-clip px-3 pt-6 pb-6 sm:px-6 sm:pt-8">
      <div
        className="book relative h-[calc(100dvh-3rem)] w-full max-w-[1120px] sm:h-[calc(100dvh-4rem)]"
        data-open={open}
      >
        {/* The back board and page block, so the book has thickness. */}
        <div aria-hidden="true" className="kraft absolute inset-0 translate-y-[10px] rounded-[6px] shadow-[0_30px_60px_-30px_rgb(50_40_30/0.55)]" />
        <div aria-hidden="true" className="paper absolute inset-x-[3px] top-0 bottom-[-6px] rounded-[4px] shadow-[inset_0_-2px_0_rgb(0_0_0/0.06)]" />

        {/* Pages: drawn last first, so earlier pages sit on top. */}
        {draft
          ? [...PAGES].reverse().map((name) => {
              const i = PAGES.indexOf(name);
              return (
                <Leaf key={name} flipped={i < page} hidden={i > page + 1 || !open} active={open && i === page} z={10 + PAGES.length - i}>
                  <PageFrame number={i + 1}>
                    {name === "drawn" && (
                      <ColorPage
                        headingRef={(el) => { headings.current[i] = el; }}
                        question="what color are you most drawn to right now?"
                        note="Mix it until it feels right. It doesn't have to be your favourite forever."
                        whyQuestion="why this one?"
                        initialHex={draft.drawnHex ?? DEFAULT_DRAWN}
                        initialWhy={draft.drawnWhy}
                        nextLabel="Next color"
                        onNext={(hex, why) => { updateDraft({ drawnHex: hex, drawnWhy: why }); turnTo(1); }}
                      />
                    )}
                    {name === "avoid" && (
                      <ColorPage
                        headingRef={(el) => { headings.current[i] = el; }}
                        question="and the color you're least drawn to?"
                        note="The one you'd skip, avoid, or just don't get along with at the moment."
                        whyQuestion="why not this one?"
                        initialHex={draft.avoidHex ?? DEFAULT_AVOID}
                        initialWhy={draft.avoidWhy}
                        nextLabel="See my palette"
                        onBack={() => turnTo(0)}
                        onNext={(hex, why) => {
                          updateDraft({ avoidHex: hex, avoidWhy: why, completedAt: new Date().toISOString() });
                          turnTo(2);
                        }}
                      />
                    )}
                    {name === "palette" && draft.drawnHex && draft.avoidHex && (
                      <PalettePage
                        headingRef={(el) => { headings.current[i] = el; }}
                        draft={draft}
                        onEdit={() => turnTo(0)}
                        onStartOver={() => { clearDraft(); turnTo(0); }}
                      />
                    )}
                  </PageFrame>
                </Leaf>
              );
            })
          : null}

        {/* The cover. */}
        <Leaf flipped={open} hidden={false} active={!open} z={50} back="kraft">
          <button
            ref={coverRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open the sketchbook"
            className="kraft group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-8 rounded-[6px] shadow-[inset_0_0_0_1px_rgb(70_50_30/0.25),inset_0_-30px_60px_-40px_rgb(60_40_20/0.5)] focus-visible:outline-none"
          >
            <span className="paper flex -rotate-1 flex-col items-center gap-5 rounded-[2px] px-10 py-9 shadow-[0_1px_2px_rgb(50_40_30/0.25),0_10px_24px_-14px_rgb(50_40_30/0.45)] transition-transform duration-200 ease-[var(--ease-out)] group-hover:-rotate-[1.5deg] group-hover:scale-[1.015] group-focus-visible:outline-2 group-focus-visible:outline-offset-8 group-focus-visible:outline-ink sm:px-16 sm:py-12">
              <span className="flex gap-1.5" aria-hidden="true">
                {(["#7f8c5a", "#e5b3a8", "#2e4a8c", "#c97b4a", "#e2cf8a"] as Hex[]).map((hex, i) => (
                  <PaintSwatch key={hex} hex={hex} shape="dab" decorative className="w-7 sm:w-9" style={{ rotate: `${(i % 2 ? 1 : -1) * (4 + i * 2)}deg` }} />
                ))}
              </span>
              <span className="font-display text-[clamp(3.5rem,11vw,7.5rem)] text-ink">hue are you?</span>
              <span className="font-display text-2xl text-ink-soft">more than a favorite color</span>
            </span>
            <span className="text-sm text-[#3d2e1f]/80">Click to open</span>
          </button>
        </Leaf>

        <SpiralBinding />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Leaf({ flipped, hidden, active, z, back = "paper", children }: {
  flipped: boolean; hidden: boolean; active: boolean; z: number; back?: "paper" | "kraft"; children: ReactNode;
}) {
  return (
    <div
      className="leaf"
      data-flipped={flipped}
      data-hidden={hidden && !flipped}
      // A leaf that's turned or waiting underneath can't be focused or clicked.
      inert={!active}
      style={{ zIndex: flipped ? z + 20 : z }}
    >
      <div className="leaf-front">{children}</div>
      {/* The back of the sheet, seen for a moment as it turns. */}
      <div className={cn("leaf-back rounded-[4px]", back === "kraft" ? "kraft brightness-110" : "paper brightness-[0.97]")} aria-hidden="true" />
    </div>
  );
}

function PageFrame({ number, children }: { number: number; children: ReactNode }) {
  return (
    <div className="paper absolute inset-0 rounded-[4px] shadow-[0_1px_0_rgb(0_0_0/0.05)]">
      {/* Content scrolls below the strip of paper the spiral is punched through. */}
      <div className="absolute inset-x-0 top-8 bottom-0 overflow-y-auto overscroll-contain">
        <div className="flex min-h-full flex-col px-5 pt-8 pb-8 sm:px-12 sm:pt-10 lg:px-16">
          {children}
          <p className="mt-auto pt-8 text-right text-xs text-ink-soft tabular-nums" aria-hidden="true">{number}</p>
        </div>
      </div>
    </div>
  );
}

/** The wire spiral along the top edge. */
function SpiralBinding() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 -top-3 z-[90] flex justify-between sm:inset-x-10">
      {Array.from({ length: 22 }, (_, i) => (
        <span key={i} className={cn("relative block h-7 w-2.5", i > 13 && "hidden sm:block", i > 17 && "sm:hidden lg:block")}>
          {/* punched hole */}
          <span className="absolute bottom-0.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#3a332b]/70" />
          {/* wire loop */}
          <span className="absolute inset-x-0 top-0 bottom-1.5 rounded-full border-[2.5px] border-[#5d5852] bg-gradient-to-r from-[#8d8780]/0 via-[#cfc9c0]/40 to-transparent shadow-[0_1px_1px_rgb(0_0_0/0.3)]" />
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const PROMPTS = [
  "It reminds me of ",
  "It makes me feel ",
  "I associate it with ",
  "I find it too ",
  "It feels like ",
  "I don't know why, I just do.",
];

interface ColorPageProps {
  headingRef: (el: HTMLHeadingElement | null) => void;
  question: string;
  note: string;
  whyQuestion: string;
  initialHex: Hex;
  initialWhy: string;
  nextLabel: string;
  onBack?: () => void;
  onNext: (hex: Hex, why: string) => void;
}

/** One page: pick and mix a color, then say why, side by side. */
function ColorPage({ headingRef, question, note, whyQuestion, initialHex, initialWhy, nextLabel, onBack, onNext }: ColorPageProps) {
  const [hex, setHex] = useState<Hex>(initialHex);
  const [why, setWhy] = useState(initialWhy);
  const [error, setError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const areaId = useId();

  function addPrompt(prompt: string) {
    setWhy(why.trim() ? `${why.trim()} ${prompt}` : prompt);
    setError(null);
    areaRef.current?.focus();
    requestAnimationFrame(() => {
      const el = areaRef.current;
      if (el) el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  function next() {
    const trimmed = why.trim();
    if (!trimmed) {
      setError("Write a few words, or pick “I don't know why, I just do.”");
      areaRef.current?.focus();
      return;
    }
    onNext(hex, trimmed.slice(0, 600));
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
      {/* Left: the color */}
      <section className="flex flex-col gap-6" aria-labelledby={`${areaId}-q`}>
        <div className="flex flex-col gap-3">
          <h1 id={`${areaId}-q`} ref={headingRef} tabIndex={-1} className="font-display text-[2.6rem] outline-none sm:text-5xl">{question}</h1>
          <p className="max-w-md leading-relaxed text-ink-soft">{note}</p>
        </div>
        <div className="flex flex-col items-center gap-2">
          <PaintSwatch hex={hex} className="w-full max-w-[300px] sm:max-w-[400px] lg:max-w-[340px]" />
          <p className="text-sm text-ink-soft" aria-live="polite">
            <span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}
          </p>
        </div>
        <ColorMixer value={hex} onChange={setHex} />
      </section>

      {/* Right: the why */}
      <section className="flex flex-col gap-5 lg:border-l lg:border-line lg:pl-14" aria-labelledby={`${areaId}-why`}>
        <h2 id={`${areaId}-why`} className="font-display text-4xl sm:text-5xl">{whyQuestion}</h2>
        <p className="max-w-md leading-relaxed text-ink-soft">Whatever comes to mind. A memory, a place, a feeling. A sentence is plenty.</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ways to start">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => addPrompt(p)}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink-soft transition-[color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-ink/50 hover:text-ink active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {p.trim()}{p.endsWith(" ") ? "…" : ""}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={areaId} className="sr-only">{whyQuestion}</label>
          <textarea
            id={areaId}
            ref={areaRef}
            value={why}
            maxLength={600}
            onChange={(e) => { setWhy(e.target.value); setError(null); }}
            rows={7}
            placeholder="It reminds me of…"
            aria-invalid={error ? true : undefined}
            aria-describedby={`${areaId}-msg`}
            className={cn(
              "w-full resize-none border-0 bg-transparent px-1 text-lg leading-[2.25rem] text-ink outline-none placeholder:text-ink-soft/60",
              "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),var(--line)_calc(2.25rem-1px),var(--line)_2.25rem)]",
              "focus-visible:bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),rgb(47_43_39/0.35)_calc(2.25rem-1px),rgb(47_43_39/0.35)_2.25rem)]",
            )}
          />
          <p id={`${areaId}-msg`} className={cn("text-sm", error ? "text-[#a33a2a]" : "text-ink-soft tabular-nums")}>
            {error ?? `${why.length} / 600`}
          </p>
        </div>
        <div className="flex items-center gap-6 pt-2">
          <Button size="lg" onClick={next}>{nextLabel}</Button>
          {onBack ? <Button variant="quiet" onClick={onBack}>Previous page</Button> : null}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function PalettePage({ headingRef, draft, onEdit, onStartOver }: {
  headingRef: (el: HTMLHeadingElement | null) => void;
  draft: IdentityDraft;
  onEdit: () => void;
  onStartOver: () => void;
}) {
  const cardRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState("");
  const drawn = draft.drawnHex!, avoid = draft.avoidHex!;
  const date = draft.completedAt ? new Date(draft.completedAt) : new Date();
  const dateLabel = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  async function save() {
    if (!cardRef.current) return;
    setStatus("Making your image…");
    try {
      await downloadCard(cardRef.current);
      setStatus("Saved. Check your downloads.");
    } catch {
      setStatus("Couldn't make the image in this browser. Try a screenshot instead.");
    }
  }

  async function share() {
    const url = `${window.location.origin}${sharePath(drawn, avoid)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "hue are you?", text: "My two colors right now", url });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied. It shows your two colors, not your words.");
      }
    } catch {
      // Share sheet closed: nothing to report.
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-5xl outline-none sm:text-6xl">your palette.</h1>
        <p className="text-sm text-ink-soft">{dateLabel}</p>
      </div>

      <div className="grid gap-12 md:grid-cols-2 md:gap-16">
        <PaletteEntry hex={drawn} label="drawn to" why={draft.drawnWhy} tilt="-2deg" />
        <PaletteEntry hex={avoid} label="not for me" why={draft.avoidWhy} tilt="1.5deg" />
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-8">
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={save}>Save as image</Button>
          <Button size="lg" variant="secondary" onClick={share}>Share link</Button>
        </div>
        <p className="min-h-6 text-sm text-ink-soft" role="status">{status}</p>
        <div className="flex flex-wrap gap-6 text-sm">
          <Button variant="quiet" onClick={onEdit}>Change my answers</Button>
          <Button variant="quiet" onClick={onStartOver}>Start over</Button>
        </div>
        <p className="text-sm text-ink-soft">This is a prototype. Your answers stay in this browser.</p>
      </div>

      {/* The downloadable card, drawn off-screen. */}
      <div className="pointer-events-none fixed -left-[9999px] top-0 w-[1080px]" aria-hidden="true">
        <IdentityCard ref={cardRef} drawnHex={drawn} avoidHex={avoid} drawnWhy={draft.drawnWhy} avoidWhy={draft.avoidWhy} dateLabel={dateLabel} />
      </div>
    </div>
  );
}

function PaletteEntry({ hex, label, why, tilt }: { hex: Hex; label: string; why: string; tilt: string }) {
  return (
    <figure className="flex flex-col gap-5">
      <PaintSwatch hex={hex} className="w-full max-w-[460px]" style={{ rotate: tilt }} />
      <figcaption className="flex flex-col gap-3">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-4xl">{label}</span>
          <span className="text-sm text-ink-soft"><span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}</span>
        </div>
        <blockquote className={cn("max-w-md text-2xl leading-snug text-ink", handwrittenClass(why), handwrittenClass(why) === "font-display" && "text-3xl leading-[1.15]")}>
          {why}
        </blockquote>
      </figcaption>
    </figure>
  );
}
