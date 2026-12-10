import type { Metadata } from "next";
import { IdentityExercise } from "@/features/color-identity/IdentityExercise";

export const metadata: Metadata = { title: "Your two colors" };

export default function NewIdentityPage() {
  return <IdentityExercise />;
}
