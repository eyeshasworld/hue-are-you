"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";
import { navItems } from "./nav-items";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <>
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-baseline gap-1.5 rounded-sm py-1 underline-offset-[6px] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink",
                active ? "text-ink underline decoration-ink/60" : "text-ink-soft",
              )}
            >
              {item.label}
              {item.soon ? <span className="text-[10px] text-ink-soft/80">soon</span> : null}
            </Link>
          </li>
        );
      })}
    </>
  );
}

export function MainNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav aria-label="Main">
      <ul className="hidden items-center gap-7 text-sm md:flex">
        <NavLinks pathname={pathname} />
      </ul>

      <button
        type="button"
        className="rounded-full border border-line px-4 py-1.5 text-sm md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
      </button>

      {open ? (
        <ul
          id="mobile-nav"
          className="absolute inset-x-0 top-full z-20 flex flex-col gap-3 border-b border-line bg-paper px-6 py-5 text-base md:hidden"
        >
          <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
        </ul>
      ) : null}
    </nav>
  );
}
