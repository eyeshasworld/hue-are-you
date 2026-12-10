import type { ReactNode } from "react";
import { SiteNav } from "@/components/navigation/SiteNav";

/** The desk the group screens sit on: the nav along the top, then the page. */
export function DeskPage({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[1240px] flex-col gap-6 px-5 py-5 sm:px-10 sm:py-7 lg:h-dvh lg:min-h-0">
      <SiteNav current="/groups" />
      {children}
    </main>
  );
}
