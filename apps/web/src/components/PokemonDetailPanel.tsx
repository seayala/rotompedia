import { filterLegalAbilities, type PokemonMetaStats } from "@rotompedia/core";
import { useI18n } from "../i18n.tsx";
import { winRateColorClass } from "../lib/tournamentHelpers";
import { DetailList } from "./DetailList";
import { PokemonSprite } from "./PokemonSprite";
import { TypeIconBadge } from "./TypeIconBadge";

interface PokemonDetailPanelProps {
  selectedMon: PokemonMetaStats | undefined;
  allPokemon: PokemonMetaStats[];
  onSelectPokemonId: (id: string) => void;
}

function sortByMultDesc(list: string[]): string[] {
  return [...list].sort((a, b) => {
    const getWeight = (s: string) => {
      if (s.includes("4x")) return 4;
      if (s.includes("2x")) return 2;
      if (s.includes("1/2x")) return 0.5;
      if (s.includes("1/4x")) return 0.25;
      return 1;
    };
    return getWeight(b) - getWeight(a);
  });
}

export function PokemonDetailPanel({
  selectedMon,
  allPokemon,
  onSelectPokemonId,
}: PokemonDetailPanelProps) {
  const { lang, t } = useI18n();

  return (
    <div className="order-first lg:order-none lg:col-span-5 lg:sticky lg:top-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
      {selectedMon ? (
        <>
          <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <PokemonSprite name={selectedMon.name} sizeClass="w-12 h-12" />
              <div>
                <h2 className="text-xl font-bold">{selectedMon.name}</h2>
                <p className="text-xs text-slate-400 font-mono">
                  {t.colUsage}: {selectedMon.usage.toFixed(2)}%
                  {selectedMon.winRate !== null ? (
                    <span className={winRateColorClass(selectedMon.winRate)}>
                      {` · WR: ${selectedMon.winRate.toFixed(2)}%`}
                    </span>
                  ) : null}
                </p>
              </div>
            </div>
            {selectedMon.baseStats && (
              <span className="text-xs font-mono px-2 py-1 rounded bg-slate-800 text-slate-300">
                BST {selectedMon.baseStats.bst}
              </span>
            )}
          </div>

          {selectedMon.matchups && (
            <div className="space-y-1.5 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {lang === "es" ? "Matchups defensivos" : "Defensive matchups"}
              </h3>
              {(() => {
                const weakSorted = sortByMultDesc(selectedMon.matchups.weakTo ?? []);
                const resistSorted = sortByMultDesc(selectedMon.matchups.resists ?? []);
                const immuneSorted = [...(selectedMon.matchups.immuneTo ?? [])];

                return (
                  <div className="space-y-2.5 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-red-300/90 font-medium shrink-0 pt-1">
                        {lang === "es" ? "Débil ante" : "Weak to"}
                        {weakSorted.length > 0 && (
                          <span className="ml-1.5 text-[10px] font-mono text-red-300/60">
                            ({weakSorted.length})
                          </span>
                        )}
                      </span>
                      <div className="flex flex-wrap justify-start gap-1.5 max-w-[72%]">
                        {weakSorted.length > 0 ? (
                          weakSorted.map((tp: string) => (
                            <TypeIconBadge key={`w-${tp}`} label={tp} />
                          ))
                        ) : (
                          <span className="text-slate-400 pt-1">—</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3 border-t border-slate-800/70 pt-2.5">
                      <span className="text-emerald-300/90 font-medium shrink-0 pt-1">
                        {lang === "es" ? "Resiste" : "Resists"}
                        {resistSorted.length > 0 && (
                          <span className="ml-1.5 text-[10px] font-mono text-emerald-300/60">
                            ({resistSorted.length})
                          </span>
                        )}
                      </span>
                      <div className="flex flex-wrap justify-start gap-1.5 max-w-[72%]">
                        {resistSorted.length > 0 ? (
                          resistSorted.map((tp: string) => (
                            <TypeIconBadge key={`r-${tp}`} label={tp} />
                          ))
                        ) : (
                          <span className="text-slate-400 pt-1">—</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3 border-t border-slate-800/70 pt-2.5">
                      <span className="text-sky-300/90 font-medium shrink-0 pt-1">
                        {lang === "es" ? "Inmune a" : "Immune to"}
                        {immuneSorted.length > 0 && (
                          <span className="ml-1.5 text-[10px] font-mono text-sky-300/60">
                            ({immuneSorted.length})
                          </span>
                        )}
                      </span>
                      <div className="flex flex-wrap justify-start gap-1.5 max-w-[72%]">
                        {immuneSorted.length > 0 ? (
                          immuneSorted.map((tp: string) => (
                            <TypeIconBadge key={`i-${tp}`} label={tp} />
                          ))
                        ) : (
                          <span className="text-slate-400 pt-1">—</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          <DetailList
            title={lang === "es" ? "Objetos comunes" : "Common items"}
            kind="item"
            items={selectedMon.items.slice(0, 5)}
          />
          <DetailList
            title={lang === "es" ? "Movimientos comunes" : "Common moves"}
            items={selectedMon.moves.slice(0, 6)}
          />
          <DetailList
            title={lang === "es" ? "Habilidades comunes" : "Common abilities"}
            items={filterLegalAbilities(selectedMon.name, selectedMon.abilities).slice(0, 3)}
          />
          <DetailList
            title={
              lang === "es"
                ? "Naturalezas (torneos Limitless)"
                : "Natures (Limitless tournaments)"
            }
            items={selectedMon.natures.slice(0, 4)}
          />
          <DetailList
            title={lang === "es" ? "Compañeros frecuentes" : "Common teammates"}
            kind="pokemon"
            items={selectedMon.teammates.slice(0, 5)}
            onSelectPokemon={(mateName) => {
              const target = allPokemon.find(
                (p) => p.name.toLowerCase() === mateName.toLowerCase()
              );
              if (target) {
                onSelectPokemonId(target.id);
              }
            }}
          />
        </>
      ) : (
        <p className="text-sm text-slate-400">{t.noResults}</p>
      )}
    </div>
  );
}
