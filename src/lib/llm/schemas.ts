export const scoutingReportSchema = {
  description: "NSRC player scouting report",
  type: "object",
  properties: {
    player: {
      type: "string",
      description: "Player name",
    },
    tone: {
      type: "string",
      enum: ["sportscenter", "locker-room"],
      description: "Narrative voice style",
    },
    headline: {
      type: "string",
      description: "One-line hook for the player",
    },
    summary: {
      type: "string",
      description: "Short summary of the player profile",
    },
    strengths: {
      type: "array",
      items: { type: "string" },
      description: "Key strengths based on stats",
    },
    weaknesses: {
      type: "array",
      items: { type: "string" },
      description: "Key weaknesses based on stats",
    },
    signatureStats: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          value: { type: "string" },
        },
        required: ["label", "value"],
      },
      description: "Top stats to show in the UI",
    },
    nemesis: {
      type: "string",
      description: "Opponent that dominates this player",
    },
    patsy: {
      type: "string",
      description: "Opponent that this player dominates",
    },
    verdict: {
      type: "string",
      description: "Final one-line verdict",
    },
  },
  required: [
    "player",
    "tone",
    "headline",
    "summary",
    "strengths",
    "weaknesses",
    "signatureStats",
    "nemesis",
    "patsy",
    "verdict",
  ],
};
