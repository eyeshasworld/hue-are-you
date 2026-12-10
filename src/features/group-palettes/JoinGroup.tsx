"use client";

import { useRouter } from "next/navigation";
import { PaintSwatch } from "@/components/color/PaintSwatch";
import { Button } from "@/components/ui/Button";
import { Cover } from "./Cover";
import { groupByInvite, isMember, joinGroup, useGroupsVersion } from "./data";

/** Opening an invite link: who's in the group, and a way in. */
export function JoinGroup({ code }: { code: string }) {
  useGroupsVersion();
  const router = useRouter();
  const view = groupByInvite(code);

  if (!view) {
    return (
      <Cover>
        <h1 className="font-display text-[2.2rem] leading-none sm:text-5xl">this invite doesn&apos;t open.</h1>
        <p className="text-ink-soft">The link may be mistyped, or the group may have closed it. Ask whoever sent it for a new one.</p>
        <Button href="/groups">my groups</Button>
      </Cover>
    );
  }

  const already = isMember(view.group.id);
  const others = view.members.filter((m) => !m.isYou);
  return (
    <Cover>
      <p className="text-ink-soft">you&apos;re invited to</p>
      <h1 className="font-display text-[2.4rem] leading-[1.05] [overflow-wrap:anywhere] sm:text-5xl">{view.group.name}</h1>
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2" aria-label="Already in the group">
        {others.map((m) => (
          <li key={m.userId} className="flex items-center gap-1.5">
            {m.drawn ? <PaintSwatch hex={m.drawn} shape="dab" decorative className="h-6 w-6" /> : null}
            <span>{m.name}</span>
          </li>
        ))}
      </ul>
      {already ? (
        <>
          <p className="text-sm text-ink-soft">you&apos;re already in this group.</p>
          <Button href={`/groups/${view.group.id}`}>open the group</Button>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-soft">Joining adds your two colors, and why you chose them, to the group&apos;s palettes. Only people in the group can see them.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => { joinGroup(view.group.id); router.push(`/groups/${view.group.id}`); }}>join with my colors</Button>
            <Button href="/colors/new">pick my colors first</Button>
          </div>
        </>
      )}
    </Cover>
  );
}
