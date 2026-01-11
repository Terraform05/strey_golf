type ScoutingPromptInput = {
  player: string;
  tone: "sportscenter" | "locker-room";
  record: string;
  points: number;
  ptPctg: number;
  npd: number;
  singlesPoints: number;
  singlesNpd: number;
  fourballPoints: number;
  fourballNpd: number;
  nemesis: string;
  patsy: string;
};

export function buildScoutingPrompt(input: ScoutingPromptInput) {
  return `You are generating a player scouting report for NSRC.

Tone: ${input.tone === "locker-room" ? "Sarcastic, locker-room roast." : "SportsCenter broadcast voice."}

Player data:
- Player: ${input.player}
- Record: ${input.record}
- Career points: ${input.points.toFixed(1)}
- Career Pt%: ${(input.ptPctg * 100).toFixed(1)}%
- Career NPD: ${input.npd.toFixed(2)}
- Singles points: ${input.singlesPoints.toFixed(1)}
- Singles NPD: ${input.singlesNpd.toFixed(2)}
- Fourball points: ${input.fourballPoints.toFixed(1)}
- Fourball NPD: ${input.fourballNpd.toFixed(2)}
- Nemesis: ${input.nemesis || "Unknown"}
- Patsy: ${input.patsy || "Unknown"}

Requirements:
- Use data-driven insights; avoid hallucinating facts.
- Highlight strengths and weaknesses.
- Provide a clear headline and verdict.
- Provide 3-5 signatureStats entries with label/value strings.
`;
}
