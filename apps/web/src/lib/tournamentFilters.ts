import type { TournamentCategory, TournamentTeam } from "@rotompedia/core";
import { inferTeamCategory } from "./tournamentHelpers";

export type TournamentFilter = "all" | TournamentCategory;

export interface AvailableTournament {
  id: string;
  name: string;
  date: string;
  category: TournamentCategory;
  teamCount: number;
}

export function filterMatchingTeams(
  teams: readonly TournamentTeam[],
  tournamentFilter: TournamentFilter,
  normalizedQuery: string
): TournamentTeam[] {
  return teams.filter((tm) => {
    if (tournamentFilter !== "all" && inferTeamCategory(tm) !== tournamentFilter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      tm.playerDisplayName.toLowerCase().includes(normalizedQuery) ||
      tm.tournamentName.toLowerCase().includes(normalizedQuery) ||
      tm.pokemon.some(
        (m) =>
          m.name.toLowerCase().includes(normalizedQuery) ||
          (m.item ?? "").toLowerCase().includes(normalizedQuery)
      )
    );
  });
}

export function buildAvailableTournaments(
  matchingTeams: readonly TournamentTeam[]
): AvailableTournament[] {
  const map = new Map<string, AvailableTournament>();
  for (const tm of matchingTeams) {
    const id = String(tm.tournamentId || tm.tournamentName);
    const prev = map.get(id);
    if (prev) {
      prev.teamCount += 1;
    } else {
      map.set(id, {
        id,
        name: tm.tournamentName,
        date: tm.date,
        category: inferTeamCategory(tm),
        teamCount: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => {
    const da = a.date ?? "";
    const db = b.date ?? "";
    if (da !== db) return db.localeCompare(da);
    return a.name.localeCompare(b.name);
  });
}

export function filterTournamentTeams(
  matchingTeams: readonly TournamentTeam[],
  selectedTournamentId: string | null | undefined
): TournamentTeam[] {
  if (!selectedTournamentId) return [];
  return matchingTeams
    .filter((tm) => String(tm.tournamentId || tm.tournamentName) === selectedTournamentId)
    .sort((a, b) => {
      const rankA =
        typeof a.placing === "number" && a.placing > 0
          ? a.placing
          : Number.POSITIVE_INFINITY;
      const rankB =
        typeof b.placing === "number" && b.placing > 0
          ? b.placing
          : Number.POSITIVE_INFINITY;
      if (rankA !== rankB) return rankA - rankB;

      const winsDiff = (b.record?.wins ?? 0) - (a.record?.wins ?? 0);
      if (winsDiff !== 0) return winsDiff;

      return (a.record?.losses ?? 0) - (b.record?.losses ?? 0);
    })
    .slice(0, 60);
}
