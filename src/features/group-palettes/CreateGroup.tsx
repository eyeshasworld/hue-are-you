"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Cover } from "./Cover";
import { createGroup, groupView, invitePath } from "./data";

const NAME_MAX = 40;

/** Start a group: write its name on a blank cover, then get the invite link. */
export function CreateGroup() {
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);
  const [madeId, setMadeId] = useState<string | null>(null);
  const [status, setStatus] = useState("");

  if (madeId) {
    const view = groupView(madeId)!;
    const url = typeof window === "undefined" ? invitePath(view.group) : `${window.location.origin}${invitePath(view.group)}`;
    async function share() {
      try {
        if (navigator.share) await navigator.share({ title: view.group.name, text: `Add your colors to ${view.group.name}`, url });
        else { await navigator.clipboard.writeText(url); setStatus("link copied!"); }
      } catch {
        // Share sheet closed: nothing to report.
      }
    }
    return (
      <Cover>
        <h1 className="font-display text-[2.4rem] leading-[1.05] [overflow-wrap:anywhere] sm:text-5xl">{view.group.name}</h1>
        <p className="text-ink-soft">send this to your friends so they can add their colors:</p>
        <p className="font-hex w-full rounded-md bg-paper-deep/50 px-3 py-2 text-sm [overflow-wrap:anywhere]">{url}</p>
        <p className="text-xs text-ink-soft">The link only has the group&apos;s invite code in it, nothing anyone wrote. (In this preview it&apos;s a placeholder.)</p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Button size="sm" onClick={share}>share invite link</Button>
          <Button size="sm" href={`/groups/${madeId}`}>open the group</Button>
        </div>
        <p role="status" className="h-4 text-xs text-ink-soft">{status}</p>
      </Cover>
    );
  }

  return (
    <Cover>
      <form
        className="flex w-full flex-col items-center gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const n = name.trim();
          if (!n) { setMissing(true); return; }
          setMadeId(createGroup(n.slice(0, NAME_MAX)));
        }}
      >
        <h1 className="font-display text-[2.2rem] leading-none sm:text-5xl">start a group.</h1>
        <label htmlFor="group-name" className="sr-only">Name your group</label>
        <input
          id="group-name"
          autoFocus
          value={name}
          maxLength={NAME_MAX}
          onChange={(e) => { setName(e.target.value); setMissing(false); }}
          placeholder="name your group"
          autoComplete="off"
          aria-invalid={missing}
          aria-describedby={missing ? "group-name-msg" : undefined}
          className="h-14 w-full min-w-0 border-0 bg-transparent text-center font-display text-[2rem] text-ink outline-none placeholder:text-ink-soft/55"
        />
        <p id="group-name-msg" className="h-5 text-sm text-ink-soft">{missing ? "give it a name first, anything you'll recognise." : ""}</p>
        <Button type="submit">make the group</Button>
      </form>
    </Cover>
  );
}
