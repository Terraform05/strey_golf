"use client";

import { useMemo, useState, type ReactNode } from "react";
import AppShell from "@/components/layout/AppShell";
import { VIEWS, type ViewId } from "@/data/views";
import { NsrcDataProvider } from "@/hooks/useNsrcData";
import TeamResultsView from "@/components/views/TeamResultsView";
import PlayerResultsView from "@/components/views/PlayerResultsView";
import PlayerMatchHistoryView from "@/components/views/PlayerMatchHistoryView";
import ScoreboardView from "@/components/views/ScoreboardView";
import HeadToHeadView from "@/components/views/HeadToHeadView";
import LogosMapsView from "@/components/views/LogosMapsView";
import PlayerBiosView from "@/components/views/PlayerBiosView";
import CurrentScoreboardView from "@/components/views/CurrentScoreboardView";
import AiView from "@/components/views/AiView";

const VIEW_COMPONENTS: Record<ViewId, ReactNode> = {
  "team-results": <TeamResultsView />,
  "player-results": <PlayerResultsView />,
  "tournament-view": <ScoreboardView />,
  "player-match-history": <PlayerMatchHistoryView />,
  nemesis: <HeadToHeadView />,
  "player-bios": <PlayerBiosView />,
  "logos-maps": <LogosMapsView />,
  "current-scoreboard": <CurrentScoreboardView />,
  "ai-view": <AiView />,
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>("team-results");
  const activeTitle = useMemo(() => {
    return VIEWS.find((view) => view.id === activeView)?.title ?? "NSRC";
  }, [activeView]);

  return (
    <NsrcDataProvider>
      <AppShell
        activeView={activeView}
        activeTitle={activeTitle}
        onViewChange={setActiveView}
      >
        {VIEW_COMPONENTS[activeView]}
      </AppShell>
    </NsrcDataProvider>
  );
}
