import type { TournamentCategory, TournamentTeam } from "@rotompedia/core";

export function inferTeamCategory(tm: TournamentTeam): TournamentCategory {
  if (tm.tournamentCategory) return tm.tournamentCategory;
  const n = tm.tournamentName.toLowerCase();
  if (
    /\b(regional|regionals)\b/.test(n) ||
    /\b(international|internationals)\b/.test(n) ||
    /\b(world championships|worlds)\b/.test(n)
  ) {
    return "major";
  }
  if (/\bglobal challenge\b/.test(n)) {
    return "global-challenge";
  }
  return "circuit";
}

export function formatLastUpdatedDate(isoDate: string | undefined | null, lang: "es" | "en"): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function countUniqueTournaments(teams: readonly { tournamentId?: string | null; tournamentName?: string | null }[]): number {
  const ids = new Set<string>();
  for (const tm of teams) {
    const key = (tm.tournamentId ?? tm.tournamentName ?? "").trim();
    if (key) ids.add(key);
  }
  return ids.size;
}

export function winRateColorClass(wr: number | null | undefined): string {
  if (wr === null || wr === undefined || Number.isNaN(wr)) return "text-slate-400";
  return wr >= 50 ? "text-emerald-300/85" : "text-rose-300/80";
}
