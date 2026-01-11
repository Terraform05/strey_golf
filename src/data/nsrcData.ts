export type MatchLogRow = {
  year: number;
  trip: string;
  round: number;
  format: string;
  course: string;
  match: number;
  match_id: string;
  player: string;
  team: string;
  strokes: string;
  opponent: string;
  result: string;
  points: number | null;
  w: number;
  l: number;
  h: number;
  ptsdiff: number;
};

export type TeamResultRow = {
  year: number;
  trip: string;
  location: string;
  winning_team: string;
  cali_points: number;
  tex_points: number;
};

export type PlayerResultRow = {
  player: string;
  year: number;
  trip: string;
  team: string;
  wins: number;
  losses: number;
};

export type PlayerAggregate = {
  player: string;
  matches: number;
  points: number;
  wins: number;
  losses: number;
  halves: number;
  npd: number;
  pt_pctg: number;
  singles: {
    matches: number;
    points: number;
    npd: number;
  };
  fourball: {
    matches: number;
    points: number;
    npd: number;
  };
};

export type NsrcData = {
  match_log: MatchLogRow[];
  player_results: PlayerResultRow[];
  team_results: TeamResultRow[];
  player_aggregates: PlayerAggregate[];
  h2h_matrix: Record<string, Record<string, number>>;
};
