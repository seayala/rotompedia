// Pestaña de equipos de torneos

import { useState } from "react";
import type { RegulationSnapshot, TournamentCategory, TournamentTeam } from "@rotompedia/core";
import { TournamentTeamCard } from "../meta/TournamentTeamCard";

export type TournamentFilter = "all" | TournamentCategory;

export interface TeamsTabProps {
  snapshot: RegulationSnapshot;
  filteredTeams: TournamentTeam[];
  tournamentFilter: TournamentFilter;
  setTournamentFilter: (filter: TournamentFilter) => void;
  selectedTournamentId: string | null;
  setSelectedTournamentId: (id: string | null) => void;
  copiedPasteTeamKey: string | null;
  setCopiedPasteTeamKey: (key: string | null | ((prev: string | null) => string | null)) => void;
  lang: "es" | "en";
  t: Record<string, string>;
  availableTournaments: Array<{
    id: string;
    name: string;
    category: TournamentCategory;
    date?: string | null;
    teamCount: number;
  }>;
  categoryBadgeLabel: (cat: TournamentCategory) => string;
  inferTeamCategory: (tm: TournamentTeam) => TournamentCategory;
  countUniqueTournaments: (
    teams: readonly { tournamentId?: string | null; tournamentName?: string | null }[]
  ) => number;
}

export function TeamsTab({
  snapshot,
  filteredTeams,
  availableTournaments,
  tournamentFilter,
  setTournamentFilter,
  selectedTournamentId,
  setSelectedTournamentId,
  copiedPasteTeamKey,
  setCopiedPasteTeamKey,
  lang,
  t,
  categoryBadgeLabel,
  inferTeamCategory,
  countUniqueTournaments,
}: TeamsTabProps) {
  const [highlightedPasteTeamKey, setHighlightedPasteTeamKey] = useState<string | null>(null);

  const copyPasteToClipboard = async (teamKey: string, pasteText: string) => {
    if (!pasteText) return;
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(pasteText);
      }
      setCopiedPasteTeamKey(teamKey);
      window.setTimeout(() => {
        setCopiedPasteTeamKey((prev) => (prev === teamKey ? null : prev));
      }, 2000);
    } catch {
      setCopiedPasteTeamKey(null);
    }
  };

  const handleTogglePaste = async (teamKey: string, pasteText: string) => {
    const willOpen = highlightedPasteTeamKey !== teamKey;
    setHighlightedPasteTeamKey(willOpen ? teamKey : null);
    if (willOpen) {
      await copyPasteToClipboard(teamKey, pasteText);
    }
  };

  return (
    <section className="space-y-4">
      <p className="text-xs text-slate-400">
        {lang === "es"
          ? "Disponibles los pokepaste de los equipos del Top 8 de cada torneo."
          : "PokePaste available for Top 8 teams in each tournament."}
      </p>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", t.filterAllTournaments, countUniqueTournaments(snapshot.teams)],
            [
              "major",
              t.filterMajorTournaments,
              countUniqueTournaments(
                snapshot.teams.filter((tm) => inferTeamCategory(tm) === "major")
              ),
            ],
            [
              "global-challenge",
              t.filterGlobalChallenge,
              countUniqueTournaments(
                snapshot.teams.filter((tm) => inferTeamCategory(tm) === "global-challenge")
              ),
            ],
            [
              "circuit",
              t.filterCircuit,
              countUniqueTournaments(
                snapshot.teams.filter((tm) => inferTeamCategory(tm) === "circuit")
              ),
            ],
          ] as const
        ).map(([key, label, count]) => (
          <button
            key={key}
            type="button"
            onClick={() => {
              setTournamentFilter(key);
              setSelectedTournamentId(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
              tournamentFilter === key
                ? "bg-orange-500/15 text-orange-300 border-orange-500/40"
                : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200"
            }`}
          >
            {label} ({count})
          </button>
        ))}
      </div>

      {!selectedTournamentId ? (
        availableTournaments.length === 0 ? (
          <p className="text-sm text-slate-400">{t.noResults}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {availableTournaments.map((trn) => (
              <button
                key={trn.id}
                type="button"
                onClick={() => setSelectedTournamentId(trn.id)}
                className="text-left rounded-xl border border-slate-800 bg-slate-900/60 hover:border-orange-500/50 hover:bg-slate-900 p-4 transition flex items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="font-semibold text-sm text-slate-100 truncate">
                    {trn.name}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                      {categoryBadgeLabel(trn.category)}
                    </span>
                    {trn.date && <span className="font-mono">{trn.date}</span>}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-semibold text-orange-300">
                    {trn.teamCount}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {lang === "es" ? "equipos" : "teams"}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedTournamentId(null)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 bg-slate-900 text-slate-200 hover:border-orange-500/40 transition"
            >
              {lang === "es" ? "← Volver a torneos" : "← Back to tournaments"}
            </button>
          </div>

          {filteredTeams.length === 0 ? (
            <p className="text-sm text-slate-400">{t.noResults}</p>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              {filteredTeams.map((tm, idx) => {
                const cat = inferTeamCategory(tm);
                const teamKey = `${tm.tournamentId}-${tm.player}-${idx}`;
                return (
                  <TournamentTeamCard
                    key={teamKey}
                    team={tm}
                    teamKey={teamKey}
                    category={cat}
                    categoryBadgeLabel={categoryBadgeLabel}
                    isPasteCardActive={highlightedPasteTeamKey === teamKey}
                    isCopied={copiedPasteTeamKey === teamKey}
                    lang={lang}
                    onTogglePaste={handleTogglePaste}
                    onCopyPaste={copyPasteToClipboard}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
