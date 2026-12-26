/** Gradient pairs for G.E.M.S. value cards on the homepage. */
export const gemsLetterGradients: Record<string, { from: string; to: string }> = {
  G: { from: "#9b1415", to: "#d94321" },
  E: { from: "#d94321", to: "#e79027" },
  M: { from: "#b25b0e", to: "#e3a02a" },
  S: { from: "#08554d", to: "#288476" },
};

/** Mission tiles: Model, Digital, Gemster, Transparent — initials + distinct gradients. */
export const missionVisualLetters = ["M", "D", "G", "T"] as const;

export const missionTileGradients: Record<
  (typeof missionVisualLetters)[number],
  { from: string; to: string }
> = {
  M: { from: "#9b1415", to: "#d94321" },
  D: { from: "#d94321", to: "#e79027" },
  G: { from: "#75301e", to: "#9b1415" },
  T: { from: "#08554d", to: "#288476" },
};
