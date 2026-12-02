import type { TournamentTeam } from "@rotompedia/core";

export function formatTeamPokePaste(tm: TournamentTeam): string {
  const lines: string[] = [];
  lines.push(`=== ${tm.tournamentName} — ${tm.playerDisplayName} (#${tm.placing ?? "?"}) ===`);
  lines.push("");
  for (const m of tm.pokemon ?? []) {
    const header = m.item ? `${m.name} @ ${m.item}` : `${m.name}`;
    lines.push(header);
    if (m.ability) lines.push(`Ability: ${m.ability}`);
    if (m.nature) lines.push(`Nature: ${m.nature}`);
    const teraType = (m as { teraType?: string }).teraType;
    if (teraType) lines.push(`Tera Type: ${teraType}`);
    if (Array.isArray(m.moves) && m.moves.length > 0) {
      for (const mv of m.moves) {
        if (mv) lines.push(`- ${mv}`);
      }
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}
