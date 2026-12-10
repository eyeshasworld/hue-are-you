"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { PAGE_PAPER, PencilHeart } from "@/components/sketch/kit";
import { Button } from "@/components/ui/Button";
import { PaintPalette } from "@/features/color-identity/PaintPalette";
import { describeColor } from "@/lib/utils/color";
import { cn } from "@/lib/utils/cn";
import { handwrittenClass } from "@/lib/utils/typography";
import { ConfirmNote } from "./ConfirmNote";
import { deleteGroup, groupView, invitePath, leaveGroup, useGroupsVersion, type GroupPaint, type GroupView } from "./data";

type Kind = "drawn" | "avoid";
type Pick = { kind: Kind; index: number } | null;

const possessive = (who: string) => (who === "you" ? "your" : `${who}'s`);

/**
 * A group's palettes: an open sketchbook with two drawn paint palettes, one
 * holding everyone's most-drawn-to color and one their least. Picking a paint
 * shows whose it is and why beside the book; otherwise the group reading sits there.
 */
export function GroupPage({ id }: { id: string }) {
  useGroupsVersion();
  const view = groupView(id);
  const [pick, setPick] = useState<Pick>(null);
  const asideRef = useRef<HTMLElement>(null);
  // On narrow screens the details sit under the book: bring them into view.
  useEffect(() => {
    if (pick && window.innerWidth < 1024) asideRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [pick]);

  if (!view) {
    return (
      <div className="flex flex-1 flex-col items-start gap-4 pt-10">
        <h1 className="font-display text-[2.4rem] leading-none sm:text-5xl">this group isn&apos;t here.</h1>
        <p className="text-ink-soft">It may have been made in another visit (nothing is saved yet in this preview).</p>
        <Button href="/groups">my groups</Button>
      </div>
    );
  }

  const picked = pick ? (pick.kind === "drawn" ? view.drawn : view.avoid)[pick.index] : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 lg:gap-6">
      <GroupHeader view={view} />
      <div className="flex min-h-0 flex-1 flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(260px,320px)] lg:items-center lg:gap-10">
        {/* The open book with both palettes. */}
        <section aria-label="The group's palettes" className="relative mt-6 flex min-h-0 flex-col justify-center px-4 pt-10 pb-6 sm:px-8 lg:h-full lg:max-h-[620px]">
          <PencilBox paper={PAGE_PAPER} seed={19} radius={5} />
          <div className="pointer-events-none absolute inset-x-2 -top-[22px] h-11"><PencilSpiral className="h-full w-full overflow-visible" /></div>
          <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6">
            <PaletteColumn kind="drawn" paints={view.drawn} pick={pick} onPick={setPick} />
            <PaletteColumn kind="avoid" paints={view.avoid} pick={pick} onPick={setPick} />
          </div>
        </section>

        {/* Beside the book: the picked paint, or the group reading. */}
        <aside ref={asideRef} className="flex min-w-0 scroll-mb-6 flex-col gap-3 pb-10 lg:pb-0" aria-live="polite">
          {picked && pick ? (
            <PaintNote paint={picked} kind={pick.kind} onBack={() => setPick(null)} />
          ) : (
            <Reading view={view} />
          )}
        </aside>
      </div>
    </div>
  );
}

