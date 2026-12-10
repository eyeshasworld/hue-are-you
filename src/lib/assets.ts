/**
 * One place that lists founder artwork. When a file is added to /public,
 * put its path here and every component using that slot picks it up.
 * `null` means "not supplied yet": a neutral placeholder is shown instead.
 */
export const artwork = {
  "landing/hero": null,
  "landing/groups": null,
  "onboarding/attraction": null,
  "onboarding/avoidance": null,
  "color-picker/empty": null,
  "groups/empty": null,
} satisfies Record<string, string | null>;

export type ArtworkName = keyof typeof artwork;

/*
  Paper, desk and cover textures are placeholder CSS noise in src/app/globals.css
  (--grain, --fibres). Swap them for scans in public/textures when supplied.
*/
