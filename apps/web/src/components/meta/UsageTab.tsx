import { type PokemonMetaStats } from "@rotompedia/core";
import { useI18n } from "../../i18n.tsx";
import { winRateColorClass } from "../../lib/tournamentHelpers";
import { PokemonDetailPanel } from "../meta/PokemonDetailPanel";
import { PokemonSprite } from "../ui/PokemonSprite";

interface UsageTabProps {
  filteredPokemon: PokemonMetaStats[];
  allPokemon: PokemonMetaStats[];
  selectedMon: PokemonMetaStats | undefined;
  onSelectPokemonId: (id: string) => void;
}

export function UsageTab({
  filteredPokemon,
  allPokemon,
  selectedMon,
  onSelectPokemonId,
}: UsageTabProps) {
  const { t } = useI18n();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden">
        {filteredPokemon.length === 0 ? (
          <p className="p-6 text-sm text-slate-400">{t.noResults}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-slate-400">
                <tr>
                  <th className="py-3 px-3">{t.colRank}</th>
                  <th className="py-3 px-3">{t.colPokemon}</th>
                  <th className="py-3 px-3 text-right w-24 sm:w-28">{t.colUsage}</th>
                  <th className="py-3 px-3 text-right w-24 sm:w-28">{t.colWinRate}</th>
                  <th className="py-3 px-3 text-right w-28 sm:w-32">{t.colTourneyApps}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredPokemon.map((mon, idx) => {
                  const isSelected = selectedMon?.id === mon.id;
                  return (
                    <tr
                      key={mon.id}
                      onClick={() => onSelectPokemonId(mon.id)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "bg-orange-500/10 text-orange-200"
                          : "hover:bg-slate-800/50"
                      }`}
                    >
                      <td className="py-2.5 px-3 font-mono text-xs text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3 font-medium">
                        <div className="flex items-center gap-2.5">
                          <PokemonSprite name={mon.name} sizeClass="w-10 h-10 sm:w-11 sm:h-11" />
                          <span>{mon.name}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {mon.usage.toFixed(1)}%
                      </td>
                      <td className={`py-2.5 px-3 text-right font-mono ${winRateColorClass(mon.winRate)}`}>
                        {mon.winRate !== null ? `${mon.winRate.toFixed(1)}%` : "—"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-400">
                        {mon.tournamentAppearances}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PokemonDetailPanel
        selectedMon={selectedMon}
        allPokemon={allPokemon}
        onSelectPokemonId={onSelectPokemonId}
      />
    </section>
  );
}
