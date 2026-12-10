"use client";

import Link from "next/link";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { COVER, PAGE_PAPER } from "@/components/sketch/kit";
import { myGroups, useGroupsVersion, type GroupView } from "./data";

/** The groups you're in, each drawn as a small sketchbook on the desk, plus a blank one to start a new group. */
export function GroupsShelf() {
  useGroupsVersion();
  const groups = myGroups();
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-6 sm:gap-8">
      <h1 className="font-display text-[2.6rem] leading-none sm:text-6xl">my groups.</h1>
      <ul className="grid grid-cols-1 gap-x-8 gap-y-10 pt-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((g, i) => <GroupBook key={g.group.id} view={g} seed={i} />)}
        <li>
          <Link href="/groups/new" className="group relative flex aspect-[4/3] items-center justify-center rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
            <PencilBox paper={PAGE_PAPER} seed={61} radius={6} />
            <span className="relative font-display text-[2rem] text-ink-soft transition-colors group-hover:text-ink">+ start a group</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}

function GroupBook({ view, seed }: { view: GroupView; seed: number }) {
  const done = view.members.filter((m) => m.drawn && m.avoid).length;
  return (
    <li>
      <Link
        href={`/groups/${view.group.id}`}
        className="group relative block aspect-[4/3] rounded-lg outline-none transition-transform duration-200 ease-[var(--ease-out)] hover:-rotate-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
      >
        <PencilBox shade={COVER} paper={PAGE_PAPER} seed={seed * 5 + 3} radius={8} />
        <div className="pointer-events-none absolute inset-x-2 -top-[18px] h-9"><PencilSpiral className="h-full w-full overflow-visible" /></div>
        <div className="absolute inset-x-[12%] top-[22%] flex flex-col items-center gap-3 px-4 py-4 text-center">
          <PencilBox paper={PAGE_PAPER} seed={seed * 5 + 7} radius={3} />
          <span className="relative font-display text-[1.9rem] leading-[1.05] [overflow-wrap:anywhere]">{view.group.name}</span>
          {/* Everyone's most-drawn-to color, as little dabs. */}
          <span className="relative flex flex-wrap justify-center gap-1.5" aria-hidden="true">
            {view.members.map((m) => (m.drawn ? <PaintSwatch key={m.userId} hex={m.drawn} shape="dab" decorative className="h-6 w-6" /> : null))}
          </span>
          <span className="relative text-sm text-ink-soft">
            {view.members.length} {view.members.length === 1 ? "person" : "people"} · {done} with colors
          </span>
        </div>
      </Link>
    </li>
  );
}
