/** Gradient pairs for G.E.M.S. value cards on the homepage. */
export const gemsLetterGradients: Record<string, { from: string; to: string }> = {
  G: { from: "#342079", to: "#6742dd" },
  E: { from: "#6742dd", to: "#3663cd" },
  M: { from: "#b25b0e", to: "#e3a02a" },
  S: { from: "#08554d", to: "#288476" },
};

/** Mission tiles: Model, Digital, Gemster, Transparent — initials + distinct gradients. */
export const missionVisualLetters = ["M", "D", "G", "T"] as const;

export const missionTileGradients: Record<
  (typeof missionVisualLetters)[number],
  { from: string; to: string }
> = {
  M: { from: "#342079", to: "#6742dd" },
  D: { from: "#6742dd", to: "#3663cd" },
  G: { from: "#243279", to: "#342079" },
  T: { from: "#08554d", to: "#288476" },
};
