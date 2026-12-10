import { Sketchbook } from "@/features/color-identity/Sketchbook";

/** The landing page is a closed sketchbook. Opening it starts the questions. */
export default function Home() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <h1 className="sr-only">hue are you?</h1>
      <Sketchbook />
    </main>
  );
}
