export const VIEWS = [
  { id: "team-results", title: "Team Results" },
  { id: "player-results", title: "Player Results" },
  { id: "tournament-view", title: "Scoreboard" },
  { id: "current-scoreboard", title: "Current Year Scoreboard" },
  { id: "player-match-history", title: "Player Match History" },
  { id: "nemesis", title: "Head-to-Head Dominance" },
  { id: "player-bios", title: "Player Bios" },
  { id: "logos-maps", title: "Logos and Course Maps" },
  { id: "ai-view", title: "AI Recap" },
] as const;

export type ViewId = (typeof VIEWS)[number]["id"];
