import Link from "next/link";
import { MainNav } from "@/components/navigation/MainNav";

export function SiteHeader() {
  return (
    <header className="relative border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Wordmark set in the display face. Not a logo: swap in founder artwork when it exists. */}
        <Link href="/" className="font-display text-3xl leading-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink">
          hue are you?
        </Link>
        <MainNav />
      </div>
    </header>
  );
}
