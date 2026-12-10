/**
 * Data access for groups. Phase 1 reads mock data (plus groups made or joined
 * in this visit, which aren't kept after a reload). Phase 2 replaces these
 * function bodies with Supabase queries; screens only call these functions.
 */
import { useSyncExternalStore } from "react";
import {
  MOCK_CURRENT_USER_ID, mockColorEntries, mockGroupInterpretations, mockGroupMembers, mockGroups, mockProfiles,
} from "@/mocks/data";
import type { ColorEntry, ColorType, Group, GroupInterpretation, Hex } from "@/types";

/** One paint in a group palette, always traceable to who chose it. */
export interface GroupPaint {
  userId: string;
  who: string;
  hex: Hex;
  name: string;
  why: string;
}

export interface GroupMemberView {
  userId: string;
  name: string;
  isYou: boolean;
  role: "owner" | "member";
  drawn: Hex | null;
  avoid: Hex | null;
}

export interface GroupView {
  group: Group;
  members: GroupMemberView[];
  drawn: GroupPaint[];
  avoid: GroupPaint[];
  /** Placeholder reading until Phase 3 writes one with AI. Null until two people have added colors. */
  reading: GroupInterpretation | null;
}

// Made or joined during this visit only.
const extraGroups: Group[] = [];
const extraMembers: Array<{ groupId: string; userId: string; role: "owner" | "member" }> = [];
// Deleted or left during this visit only.
const deletedGroups = new Set<string>();
const leftGroups = new Set<string>();
let version = 0;
const listeners = new Set<() => void>();
const changed = () => { version += 1; listeners.forEach((l) => l()); };

/** Re-render when a group is made or joined (use with useSyncExternalStore). */
export function useGroupsVersion(): number {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => version, () => 0);
}

function current(userId: string, type: ColorType): ColorEntry | undefined {
  return mockColorEntries.find((e) => e.userId === userId && e.colorType === type && e.isCurrent);
}

function membersOf(groupId: string) {
  return [
    ...mockGroupMembers.filter((m) => m.groupId === groupId).map((m) => ({ groupId, userId: m.userId, role: m.role })),
    ...extraMembers.filter((m) => m.groupId === groupId),
  ].filter((m) => !(m.userId === MOCK_CURRENT_USER_ID && leftGroups.has(groupId)));
}

function allGroups(): Group[] {
  return [...mockGroups, ...extraGroups].filter((g) => !deletedGroups.has(g.id));
}

export function groupView(groupId: string): GroupView | null {
  const group = allGroups().find((g) => g.id === groupId);
  if (!group) return null;
  const members = membersOf(groupId).map((m): GroupMemberView => {
    const profile = mockProfiles.find((p) => p.id === m.userId);
    return {
      userId: m.userId,
      name: m.userId === MOCK_CURRENT_USER_ID ? "you" : profile?.displayName ?? "someone",
      isYou: m.userId === MOCK_CURRENT_USER_ID,
      role: m.role,
      drawn: current(m.userId, "attraction")?.colorHex ?? null,
      avoid: current(m.userId, "avoidance")?.colorHex ?? null,
    };
  });
  const paints = (type: ColorType) =>
    members.flatMap((m): GroupPaint[] => {
      const e = current(m.userId, type);
      return e ? [{ userId: m.userId, who: m.name, hex: e.colorHex, name: e.colorName ?? "", why: e.explanation }] : [];
    });
  const ready = members.filter((m) => m.drawn && m.avoid).length >= 2;
  return { group, members, drawn: paints("attraction"), avoid: paints("avoidance"), reading: ready ? mockGroupInterpretations[groupId] ?? null : null };
}

/** The groups the current user belongs to. */
export function myGroups(): GroupView[] {
  return allGroups()
    .filter((g) => membersOf(g.id).some((m) => m.userId === MOCK_CURRENT_USER_ID))
    .map((g) => groupView(g.id)!)
    .filter(Boolean);
}

export function groupByInvite(code: string): GroupView | null {
  const group = allGroups().find((g) => g.inviteCode === code);
  return group ? groupView(group.id) : null;
}

const WORDS = ["moss", "clay", "lantern", "river", "linen", "ochre", "fern", "ember", "dune", "slate"];

/** Start a group (this visit only). Returns its id. */
export function createGroup(name: string): string {
  const n = extraGroups.length + 1;
  const pick = (i: number) => WORDS[(name.length * 7 + i * 3 + n) % WORDS.length];
  const id = `g-new-${n}`;
  const now = new Date().toISOString();
  extraGroups.push({
    id, name, createdBy: MOCK_CURRENT_USER_ID, inviteCode: `${pick(1)}-${pick(2)}-${10 + ((name.length * 13 + n) % 89)}`,
    isPrivate: true, createdAt: now, updatedAt: now,
  });
  extraMembers.push({ groupId: id, userId: MOCK_CURRENT_USER_ID, role: "owner" });
  changed();
  return id;
}

/** Join a group from its invite (this visit only). */
export function joinGroup(groupId: string) {
  if (membersOf(groupId).some((m) => m.userId === MOCK_CURRENT_USER_ID)) return;
  leftGroups.delete(groupId);
  if (mockGroupMembers.some((m) => m.groupId === groupId && m.userId === MOCK_CURRENT_USER_ID)) { changed(); return; }
  extraMembers.push({ groupId, userId: MOCK_CURRENT_USER_ID, role: "member" });
  changed();
}

/** Delete a group for everyone (owners only). This visit only, in the preview. */
export function deleteGroup(groupId: string) {
  deletedGroups.add(groupId);
  changed();
}

/** Leave a group you didn't start. Your colors come out of its palettes. */
export function leaveGroup(groupId: string) {
  leftGroups.add(groupId);
  const i = extraMembers.findIndex((m) => m.groupId === groupId && m.userId === MOCK_CURRENT_USER_ID);
  if (i >= 0) extraMembers.splice(i, 1);
  changed();
}

export function isMember(groupId: string): boolean {
  return membersOf(groupId).some((m) => m.userId === MOCK_CURRENT_USER_ID);
}

/** The invite link for a group, as it would be shared. Carries only the code, nothing private. */
export function invitePath(group: Group): string {
  return `/join/${group.inviteCode}`;
}
