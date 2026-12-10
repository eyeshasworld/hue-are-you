"use client";

import { useSyncExternalStore } from "react";
import type { Hex } from "@/types";
import { normalizeHex } from "@/lib/utils/color";

/**
 * The person's in-progress answers. Phase 1 keeps them in this browser's
 * localStorage only. Phase 2 saves them to Supabase instead.
 */
export interface IdentityDraft {
  drawnHex: Hex | null;
  drawnName: string;
  drawnWhy: string;
  avoidHex: Hex | null;
  avoidName: string;
  avoidWhy: string;
  completedAt: string | null;
}

const KEY = "hue-are-you:identity-draft";
export const emptyDraft: IdentityDraft = {
  drawnHex: null, drawnName: "", drawnWhy: "", avoidHex: null, avoidName: "", avoidWhy: "", completedAt: null,
};

let cached: IdentityDraft | null = null;
const listeners = new Set<() => void>();

function read(): IdentityDraft {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Partial<IdentityDraft>) : {};
    cached = {
      drawnHex: normalizeHex(parsed.drawnHex ?? "") ?? null,
      drawnName: typeof parsed.drawnName === "string" ? parsed.drawnName : "",
      drawnWhy: typeof parsed.drawnWhy === "string" ? parsed.drawnWhy : "",
      avoidHex: normalizeHex(parsed.avoidHex ?? "") ?? null,
      avoidName: typeof parsed.avoidName === "string" ? parsed.avoidName : "",
      avoidWhy: typeof parsed.avoidWhy === "string" ? parsed.avoidWhy : "",
      completedAt: typeof parsed.completedAt === "string" ? parsed.completedAt : null,
    };
  } catch {
    cached = emptyDraft;
  }
  return cached;
}

export function updateDraft(patch: Partial<IdentityDraft>) {
  cached = { ...read(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    // Storage full or blocked: keep the answers in memory for this visit.
  }
  listeners.forEach((l) => l());
}

export function clearDraft() {
  cached = emptyDraft;
  try { window.localStorage.removeItem(KEY); } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Returns null during server rendering, then the saved draft in the browser. */
export function useIdentityDraft(): IdentityDraft | null {
  return useSyncExternalStore(subscribe, read, () => null);
}
