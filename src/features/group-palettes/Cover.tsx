import type { ReactNode } from "react";
import { PencilBox } from "@/components/sketch/PencilBox";
import { PencilSpiral } from "@/components/sketch/PencilSpiral";
import { COVER, PAGE_PAPER } from "@/components/sketch/kit";

/** A closed sketchbook on the desk, with a paper label on the cover for whatever goes on it. */
export function Cover({ children, seed = 5 }: { children: ReactNode; seed?: number }) {
  return (
    <div className="relative mx-auto mt-6 flex w-full max-w-[720px] items-center justify-center px-5 py-14 sm:max-h-[560px] sm:flex-1 sm:px-12">
      <PencilBox shade={COVER} paper={PAGE_PAPER} seed={seed} radius={8} />
      <div className="pointer-events-none absolute inset-x-2 -top-[22px] h-11"><PencilSpiral className="h-full w-full overflow-visible" /></div>
      <div className="relative flex w-full max-w-[480px] -rotate-1 flex-col items-center gap-4 px-6 py-8 text-center sm:px-10 sm:py-10">
        <PencilBox paper={PAGE_PAPER} seed={seed + 7} radius={3} />
        <div className="relative flex w-full flex-col items-center gap-4">{children}</div>
      </div>
    </div>
  );
}
