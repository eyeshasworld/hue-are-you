"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { Hex } from "@/types";
import { Button } from "@/components/ui/Button";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { describeColor } from "@/lib/utils/color";
import { cn } from "@/lib/utils/cn";
import { ColorMixer } from "./ColorMixer";
import { IdentityCard } from "./IdentityCard";
import { downloadCard, sharePath } from "./download-card";
import { clearDraft, updateDraft, useIdentityDraft, type IdentityDraft } from "./draft-store";

type Step = "drawn" | "drawn-why" | "avoid" | "avoid-why" | "card";
const ORDER: Step[] = ["drawn", "drawn-why", "avoid", "avoid-why", "card"];

const DEFAULT_DRAWN: Hex = "#7f8c5a";
const DEFAULT_AVOID: Hex = "#c9a03a";

const PROMPTS = [
  "It reminds me of ",
  "It makes me feel ",
  "I associate it with ",
  "I find it too ",
  "It feels like ",
  "I don't know why, I just do.",
];

export function IdentityExercise() {
  const draft = useIdentityDraft();
  const [step, setStep] = useState<Step>("drawn");
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the new question so keyboard and screen-reader users follow along.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [step]);

  if (!draft) return <div className="flex-1" aria-busy="true" />;

  const index = ORDER.indexOf(step);
  const go = (s: Step) => setStep(s);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-5 pl-14 sm:px-12 sm:pl-20">
        <Link href="/" className="font-display text-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
          hue are you?
        </Link>
        {step !== "card" ? (
          <p className="text-sm text-ink-soft tabular-nums" aria-live="polite">
            Step {index + 1} of 4
          </p>
        ) : null}
      </header>

      <main id="main" className="flex flex-1 flex-col px-6 pb-16 pl-14 sm:px-12 sm:pl-20">
        {step === "drawn" && (
          <MixStep
            key="drawn"
            headingRef={headingRef}
            question="what color are you most drawn to right now?"
            note="Mix it until it feels right. It doesn't have to be your favourite forever."
            initial={draft.drawnHex ?? DEFAULT_DRAWN}
            confirmLabel="This is my color"
            onBack={undefined}
            onConfirm={(hex) => { updateDraft({ drawnHex: hex }); go("drawn-why"); }}
          />
        )}
        {step === "drawn-why" && draft.drawnHex && (
          <WhyStep
            key="drawn-why"
            headingRef={headingRef}
            hex={draft.drawnHex}
            question="why this one?"
            initial={draft.drawnWhy}
            onBack={() => go("drawn")}
            onConfirm={(why) => { updateDraft({ drawnWhy: why }); go("avoid"); }}
          />
        )}
        {step === "avoid" && (
          <MixStep
            key="avoid"
            headingRef={headingRef}
            question="and the color you're least drawn to?"
            note="The one you'd skip, avoid, or just don't get along with at the moment."
            initial={draft.avoidHex ?? DEFAULT_AVOID}
            confirmLabel="This is the one"
            onBack={() => go("drawn-why")}
            onConfirm={(hex) => { updateDraft({ avoidHex: hex }); go("avoid-why"); }}
          />
        )}
        {step === "avoid-why" && draft.avoidHex && (
          <WhyStep
            key="avoid-why"
            headingRef={headingRef}
            hex={draft.avoidHex}
            question="why not this one?"
            initial={draft.avoidWhy}
            onBack={() => go("avoid")}
            onConfirm={(why) => {
              updateDraft({ avoidWhy: why, completedAt: new Date().toISOString() });
              go("card");
            }}
          />
        )}
        {step === "card" && draft.drawnHex && draft.avoidHex && (
          <CardStep headingRef={headingRef} draft={draft} onEdit={() => go("drawn")} />
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface MixStepProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  question: string;
  note: string;
  initial: Hex;
  confirmLabel: string;
  onBack?: () => void;
  onConfirm: (hex: Hex) => void;
}

function MixStep({ headingRef, question, note, initial, confirmLabel, onBack, onConfirm }: MixStepProps) {
  const [hex, setHex] = useState<Hex>(initial);
  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:grid-rows-[auto_auto] lg:gap-x-16">
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:self-end">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-5xl outline-none sm:text-6xl">{question}</h1>
        <p className="max-w-md leading-relaxed text-ink-soft">{note}</p>
      </div>

      <div className="flex flex-col items-center gap-4 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
        <PaintSwatch hex={hex} className="paint-settle w-full max-w-[320px] sm:max-w-[560px] [--r:-1.5deg]" />
        <p className="text-sm text-ink-soft" aria-live="polite">
          <span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:col-start-2 lg:row-start-2">
        <ColorMixer value={hex} onChange={setHex} />
        <StepNav onBack={onBack}>
          <Button size="lg" onClick={() => onConfirm(hex)}>{confirmLabel}</Button>
        </StepNav>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface WhyStepProps {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  hex: Hex;
  question: string;
  initial: string;
  onBack: () => void;
  onConfirm: (why: string) => void;
}

function WhyStep({ headingRef, hex, question, initial, onBack, onConfirm }: WhyStepProps) {
  const [why, setWhy] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const areaId = useId();

  function addPrompt(prompt: string) {
    setWhy(why.trim() ? `${why.trim()} ${prompt}` : prompt);
    setError(null);
    // Move focus straight away so the next keystroke lands in the text, then put the caret at the end.
    areaRef.current?.focus();
    requestAnimationFrame(() => {
      const el = areaRef.current;
      if (el) el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  function submit() {
    const trimmed = why.trim();
    if (!trimmed) {
      setError("Write a few words, or pick “I don't know why, I just do.”");
      areaRef.current?.focus();
      return;
    }
    onConfirm(trimmed.slice(0, 600));
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-8 lg:grid-cols-[1fr_1.4fr] lg:grid-rows-[auto_auto] lg:gap-x-16">
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1 lg:self-end">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-5xl outline-none sm:text-6xl">{question}</h1>
        <p className="max-w-md leading-relaxed text-ink-soft">
          Whatever comes to mind. A memory, a place, a feeling. A sentence is plenty.
        </p>
      </div>

      <div className="flex flex-col items-center gap-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center">
        <PaintSwatch hex={hex} className="paint-settle w-full max-w-[220px] sm:max-w-[380px] [--r:2deg]" />
        <p className="text-sm text-ink-soft">
          <span className="font-medium tabular-nums text-ink">{hex.toUpperCase()}</span>, {describeColor(hex)}
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:col-start-2 lg:row-start-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Ways to start">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => addPrompt(p)}
              className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ink-soft transition-[color,border-color,transform] duration-150 ease-[var(--ease-out)] hover:border-ink/50 hover:text-ink active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              {p.trim().replace(/\s$/, "")}{p.endsWith(" ") ? "…" : ""}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor={areaId} className="sr-only">Your answer</label>
          <textarea
            id={areaId}
            ref={areaRef}
            value={why}
            maxLength={600}
            onChange={(e) => { setWhy(e.target.value); setError(null); }}
            rows={6}
            placeholder="It reminds me of…"
            aria-invalid={error ? true : undefined}
            aria-describedby={`${areaId}-msg`}
            className={cn(
              // Ruled like a notebook page.
              "w-full resize-none border-0 bg-transparent px-1 text-lg leading-[2.25rem] text-ink outline-none placeholder:text-ink-soft/60",
              "bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),var(--line)_calc(2.25rem-1px),var(--line)_2.25rem)]",
              "focus-visible:bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),rgb(47_43_39/0.35)_calc(2.25rem-1px),rgb(47_43_39/0.35)_2.25rem)]",
            )}
          />
          <p id={`${areaId}-msg`} className={cn("text-sm", error ? "text-[#a33a2a]" : "text-ink-soft tabular-nums")}>
            {error ?? `${why.length} / 600`}
          </p>
        </div>

        <StepNav onBack={onBack}>
          <Button size="lg" onClick={submit}>Next</Button>
        </StepNav>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CardStep({ headingRef, draft, onEdit }: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  draft: IdentityDraft;
  onEdit: () => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [status, setStatus] = useState<string>("");
  const drawn = draft.drawnHex!, avoid = draft.avoidHex!;
  const date = draft.completedAt ? new Date(draft.completedAt) : new Date();
  const dateLabel = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  async function save() {
    if (!svgRef.current) return;
    setStatus("Making your image…");
    try {
      await downloadCard(svgRef.current);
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
        setStatus("");
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Link copied. It shows your two colors, not your words.");
      }
    } catch {
      // Share sheet closed, nothing to report.
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
      <IdentityCard
        ref={svgRef}
        drawnHex={drawn}
        avoidHex={avoid}
        drawnWhy={draft.drawnWhy}
        avoidWhy={draft.avoidWhy}
        dateLabel={dateLabel}
        className="paint-settle mx-auto w-full max-w-[580px] shadow-[0_2px_4px_rgb(60_50_40/0.08),0_24px_48px_-24px_rgb(60_50_40/0.35)] [--r:-1deg]"
      />

      <div className="flex flex-col gap-6">
        <h1 ref={headingRef} tabIndex={-1} className="font-display text-6xl outline-none sm:text-7xl">here you are.</h1>
        <p className="max-w-md leading-relaxed text-ink-soft">
          Your two colors, in your own words. Save the card as an image, or send a link that shows just the colors.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg" onClick={save}>Save as image</Button>
          <Button size="lg" variant="secondary" onClick={share}>Share link</Button>
        </div>
        <p className="min-h-6 text-sm text-ink-soft" role="status">{status}</p>
        <div className="flex flex-wrap gap-6 text-sm">
          <Button variant="quiet" onClick={onEdit}>Change my answers</Button>
          <Button variant="quiet" onClick={() => { clearDraft(); onEdit(); }}>Start over</Button>
        </div>
        <p className="text-sm text-ink-soft">This is a prototype. Your answers stay in this browser.</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function StepNav({ onBack, children }: { onBack?: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-6 pt-2">
      {children}
      {onBack ? <Button variant="quiet" onClick={onBack}>Back</Button> : null}
    </div>
  );
}
