import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-8 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
        <p><span className="font-display text-lg text-ink">hue are you?</span> More than a favorite color.</p>
        <p>
          Prototype with example data. <Link href="/login" className="underline underline-offset-4 hover:text-ink">Log in</Link>
        </p>
      </div>
    </footer>
  );
}
