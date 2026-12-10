/**
 * Data access for groups. Phase 1 reads mock data; Phase 2 replaces these
 * function bodies with Supabase queries. Pages only call these functions.
 */
import { mockColorEntries, mockGroupMembers, mockGroups, mockProfiles } from "@/mocks/data";
import type { ColorType, Group, PaletteSwatch } from "@/types";

export async function getGroup(groupId: string): Promise<Group | null> {
  return mockGroups.find((g) => g.id === groupId) ?? null;
}

/** Build a palette from each member's current color of one type. Members who haven't chosen yet are skipped. */
export async function getGroupPalette(groupId: string, type: ColorType): Promise<PaletteSwatch[]> {
  const memberIds = mockGroupMembers.filter((m) => m.groupId === groupId).map((m) => m.userId);
  return memberIds.flatMap((userId) => {
    const entry = mockColorEntries.find((e) => e.userId === userId && e.colorType === type && e.isCurrent);
    const profile = mockProfiles.find((p) => p.id === userId);
    if (!entry || !profile) return [];
    return [{ userId, displayName: profile.displayName, colorHex: entry.colorHex, explanation: entry.explanation }];
  });
}
