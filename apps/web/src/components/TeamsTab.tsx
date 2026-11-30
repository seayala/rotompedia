// Pestaña de equipos de torneos y formateo PokePaste

import { useState } from "react";
import type { RegulationSnapshot, TournamentCategory, TournamentTeam } from "@rotompedia/core";
import { ItemSpriteIcon } from "./ItemSpriteIcon";
import { PokemonSprite } from "./PokemonSprite";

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
  availableTournaments: Array<{ id: string; name: string; category: TournamentCategory; date?: string | null; teamCount: number }>;
  categoryBadgeLabel: (cat: TournamentCategory) => string;
  inferTeamCategory: (tm: TournamentTeam) => TournamentCategory;
  countUniqueTournaments: (teams: readonly { tournamentId?: string | null; tournamentName?: string | null }[]) => number;
}

function formatTeamPokePaste(tm: any): string {
  const lines: string[] = [];
  lines.push(`=== ${tm.tournamentName} — ${tm.playerDisplayName} (#${tm.placing ?? "?"}) ===`);
  lines.push("");
  for (const m of tm.pokemon ?? []) {
    const header = m.item ? `${m.name} @ ${m.item}` : `${m.name}`;
    lines.push(header);
    if (m.ability) lines.push(`Ability: ${m.ability}`);
    if (m.teraType) lines.push(`Tera Type: ${m.teraType}`);
    if (Array.isArray(m.moves) && m.moves.length > 0) {
      for (const mv of m.moves) {
        if (mv) lines.push(`- ${mv}`);
      }
    }
    lines.push("");
  }
  return lines.join("\n").trim();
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
              const isTop8 = tm.placing !== null && tm.placing >= 1 && tm.placing <= 8;
              const isPasteCardActive = highlightedPasteTeamKey === teamKey;
              const isCopied = copiedPasteTeamKey === teamKey;
              const pasteText = isTop8 ? formatTeamPokePaste(tm) : "";

              const handleCopyPaste = async () => {
                if (!pasteText) return;
                try {
                  if (navigator?.clipboard?.writeText) {
                    await navigator.clipboard.writeText(pasteText);
                  }
                  setCopiedPasteTeamKey(teamKey);
                  setTimeout(() => {
                    setCopiedPasteTeamKey((prev) => (prev === teamKey ? null : prev));
                  }, 1800);
                } catch {
                  setCopiedPasteTeamKey(null);
                }
              };

              return (
                <div
                  key={teamKey}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      {tm.placing !== null && (
                        <span
                          className={`shrink-0 font-mono font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-md border ${
                            tm.placing === 1
                              ? "bg-amber-400/20 text-amber-200 border-amber-400/60 shadow-[0_0_14px_rgba(251,191,36,0.22)]"
                              : tm.placing === 2
                              ? "bg-slate-300/15 text-slate-100 border-slate-300/45"
                              : tm.placing === 3
                              ? "bg-orange-700/25 text-orange-200 border-orange-500/50"
                              : "bg-indigo-500/15 text-indigo-200 border-indigo-400/35"
                          }`}
                        >
                          {`Top ${tm.placing}`}
                        </span>
                      )}
                      <span className="font-semibold text-sm text-slate-100">
                        {tm.playerDisplayName}
                      </span>
                      {cat !== "major" && (
                        <span className="font-mono text-slate-400">
                          ({tm.record.wins}W-{tm.record.losses}L-{tm.record.ties}T)
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                        {categoryBadgeLabel(cat)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-slate-400">{tm.tournamentName}</span>
                      {isTop8 && (
                        <button
                          type="button"
                          onClick={async () => {
                            const willOpen = highlightedPasteTeamKey !== teamKey;
                            setHighlightedPasteTeamKey(willOpen ? teamKey : null);
                            if (willOpen && pasteText) {
                              try {
                                if (navigator?.clipboard?.writeText) {
                                  await navigator.clipboard.writeText(pasteText);
                                }
                                setCopiedPasteTeamKey(teamKey);
                                setTimeout(() => {
                                  setCopiedPasteTeamKey((prev) =>
                                    prev === teamKey ? null : prev
                                  );
                                }, 2000);
                              } catch {
                                setCopiedPasteTeamKey(null);
                              }
                            }
                          }}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-medium transition ${
                            isPasteCardActive || isCopied
                              ? "border-orange-400/70 bg-orange-500/20 text-orange-200"
                              : "border-orange-500/35 bg-orange-500/10 text-orange-300 hover:border-orange-400/60 hover:bg-orange-500/15"
                          }`}
                        >
                          {isCopied
                            ? (lang === "es" ? "PokePaste · Copiado" : "PokePaste · Copied")
                            : "PokePaste"}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-6 items-center gap-1.5 sm:gap-2 w-full py-1">
                    {tm.pokemon.map((m: any, mIdx: number) => (
                      <div
                        key={`${m.id}-${mIdx}`}
                        className="relative w-full h-16 sm:h-[72px] flex items-center justify-center select-none"
                      >
                        <div className="relative inline-flex items-center justify-center w-16 h-16">
                          <PokemonSprite name={m.name} sizeClass="w-14 h-14 sm:w-[68px] sm:h-[68px]" />
                          {m.item ? (
                            <ItemSpriteIcon
                              name={String(m.item)}
                              className="absolute bottom-0 right-0 w-6 h-6 object-contain drop-shadow pointer-events-none"
                            />
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>

                  {isTop8 && isPasteCardActive && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>PokePaste (Top 8)</span>
                        <span className="font-mono text-emerald-300/90">
                          {isCopied
                            ? (lang === "es" ? "Copiado al portapapeles" : "Copied to clipboard")
                            : ""}
                        </span>
                      </div>
                      <pre
                        onClick={handleCopyPaste}
                        className="max-h-64 overflow-auto cursor-pointer rounded-lg border border-orange-500/30 bg-slate-950/90 p-3 text-[11px] font-mono text-slate-200 whitespace-pre-wrap hover:border-orange-400/50 transition"
                      >
                        {pasteText}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    )}
  </section>
  
  );
}
