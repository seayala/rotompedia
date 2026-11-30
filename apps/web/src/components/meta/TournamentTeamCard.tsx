import type { TournamentCategory, TournamentTeam } from "@rotompedia/core";
import { formatTeamPokePaste } from "../../lib/pokePaste";
import { ItemSpriteIcon } from "../ui/ItemSpriteIcon";
import { PokemonSprite } from "../ui/PokemonSprite";

export interface TournamentTeamCardProps {
  team: TournamentTeam;
  teamKey: string;
  category: TournamentCategory;
  categoryBadgeLabel: (cat: TournamentCategory) => string;
  isPasteCardActive: boolean;
  isCopied: boolean;
  lang: "es" | "en";
  onTogglePaste: (teamKey: string, pasteText: string) => Promise<void>;
  onCopyPaste: (teamKey: string, pasteText: string) => Promise<void>;
}

function placingBadgeClass(placing: number): string {
  if (placing === 1) {
    return "bg-amber-400/20 text-amber-200 border-amber-400/60 shadow-[0_0_14px_rgba(251,191,36,0.22)]";
  }
  if (placing === 2) {
    return "bg-slate-300/15 text-slate-100 border-slate-300/45";
  }
  if (placing === 3) {
    return "bg-orange-700/25 text-orange-200 border-orange-500/50";
  }
  return "bg-indigo-500/15 text-indigo-200 border-indigo-400/35";
}

export function TournamentTeamCard({
  team,
  teamKey,
  category,
  categoryBadgeLabel,
  isPasteCardActive,
  isCopied,
  lang,
  onTogglePaste,
  onCopyPaste,
}: TournamentTeamCardProps) {
  const isTop8 = team.placing !== null && team.placing >= 1 && team.placing <= 8;
  const pasteText = isTop8 ? formatTeamPokePaste(team) : "";

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          {team.placing !== null && (
            <span
              className={`shrink-0 font-mono font-bold text-xs sm:text-sm px-2.5 py-0.5 rounded-md border ${placingBadgeClass(
                team.placing
              )}`}
            >
              {`Top ${team.placing}`}
            </span>
          )}
          <span className="font-semibold text-sm text-slate-100">
            {team.playerDisplayName}
          </span>
          {category !== "major" && (
            <span className="font-mono text-slate-400">
              ({team.record.wins}W-{team.record.losses}L-{team.record.ties}T)
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
            {categoryBadgeLabel(category)}
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-slate-400">{team.tournamentName}</span>
          {isTop8 && (
            <button
              type="button"
              onClick={() => void onTogglePaste(teamKey, pasteText)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-medium transition ${
                isPasteCardActive || isCopied
                  ? "border-orange-400/70 bg-orange-500/20 text-orange-200"
                  : "border-orange-500/35 bg-orange-500/10 text-orange-300 hover:border-orange-400/60 hover:bg-orange-500/15"
              }`}
            >
              {isCopied
                ? lang === "es"
                  ? "PokePaste · Copiado"
                  : "PokePaste · Copied"
                : "PokePaste"}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-6 items-center gap-1.5 sm:gap-2 w-full py-1">
        {team.pokemon.map((mon, mIdx) => (
          <div
            key={`${mon.name}-${mIdx}`}
            className="relative w-full h-16 sm:h-[72px] flex items-center justify-center select-none"
          >
            <div className="relative inline-flex items-center justify-center w-16 h-16">
              <PokemonSprite name={mon.name} sizeClass="w-14 h-14 sm:w-[68px] sm:h-[68px]" />
              {mon.item ? (
                <ItemSpriteIcon
                  name={String(mon.item)}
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
                ? lang === "es"
                  ? "Copiado al portapapeles"
                  : "Copied to clipboard"
                : ""}
            </span>
          </div>
          <pre
            onClick={() => void onCopyPaste(teamKey, pasteText)}
            className="max-h-64 overflow-auto cursor-pointer rounded-lg border border-orange-500/30 bg-slate-950/90 p-3 text-[11px] font-mono text-slate-200 whitespace-pre-wrap hover:border-orange-400/50 transition"
          >
            {pasteText}
          </pre>
        </div>
      )}
    </div>
  );
}