function GroupHeader({ view }: { view: GroupView }) {
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState(false);
  const router = useRouter();
  const owner = view.members.some((m) => m.isYou && m.role === "owner");
  async function invite() {
    const url = `${window.location.origin}${invitePath(view.group)}`;
    try {
      if (navigator.share) await navigator.share({ title: view.group.name, text: `Add your colors to ${view.group.name}`, url });
      else { await navigator.clipboard.writeText(url); setStatus("invite link copied!"); window.setTimeout(() => setStatus(""), 2600); }
    } catch {
      // Share sheet closed.
    }
  }
  return (
    <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
      <div className="flex min-w-0 flex-col gap-3">
        <h1 className="font-display text-[2.4rem] leading-[1.05] [overflow-wrap:anywhere] sm:text-6xl">{view.group.name}</h1>
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Members">
          {view.members.map((m) => (
            <li key={m.userId} className="flex items-center gap-1.5 text-ink">
              {m.drawn && m.avoid ? (
                <span className="flex -space-x-1.5" aria-hidden="true">
                  <PaintSwatch hex={m.drawn} shape="dab" decorative className="h-5 w-5" />
                  <PaintSwatch hex={m.avoid} shape="dab" decorative className="h-5 w-5" />
                </span>
              ) : null}
              <span>{m.name}</span>
              {m.drawn && m.avoid ? null : <span className="text-xs text-ink-soft">(no colors yet)</span>}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" onClick={invite}>invite friends</Button>
        <Button size="sm" onClick={() => setConfirming(true)}>{owner ? "delete group" : "leave group"}</Button>
        <span role="status" className="text-xs text-ink-soft">{status}</span>
      </div>
      <ConfirmNote
        open={confirming}
        title={owner ? `delete ${view.group.name}?` : `leave ${view.group.name}?`}
        confirm={owner ? "delete it" : "leave"}
        onClose={() => setConfirming(false)}
        onConfirm={() => {
          if (owner) deleteGroup(view.group.id); else leaveGroup(view.group.id);
          router.push("/groups");
        }}
      >
        {owner
          ? "The group, its palettes and its invite link go away for everyone in it. Everyone keeps their own colors. This can't be undone."
          : "Your colors and your why come out of the group's palettes. You can join again later with the invite link."}
      </ConfirmNote>
    </header>
  );
}

function PaletteColumn({ kind, paints, pick, onPick }: { kind: Kind; paints: GroupPaint[]; pick: Pick; onPick: (p: Pick) => void }) {
  const title = kind === "drawn" ? "what we're drawn to" : "what we'd rather avoid";
  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <h2 className="flex items-center gap-2 font-display text-[1.6rem] leading-none sm:text-[1.9rem]">
        <PencilHeart broken={kind === "avoid"} className="h-6 w-6" />
        {title}
      </h2>
      {paints.length ? (
        <PaintPalette
          className="w-full max-w-[min(360px,40vh)]"
          paints={paints.map((p) => ({ hex: p.hex, label: `${possessive(p.who)} ${p.name || describeColor(p.hex)}` }))}
          selected={pick?.kind === kind ? pick.index : null}
          onPick={(i) => onPick(pick?.kind === kind && pick.index === i ? null : { kind, index: i })}
        />
      ) : (
        <p className="py-10 text-ink-soft">no colors here yet.</p>
      )}
    </div>
  );
}

function PaintNote({ paint, kind, onBack }: { paint: GroupPaint; kind: Kind; onBack: () => void }) {
  const title = paint.name || describeColor(paint.hex);
  return (
    <div className="paint-detail-in flex flex-col items-start gap-2 [overflow-wrap:anywhere]">
      <p className="text-sm text-ink-soft">{possessive(paint.who)}</p>
      <div className="flex items-center gap-3">
        <PaintSwatch hex={paint.hex} shape="dab" decorative className="h-14 w-14" />
        <p className={cn("leading-[1.05]", handwrittenClass(title) === "font-display" ? "font-display text-[2.2rem]" : "text-xl font-semibold")}>{title}</p>
      </div>
      <p className="flex items-center gap-1.5 text-sm text-ink-soft">
        <PencilHeart broken={kind === "avoid"} className="h-5 w-5" />
        {kind === "drawn" ? "the color they're most drawn to" : "the color they're least drawn to"}
      </p>
      <p className="text-sm text-ink-soft"><span className="italic">hex</span> <span className="font-hex font-medium tabular-nums text-ink">{paint.hex.toUpperCase()}</span> · {describeColor(paint.hex)}</p>
      <p className="leading-snug text-ink">{paint.why}</p>
      <Button size="sm" className="mt-2" onClick={onBack}>back to the group reading</Button>
    </div>
  );
}

function Reading({ view }: { view: GroupView }) {
  const r = view.reading;
  if (!r) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-xs tracking-wide text-ink-soft">your group reading</p>
        <p className="font-display text-[1.9rem] leading-[1.05]">waiting for colors.</p>
        <p className="text-ink-soft">A reading appears once at least two people have added their colors. Invite a friend to get it started.</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="text-xs tracking-wide text-ink-soft">your group reading</p>
      <p className="text-[1.15rem] leading-snug text-ink">{r.overallMood}</p>
      <ul className="flex flex-col gap-1.5 text-sm leading-snug text-ink">
        {[...r.interestingDifferences, ...r.notableContrasts].map((t) => <li key={t}>· {t}</li>)}
      </ul>
      <p className="text-sm leading-snug"><span className="text-ink-soft">to talk about: </span>{r.conversationStarter}</p>
      <p className="text-xs text-ink-soft">Pick any paint to see whose it is and why.</p>
      <p className="text-[0.7rem] text-ink-soft/80">A placeholder reading for this preview. Later it&apos;s written from everyone&apos;s colors and words. Not a rule.</p>
    </div>
  );
}
