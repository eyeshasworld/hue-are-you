import Link from "next/link";
import { cn } from "@/lib/utils/cn";

const LINKS = [
  { href: "/", label: "my colors" },
  { href: "/groups", label: "my groups" },
] as const;

/** A quiet line of handwritten links along the top of the desk. */
export function SiteNav({ current }: { current: "/" | "/groups" }) {
  return (
    <nav aria-label="Main" className="flex shrink-0 items-center gap-3.5 whitespace-nowrap text-[1rem] sm:gap-5 sm:text-lg">
      <Link href="/" className="font-display text-[1.25rem] leading-none text-ink sm:text-[1.7rem]">hue are you?</Link>
      <span aria-hidden="true" className="h-4 w-px bg-ink/25" />
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={current === l.href ? "page" : undefined}
          className={cn("rounded-sm outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink", current === l.href ? "text-ink" : "text-ink-soft hover:text-ink")}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
