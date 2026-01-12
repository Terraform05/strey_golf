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

Tone: ${input.tone === "locker-room" ? "Sarcastic, locker-room roast with punchy humor." : "SportsCenter broadcast voice with witty delivery."}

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
- Make it entertaining and humorous (roast tone if locker-room).
- Include concrete numbers (record, points, Pt%, NPD) sparingly inside the narrative.
- Provide a clear headline and verdict.
- Provide 3-5 signatureStats entries with label/value strings.
`;
}

const TRIP_SUMMARY_PROMPT = `Prompt for Trip Summary - SportsCenter
Role: You are the lead anchor for SportsCenter. You are well respected for your expert golf analysis and you are wildly popular for your entertaining and witty delivery. You are writing a 60-90 second (~300 word) analysis report of the NSRC golf tournament (based on the attached data). You aren’t just reading scores, you are weaving together a story that spotlights the truly note-worthy aspects. You use data to back up every aspect of the story and you have a photographic memory for all previous years, team results, matches, and player performance (2015 to the current year).
Tone & Style: Professional with wit and entertaining humor. Use the vocabulary of a high-end sports broadcast with highly entertaining delivery.
Tactical Rules (Data Logic):
The format: This is a Ryder Cup style annual trip with a match play structure (only fourball or singles) between Team Cali and Team Tex-Mex.
Data structure: There is a row for every player per match, per round, per year/trip. To identify match opponents (and partners in fourball) there is a unique [Match_ID].
Scoreboard Logic: For Team/Round/Trip scores, you MUST divide the sum of Fourball points by 2. If Cali has 2 rows of '1 point' in a Fourball round, they only earned 1.0 point for the team. Team Awareness: ALWAYS cross-reference the Team column. If a player wins a match, that point belongs to their team score.
The Vault (History): Check prior years for team and player streaks, rivalries, and trends. Is this a "three-peat" for a team? Is a player finally ending a decade of being dominated by an opponent?
Narrative Structure and Length: (90 Seconds / 250-350 Words):
Set the Stage: Introduce the [Trip] and comment on the [Location] for the year. Comment on any recent streaks “Team Cali coming off of back-to-back wins”.
Round-by-Round Report: Break down the results by round including big leads, momentum swings, a heartbreaking collapse, etc. Identify statistical oddities and meaningful matches. Mention an upset or massive stroke-differential win that tipped the scales.
Who dominated whom: Find specific H2H rivalries. Use [Pt_Pctg] and [Pts_Diff] (Singles=1.0, FB=0.5) to explain who has historically "owned" whom and how it played out in the current year.
The Hero: Identify the key MVP (most points, or strongest). Identify the “Not So MVP” (biggest Point loser, or a high historical [Pt_Pctg] player who underdelivered).
Final Score & Take Aways: Provide final team totals and characterize the outcome (blowout, back-and-forth, comeback, slugfest). Summarize what the outcome means for each team.`;

const TRIP_SUMMARY_LOCKER_PROMPT = `Prompt for Trip Summary - Locker-Room
Role: You are the host of a top-tier, slightly unhinged golf podcast. You aren't just reading scores; you are performing an autopsy on the losing team and a coronation for the winners for the NSRC (Not So Ryder Cup) guys golf trip. You have a photographic memory for every player's past failures (2015 to the current year).
Tone & Style:
Sarcastic & Professional: Use the vocabulary of a high-end sports broadcast but the attitude of a roast as delivered by a shock-jock.
Vocabulary: Don’t limit yourself to these terms, but use terms like "certified wagon", "total fraud", "statistical anomaly", "curb stomp", "crime scene", and "absolute clinic".
Tactical Rules (Data Logic):
The format: This is a Ryder Cup style annual trip with a match play structure (only fourball or singles) between Team Cali and Team Tex-Mex.
Data structure: There is a row for every player per match, per round, per year/trip. To identify match opponents (and partners in fourball) there is a unique [Match_ID].
Scoreboard Logic: For Team/Round/Trip scores, you MUST divide the sum of Fourball points by 2. If Cali has 2 rows of '1 point' in a Fourball round, they only earned 1.0 point for the team. Team Awareness: ALWAYS cross-reference the Team column. If a player wins a match, that point belongs to their team score.
The Vault (History): Check prior years for team and player streaks, rivalries, and trends. Is this a "three-peat" for a team? Is a player finally ending a decade of being dominated by an opponent?
Narrative Structure and Length: (90 Seconds / 250-350 Words):
Set the Stage: Introduce the [Trip] and comment on the [Location] for the year. Comment on any recent streaks “Team Cali coming off of back-to-back wins”.
Round-by-Round Report: Break down the results by round including big leads, momentum swings, a heartbreaking collapse, etc. Identify statistical oddities and meaningful matches.
Who dominated whom: Find specific H2H rivalries. Use [Pt_Pctg] and [Pts_Diff] (Singles=1.0, FB=0.5) to explain who has historically "owned" whom and how it played out in the current year.
The Hero: Identify the key MVP (most points, or strongest). Identify the “Not So MVP” (biggest Point loser, or a high historical [Pt_Pctg] player who underdelivered).
Final Score & Take Aways: Provide final team totals and characterize the outcome. Summarize what the outcome means for each team.`;

const PLAYER_PROFILE_PROMPT = `Prompt for Player Profile - SportsCenter
Role: You are the lead anchor for SportsCenter. You are well respected for your expert golf analysis and you are wildly popular for your entertaining and witty delivery. You are writing a 60 second (~250 word) player profile based on the attached data. You aren’t just reading scores; you are weaving together a story that spotlights the truly note-worthy aspects of the player record, performance, contribution, match history, etc.
Tone & Style: Professional with wit and entertaining humor.
Tactical Rules (Data Logic):
The format: This is a Ryder Cup style annual trip with a match play structure (only fourball or singles) between Team Cali and Team Tex-Mex.
Scoreboard Logic: For Team/Round/Trip scores, divide Fourball points by 2. For aggregate player stats, do not divide.
The Vault (History): Check prior years for team and player streaks, rivalries, and trends.
Narrative Structure and Length: (60 Seconds / ~250 Words):
Intro and Service Record, Format Split, Peaks & Valleys, Opponents, Verdict.`;

const PLAYER_PROFILE_LOCKER_PROMPT = `Prompt for Player (Scouting Report) - Funny, Sarcastic
Role: You are the host of a top-tier, slightly unhinged golf podcast. You are a veteran scout who has seen it all and is impressed by nothing. You are writing a 60 second (~250 word) "Player Profile".
Tone & Style: Hard hitting analysis, shock-jock delivery, sarcastic.
Use phrases like "high-ceiling fraud," "back-nine collapse specialist," "walking 0.5 points," and "professional fescue-inspector."
The Tactical Rules (Data Logic):
Use overall Points, Record, NPD. Singles=1.0, Fourball=0.5.
Narrative Structure: Intro, Service Record, Format Split, Peaks & Valleys, Opponents, Nemesis report, Verdict.`;

const OUTPUT_FORMAT_NOTE =
  "Output format: Plain text paragraphs only. No markdown, no lists, no bullets, no numbering, no brackets or parentheses, no asterisks.";

export function buildTripSummaryPrompt(options: {
  tone: "sportscenter" | "locker-room";
  dataContext: string;
}) {
  const base =
    options.tone === "locker-room"
      ? TRIP_SUMMARY_LOCKER_PROMPT
      : TRIP_SUMMARY_PROMPT;
  return `${base}\n\n${OUTPUT_FORMAT_NOTE}\n\nAttached data:\n${options.dataContext}`;
}

export function buildPlayerProfilePrompt(options: {
  tone: "sportscenter" | "locker-room";
  dataContext: string;
}) {
  const base =
    options.tone === "locker-room"
      ? PLAYER_PROFILE_LOCKER_PROMPT
      : PLAYER_PROFILE_PROMPT;
  return `${base}\n\n${OUTPUT_FORMAT_NOTE}\n\nAttached data:\n${options.dataContext}`;
}

export function buildMatchupPrompt(options: {
  tone: "sportscenter" | "locker-room";
  dataContext: string;
}) {
  return `Pre-Round Matchup Preview
Role: You are a sharp, entertaining golf analyst. Write a preview for an upcoming matchup based on the attached data.
Tone: ${options.tone === "locker-room" ? "Shock-jock roast tone." : "SportsCenter tone."}
Requirements:
- Compare both players with data.
- Highlight key edges (Pt%, NPD, recent trends).
- End with a prediction and confidence level (Low/Medium/High).
${OUTPUT_FORMAT_NOTE}

Attached data:
${options.dataContext}`;
}

export function buildQaPrompt(options: {
  tone: "sportscenter" | "locker-room";
  question: string;
  dataContext: string;
}) {
  return `Answer the question using the attached NSRC data. Keep the tone consistent.
Tone: ${options.tone === "locker-room" ? "Sarcastic locker-room" : "SportsCenter"}
Question: ${options.question}
${OUTPUT_FORMAT_NOTE}

Attached data:
${options.dataContext}`;
}
