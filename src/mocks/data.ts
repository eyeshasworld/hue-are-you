/**
 * Mock data for the Phase 1 prototype. Shapes match src/types, which mirror
 * the planned database tables. Replace with Supabase queries in Phase 2.
 */
import type {
  ColorEntry, Group, GroupInterpretation, GroupMember, PersonalInterpretation, Profile,
} from "@/types";

const t = "2026-12-01T12:00:00.000Z";

function profile(id: string, displayName: string): Profile {
  return {
    id, displayName, username: displayName.toLowerCase(), avatarUrl: null,
    bio: null, isPublic: false, createdAt: t, updatedAt: t,
  };
}

export const mockProfiles: Profile[] = [
  profile("u-me", "You"),
  profile("u-maya", "Maya"),
  profile("u-theo", "Theo"),
  profile("u-ines", "Inès"),
  profile("u-sam", "Sam"),
];

/** The signed-in user in the prototype. */
export const MOCK_CURRENT_USER_ID = "u-me";

function entry(
  userId: string, colorType: ColorEntry["colorType"], colorHex: ColorEntry["colorHex"], colorName: string, explanation: string,
): ColorEntry {
  return { id: `${userId}-${colorType}`, userId, colorType, colorHex, colorName, explanation, createdAt: t, isCurrent: true };
}

export const mockColorEntries: ColorEntry[] = [
  entry("u-me", "attraction", "#7f8c5a", "garden wall moss", "It reminds me of the moss on the wall outside my grandmother's house. Quiet and a bit overgrown."),
  entry("u-me", "avoidance", "#e8547a", "shouty pink", "I find it too loud. It feels like it's asking for attention I don't have."),
  entry("u-maya", "attraction", "#e8547a", "brave lipstick", "It's the color of my favourite lipstick. It makes me feel brave."),
  entry("u-maya", "avoidance", "#8a7f6b", "waiting room", "It feels like a waiting room. I don't know why, I just do."),
  entry("u-theo", "attraction", "#2e4a8c", "after sunset", "The colour of the sky about twenty minutes after sunset."),
  entry("u-theo", "avoidance", "#c9b458", "car sick yellow", "I associate it with being car sick as a kid."),
  entry("u-ines", "attraction", "#c97b4a", "terracotta", "Terracotta pots, summer, my mum's kitchen."),
  entry("u-ines", "avoidance", "#7f8c5a", "soggy forest", "It makes me feel a bit damp, like a forest after too much rain."),
  // Sam has joined a group but hasn't picked colors yet.
];

export const mockGroups: Group[] = [
  {
    id: "g-studio", name: "Studio friends", createdBy: "u-me", inviteCode: "moss-lantern-42",
    isPrivate: true, createdAt: t, updatedAt: t,
  },
  {
    id: "g-family", name: "Sunday lunch", createdBy: "u-ines", inviteCode: "clay-river-17",
    isPrivate: true, createdAt: t, updatedAt: t,
  },
];

function member(groupId: string, userId: string, role: GroupMember["role"] = "member"): GroupMember {
  return { id: `${groupId}-${userId}`, groupId, userId, role, joinedAt: t };
}

export const mockGroupMembers: GroupMember[] = [
  member("g-studio", "u-me", "owner"),
  member("g-studio", "u-maya"),
  member("g-studio", "u-theo"),
  member("g-studio", "u-ines"),
  member("g-family", "u-ines", "owner"),
  member("g-family", "u-me"),
  member("g-family", "u-sam"),
];

/** Placeholder AI output, written in the tone the PRD asks for. Not real AI. */
export const mockPersonalInterpretations: Record<string, PersonalInterpretation> = {
  "u-me": {
    interpretation:
      "You seem drawn to colors that feel lived-in and a little untamed, and less drawn to ones that ask for attention. Both of your answers talk about how a color behaves around you: one lets you be quiet, the other doesn't.",
    moodWords: ["grounded", "quiet", "nostalgic", "unhurried"],
    observation: "Both of your reasons are about a place or a feeling of space, not the color on its own.",
    reflectionQuestion: "Is there a time when a loud color felt right to you?",
  },
};

export const mockGroupInterpretations: Record<string, GroupInterpretation> = {
  "g-studio": {
    overallMood: "Warm and a little nostalgic, with one strong pull toward evening blues.",
    commonThemes: ["Places from childhood", "Colors that feel like a mood rather than an object"],
    interestingDifferences: [
      "Maya's favourite pink is the color you'd rather avoid.",
      "Your moss green feels calm to you and damp to Inès.",
    ],
    notableContrasts: ["Everyone's attraction colors are muted except one bright pink."],
    conversationStarter: "Maya and you described the same pink in opposite ways. What does it remind each of you of?",
  },
  "g-family": {
    overallMood: "Earthy and homely: both of you reach for colors that feel like a place.",
    commonThemes: ["Home and the people in it"],
    interestingDifferences: ["Your moss green is the color Inès would rather avoid."],
    notableContrasts: ["One of you finds green calm, the other finds it damp."],
    conversationStarter: "What would a room painted in both of your favorite colors feel like?",
  },
};
