import type { Metadata } from "next";
import { Sketchbook } from "@/features/color-identity/Sketchbook";

export const metadata: Metadata = { title: "Your two colors" };

/** Straight into the open sketchbook, skipping the cover. */
export default function NewIdentityPage() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <Sketchbook startOpen />
    </main>
  );
}
