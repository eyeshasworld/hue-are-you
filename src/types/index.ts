/**
 * Shared data shapes. These mirror the database tables in docs/PRD.md §10 and
 * the AI outputs in §11, so mock data in Phase 1 can be swapped for Supabase
 * in Phase 2 without touching the pages.
 */

/** A color as a 7-character HEX string, e.g. "#7a8c5e". */
export type Hex = `#${string}`;

export type ColorType = "attraction" | "avoidance";

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ColorEntry {
  id: string;
  userId: string;
  colorHex: Hex;
  colorType: ColorType;
  /** The person's own name for the color, e.g. "grandma's wall". */
  colorName: string | null;
  explanation: string;
  createdAt: string;
  /** Only one current entry per user per color type. Older ones are history. */
  isCurrent: boolean;
}

/** A user's current pair of colors. */
export interface ColorIdentity {
  userId: string;
  attraction: ColorEntry;
  avoidance: ColorEntry;
}

export type GroupRole = "owner" | "member";

export interface Group {
  id: string;
  name: string;
  createdBy: string;
  inviteCode: string;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GroupMember {
  id: string;
  groupId: string;
  userId: string;
  role: GroupRole;
  joinedAt: string;
}

/** One swatch in a group palette, always traceable to who chose it. */
export interface PaletteSwatch {
  userId: string;
  displayName: string;
  colorHex: Hex;
  explanation: string;
}

export interface GroupPalette {
  id: string;
  groupId: string;
  paletteType: ColorType;
  swatches: PaletteSwatch[];
  createdAt: string;
}

/** AI output for one person (PRD §11). Always shown apart from the user's own words. */
export interface PersonalInterpretation {
  interpretation: string;
  moodWords: string[];
  observation: string;
  reflectionQuestion: string | null;
}

/** AI output for a group (PRD §11). */
export interface GroupInterpretation {
  overallMood: string;
  commonThemes: string[];
  interestingDifferences: string[];
  notableContrasts: string[];
  conversationStarter: string;
}
