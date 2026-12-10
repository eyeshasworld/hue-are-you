import { Button } from "@/components/ui/Button";
import { PaintChip } from "@/components/color/PaintChip";
import { PaletteStrip } from "@/components/color/PaletteStrip";
import { getGroupPalette } from "@/features/group-palettes/data";

const steps = [
  { title: "Pick the color you're drawn to", body: "Whatever pulls at you right now. It doesn't have to be your favourite forever." },
  { title: "Pick the one you're not", body: "The shade you'd skip, avoid, or just don't get along with at the moment." },
  { title: "Say why", body: "A memory, a feeling, a place. A sentence is plenty. “I don't know why” counts too." },
];

export default async function Home() {
  // Example group from the mock data, so the palettes below are the same ones the prototype uses.
  const [drawnTo, avoided] = await Promise.all([
    getGroupPalette("g-studio", "attraction"),
    getGroupPalette("g-studio", "avoidance"),
  ]);

  return (
    <main id="main" className="flex-1">
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-6 pt-16 pb-24 sm:pt-24 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col items-start gap-8">
          <h1 className="font-display text-7xl leading-[0.8] sm:text-8xl lg:text-9xl">hue are you?</h1>
          <p className="max-w-md text-lg leading-relaxed text-ink-soft">
            Choose the color you&rsquo;re most drawn to right now, and the one you&rsquo;re least drawn to. Then tell us why. The
            reasons are where it gets interesting.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Button href="/colors/new" size="lg">Choose your two colors</Button>
            <Button href="/groups/new" variant="quiet">or start a group with friends</Button>
          </div>
        </div>

        {/* A loose pile of example answers, like sample cards on a desk. */}
        <div className="relative mx-auto h-[480px] w-full max-w-[340px] sm:max-w-[460px]" aria-label="Example answers">
          <PaintChip hex="#7f8c5a" caption="the moss on my grandmother's wall" size="sm" className="absolute top-0 left-0 -rotate-6 sm:w-48" />
          <PaintChip hex="#2e4a8c" caption="the sky after sunset" size="sm" className="absolute top-20 right-0 rotate-3 sm:w-48" />
          <PaintChip hex="#e8547a" caption="my favourite lipstick" className="absolute bottom-0 left-1/2 -translate-x-1/2 rotate-2" />
        </div>
      </section>

      {/* How it works: a real sequence, so numbered. */}
      <section className="border-y border-line bg-paper-deep/50">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="max-w-xl font-display text-4xl leading-[0.95] sm:text-5xl">Two colors, and the reasons behind them</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-3">
                <span className="text-2xl font-light tabular-nums text-ink-soft" aria-hidden="true">{i + 1}</span>
                <h3 className="text-lg font-medium">{step.title}</h3>
                <p className="leading-relaxed text-ink-soft">{step.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-12 max-w-2xl leading-relaxed">
            You get a page with both colors, your own words, and a gentle reading of what they might say about you right now.
            It&rsquo;s a reflection, not a personality test.
          </p>
        </div>
      </section>

      {/* Groups */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col items-start gap-6">
            <h2 className="font-display text-4xl leading-[0.95] sm:text-5xl">Same pink, two stories</h2>
            <p className="max-w-md leading-relaxed text-ink-soft">
              Invite friends and put your colors side by side. You&rsquo;ll get one palette of everything your group is drawn to,
              one of everything it avoids, and the stories behind each color. Sometimes one person&rsquo;s favourite is
              another&rsquo;s least favourite.
            </p>
            <Button href="/groups/new" variant="secondary">Start a group</Button>
          </div>
          <div className="flex flex-wrap justify-center gap-6 sm:flex-nowrap">
            <PaintChip hex="#e8547a" caption="makes me feel brave" byline="Maya is drawn to it" className="-rotate-2" />
            <PaintChip hex="#e8547a" caption="too loud, asks for attention" byline="you avoid it" className="rotate-2" />
          </div>
        </div>

        <div className="mt-20 grid gap-8 md:grid-cols-2">
          <PaletteStrip label="What the group is drawn to" swatches={drawnTo} />
          <PaletteStrip label="What the group avoids" swatches={avoided} />
        </div>
        <p className="mt-4 text-sm text-ink-soft">Example group. Every color keeps its exact HEX and the name of who chose it.</p>
      </section>
    </main>
  );
}
