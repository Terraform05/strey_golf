"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { VIEWS, type ViewId } from "@/data/views";
import PlaceholderView from "@/components/views/PlaceholderView";
import TeamResultsView from "@/components/views/TeamResultsView";

const VIEW_COMPONENTS: Record<ViewId, React.ReactNode> = {
  "team-results": <TeamResultsView />,
  "player-results": <PlaceholderView title="Player Results" />,
  "tournament-view": <PlaceholderView title="Scoreboard" />,
  "player-match-history": <PlaceholderView title="Player Match History" />,
  nemesis: <PlaceholderView title="Head-to-Head Dominance" />,
  "player-bios": <PlaceholderView title="Player Bios" />,
  "logos-maps": <PlaceholderView title="Logos and Course Maps" />,
  "current-scoreboard": <PlaceholderView title="Current Year Scoreboard" />,
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>("team-results");
  const activeTitle = useMemo(() => {
    return VIEWS.find((view) => view.id === activeView)?.title ?? "NSRC";
  }, [activeView]);

  return (
    <AppShell
      activeView={activeView}
      activeTitle={activeTitle}
      onViewChange={setActiveView}
    >
      {VIEW_COMPONENTS[activeView]}
    </AppShell>
  );
}
