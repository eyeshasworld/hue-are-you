"use client";

import { useSyncExternalStore } from "react";
import type { Hex } from "@/types";
import type { ColorIdentity } from "@/lib/ai/identity";

/**
 * The person's in-progress answers, kept in memory only: reloading the page
 * starts a fresh sketchbook (the founder's call). Phase 2 can save finished
 * identities to Supabase for signed-in people.
 */
export interface IdentityDraft {
  drawnHex: Hex | null;
  drawnName: string;
  drawnWhy: string;
  avoidHex: Hex | null;
  avoidName: string;
  avoidWhy: string;
  completedAt: string | null;
  /** The color identity made from these answers, and the answers it was made from (so it's only remade when they change). */
  identity: ColorIdentity | null;
  identityFor: string | null;
}

export const emptyDraft: IdentityDraft = {
  drawnHex: null, drawnName: "", drawnWhy: "", avoidHex: null, avoidName: "", avoidWhy: "", completedAt: null, identity: null, identityFor: null,
};

let cached: IdentityDraft | null = null;
const listeners = new Set<() => void>();

function read(): IdentityDraft {
  if (!cached) {
    cached = emptyDraft;
    // Earlier versions kept answers in this browser; tidy them away.
    try { window.localStorage.removeItem("hue-are-you:identity-draft"); } catch {}
  }
  return cached;
}

export function updateDraft(patch: Partial<IdentityDraft>) {
  cached = { ...read(), ...patch };
  listeners.forEach((l) => l());
}

export function clearDraft() {
  cached = emptyDraft;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Returns null during server rendering, then the current draft in the browser. */
export function useIdentityDraft(): IdentityDraft | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
