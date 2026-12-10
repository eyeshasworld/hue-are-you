import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { IdentityCard } from "@/features/color-identity/IdentityCard";
import { normalizeHex } from "@/lib/utils/color";

export const metadata: Metadata = { title: "A color identity" };

const cardClass =
  "w-full max-w-[460px] shadow-[0_2px_4px_rgb(60_50_40/0.08),0_24px_48px_-24px_rgb(60_50_40/0.35)]";

/** Read "7f8c5a-c9a03a" into two HEX colors. Anything else is a 404. */
function parsePair(pair: string) {
  const [a, b, extra] = pair.split("-");
  if (extra !== undefined || a?.length !== 6 || b?.length !== 6) return null;
  const drawn = normalizeHex(a), avoid = normalizeHex(b);
  return drawn && avoid ? { drawn, avoid } : null;
}

async function SharedCard({ params }: { params: PageProps<"/card/[pair]">["params"] }) {
  const { pair } = await params;
  const colors = parsePair(pair);
  if (!colors) notFound();
  return <IdentityCard drawnHex={colors.drawn} avoidHex={colors.avoid} className={`paint-settle ${cardClass} [--r:-1deg]`} />;
}

/** A shared card: the two colors only. A person's words are never put in a link. */
export default function SharedCardPage({ params }: PageProps<"/card/[pair]">) {
  return (
    <main id="main" className="flex flex-1 flex-col items-center justify-center gap-10 px-6 py-16 pl-14 text-center sm:pl-20">
      <Suspense fallback={<div className={`${cardClass} aspect-[4/5] bg-paper-deep/60`} />}>
        <SharedCard params={params} />
      </Suspense>
      <div className="flex flex-col items-center gap-4">
        <p className="font-display text-4xl">and hue are you?</p>
        <Button href="/colors/new" size="lg">Find your two colors</Button>
      </div>
    </main>
  );
}
