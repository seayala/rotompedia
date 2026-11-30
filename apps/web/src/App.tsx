import { useEffect, useMemo, useState } from "react";
import { DEFAULT_REGULATION_CODE,
  getRegulationDefinition,
  REGULATIONS,
  type PokemonMetaStats,
  type RegulationCode,
  type RegulationSnapshot,
  type TournamentCategory,
  filterLegalAbilities } from "@rotompedia/core";
import { useI18n } from "./i18n.tsx";
import {
  canonicalDisplayName,
  canonicalSpeciesDedupeKey,
} from "./lib/pokemonNames";
import {
  getPokemonSpriteCandidates,
  preloadSpriteUrl,
} from "./lib/sprites";
import {
  countUniqueTournaments,
  formatLastUpdatedDate,
  inferTeamCategory,
  winRateColorClass,
} from "./lib/tournamentHelpers";
import { PokemonSprite } from "./components/PokemonSprite";
import { TeamsTab } from "./components/TeamsTab";
import { DetailList } from "./components/DetailList";
import { RotomNetworkBackground } from "./components/RotomNetworkBackground";
import { TypeIconBadge } from "./components/TypeIconBadge";

type Tab = "usage" | "cores" | "teams";
type TournamentFilter = "all" | TournamentCategory;









export default function App() {
  const { lang, setLang, t } = useI18n();
  const [regulationCode, setRegulationCode] = useState<RegulationCode>(DEFAULT_REGULATION_CODE);
  const currentReg = useMemo(() => getRegulationDefinition(regulationCode), [regulationCode]);

  const [snapshot, setSnapshot] = useState<RegulationSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [tab, setTab] = useState<Tab>("usage");
  const [tournamentFilter, setTournamentFilter] = useState<TournamentFilter>("all");
  const [selectedTournamentId, setSelectedTournamentId] = useState<string | null>(null);
  const [copiedPasteTeamKey, setCopiedPasteTeamKey] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setSelectedId(null);
    setTournamentFilter("all");
    setSelectedTournamentId(null);

    if (currentReg.status === "upcoming") {
      setSnapshot(null);
      setLoading(false);
      setError(false);
      return () => {
        active = false;
      };
    }

    fetch(`${import.meta.env.BASE_URL}data/regulations/${currentReg.snapshotFile}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<RegulationSnapshot>;
      })
      .then((data) => {
        if (!active) return;
        const dedupedMons = Array.isArray(data.pokemon)
          ? Array.from(
              data.pokemon.reduce((acc, mon) => {
                if (mon.name.trim().toLowerCase() === "floette") {
                  return acc;
                }
                const key = canonicalSpeciesDedupeKey(mon.name);
                const candidate = { ...mon, name: canonicalDisplayName(mon.name) };
                const prev = acc.get(key);
                if (!prev || (candidate.usage ?? 0) > (prev.usage ?? 0)) {
                  acc.set(key, candidate);
                }
                return acc;
              }, new Map<string, typeof data.pokemon[number]>()).values()
            )
          : data.pokemon;
        const normalizedData = { ...data, pokemon: dedupedMons };
        setSnapshot(normalizedData);
        if (normalizedData.pokemon.length > 0) {
          setSelectedId(normalizedData.pokemon[0].id);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentReg]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPokemon = useMemo(() => {
    if (!snapshot) return [];
    if (!normalizedQuery) return snapshot.pokemon;
    return snapshot.pokemon.filter((p) => {
      if (p.name.toLowerCase().includes(normalizedQuery)) return true;
      if (p.moves.some((m) => m.name.toLowerCase().includes(normalizedQuery))) return true;
      if (p.items.some((it) => it.name.toLowerCase().includes(normalizedQuery))) return true;
      if (p.abilities.some((ab) => ab.name.toLowerCase().includes(normalizedQuery))) return true;
      return false;
    });
  }, [snapshot, normalizedQuery]);

  useEffect(() => {
    if (!snapshot?.cores?.length) return;
    const mons: string[] = [];
    for (const core of snapshot.cores) {
      for (const mon of core.pokemon.slice(0, 6)) {
        mons.push(mon);
      }
    }
    const ordered = [
      ...mons.filter((m) => /mega/i.test(m)),
      ...mons.filter((m) => !/mega/i.test(m)),
    ];
    const uniqueMons = Array.from(new Set(ordered));
    const timer = window.setTimeout(() => {
      for (const mon of uniqueMons) {
        const cands = getPokemonSpriteCandidates(mon);
        if (cands[0]) preloadSpriteUrl(cands[0]);
      }
    }, tab === "cores" ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [snapshot, tab]);

  const filteredCores = useMemo(() => {
    if (!snapshot) return [];
    if (!normalizedQuery) return snapshot.cores;
    return snapshot.cores.filter((c) =>
      c.pokemon.some((mon) => mon.toLowerCase().includes(normalizedQuery))
    );
  }, [snapshot, normalizedQuery]);

  const matchingTeams = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.teams.filter((tm) => {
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
  }, [snapshot, tournamentFilter, normalizedQuery]);

  const availableTournaments = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        name: string;
        date: string;
        category: TournamentCategory;
        teamCount: number;
      }
    >();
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
    return Array.from(map.values());
  }, [matchingTeams]);

  const filteredTeams = useMemo(() => {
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
  }, [matchingTeams, selectedTournamentId]);

  const selectedMon: PokemonMetaStats | undefined = useMemo(() => {
    if (!snapshot || !selectedId) return undefined;
    return (
      filteredPokemon.find((p) => p.id === selectedId) ??
      snapshot.pokemon.find((p) => p.id === selectedId) ??
      filteredPokemon[0]
    );
  }, [snapshot, selectedId, filteredPokemon]);

  const categoryBadgeLabel = (cat: TournamentCategory) => {
    if (cat === "major") return t.badgeMajor;
    if (cat === "global-challenge") return t.badgeGlobalChallenge;
    return t.badgeCircuit;
  };

  return (
    <div className="min-h-screen text-slate-100 flex flex-col">
      <RotomNetworkBackground />
      {/* Cabecera y selector de idioma */}
      <header className="border-b border-orange-500/20 bg-slate-900/75 backdrop-blur shadow-[0_1px_24px_rgba(249,115,22,0.08)]">
        <div className="w-full max-w-[1640px] mx-auto px-2.5 sm:px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={`${import.meta.env.BASE_URL}rotomdex-logo.png`}
              alt="RotomDex"
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain drop-shadow shrink-0"
            />
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-500/15 text-orange-300 border border-orange-500/30">
                  {t.wipBadge}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">{t.appName}</h1>
              <p className="text-sm text-slate-400">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs font-semibold text-slate-200">
                <span className="text-slate-400">
                  {lang === "es" ? "Regulación" : "Regulation"}
                </span>
                <select
                  value={currentReg.code}
                  onChange={(e) => setRegulationCode(e.target.value as RegulationCode)}
                  className="bg-slate-950 text-slate-100 focus:outline-none cursor-pointer"
                  aria-label={lang === "es" ? "Selector de regulación" : "Regulation selector"}
                >
                  {REGULATIONS.map((reg) => {
                    const isUpcoming = reg.status === "upcoming";
                    const baseLabel = reg.shortLabel[lang].replace(/\s*\((Próx\.|Soon)\)/i, "").trim();
                    return (
                      <option
                        key={reg.code}
                        value={reg.code}
                        disabled={isUpcoming}
                      >
                        {isUpcoming ? `${baseLabel} — Soon` : reg.shortLabel[lang]}
                      </option>
                    );
                  })}
                </select>
              </label>

              <div
                className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-1 text-xs font-semibold"
                role="group"
                aria-label="Language selector"
              >
                <button
                  type="button"
                  onClick={() => setLang("es")}
                  className={`px-3 py-1.5 rounded-md transition ${
                    lang === "es"
                      ? "bg-orange-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-3 py-1.5 rounded-md transition ${
                    lang === "en"
                      ? "bg-orange-500 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {snapshot?.meta?.generatedAt && (
              <span className="text-xs text-slate-400">
                {lang === "es" ? "Actualizado:" : "Updated:"}{" "}
                <span className="text-slate-300">
                  {formatLastUpdatedDate(snapshot.meta.generatedAt, lang)}
                </span>
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 w-full max-w-[1640px] mx-auto px-2.5 sm:px-4 py-5 sm:py-6 space-y-6">
        {loading && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-8 text-center text-slate-300">
            {t.loading.replace("{reg}", currentReg.code)}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-900/60 bg-red-950/30 p-6 space-y-1">
            <p className="font-semibold text-red-300">{t.errorTitle}</p>
            <p className="text-sm text-red-200/80">
              {t.errorHint.replace("{file}", currentReg.snapshotFile)}
            </p>
          </div>
        )}

        {!loading && !error && snapshot && (
          <>
            <div className="flex flex-col lg:flex-row items-start gap-5">
              {/* KPIs del snapshot en lateral izquierdo */}
              <aside className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:w-44 shrink-0 self-start">
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                  <div className="text-[11px] text-slate-400">{t.tournaments}</div>
                  <div className="text-xl font-bold mt-1 text-orange-400">
                    {snapshot.meta.sources.limitlessTournaments}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                  <div className="text-[11px] text-slate-400">{t.teamsAnalyzed}</div>
                  <div className="text-xl font-bold mt-1">
                    {snapshot.meta.sources.limitlessTeams.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                  <div className="text-[11px] text-slate-400">{t.trackedPokemon}</div>
                  <div className="text-xl font-bold mt-1">{snapshot.pokemon.length}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5">
                  <div className="text-[11px] text-slate-400">{t.topCores}</div>
                  <div className="text-xl font-bold mt-1">{snapshot.cores.length}</div>
                </div>
              </aside>

              <div className="flex-1 min-w-0 w-full space-y-6">
{/* Pestañas + Buscador */}
            <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900/80 p-1">
                <button
                  type="button"
                  onClick={() => setTab("usage")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    tab === "usage"
                      ? "bg-slate-800 text-orange-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.tabUsage}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("cores")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    tab === "cores"
                      ? "bg-slate-800 text-orange-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.tabCores}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("teams")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    tab === "teams"
                      ? "bg-slate-800 text-orange-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.tabTeams}
                </button>
              </div>

              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full sm:w-80 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-orange-500"
              />
            </section>

            {/* Vista 1: Uso y estadísticas + detalle */}
            {tab === "usage" && (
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
                                onClick={() => setSelectedId(mon.id)}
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

                {/* Panel lateral de detalle */}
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
                            const sortByMultDesc = (list: string[]) =>
                              [...list].sort((a, b) => {
                                const getWeight = (s: string) => {
                                  if (s.includes("4x")) return 4;
                                  if (s.includes("2x")) return 2;
                                  if (s.includes("1/2x")) return 0.5;
                                  if (s.includes("1/4x")) return 0.25;
                                  return 1;
                                };
                                return getWeight(b) - getWeight(a);
                              });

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
                          const target = snapshot.pokemon.find(
                            (p: any) => p.name.toLowerCase() === mateName.toLowerCase()
                          );
                          if (target) {
                            setSelectedId(target.id);
                          }
                        }}
                      />
                    </>
                  ) : (
                    <p className="text-sm text-slate-400">{t.noResults}</p>
                  )}
                </div>
              </section>
            )}

            {/* Vista 2: Cores */}
            {tab === "cores" && (
              <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredCores.length === 0 ? (
                  <p className="text-sm text-slate-400">{t.noResults}</p>
                ) : (
                  filteredCores.map((core, i) => (
                    <div
                      key={`${core.pokemon.join("-")}-${i}`}
                      className="min-w-0 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-mono text-slate-400">#{i + 1}</div>
                        <div className="mt-1.5 grid grid-cols-6 sm:flex sm:flex-wrap items-center gap-1 sm:gap-1.5 w-full sm:w-auto">
                          {core.pokemon.slice(0, 6).map((mon: string, mIdx: number) => (
                            <span
                              key={`${mon}-${mIdx}`}
                              title={mon}
                              aria-label={mon}
                              className="inline-flex items-center justify-center min-w-0"
                            >
                              <PokemonSprite name={mon} eager sizeClass="w-9 h-9 sm:w-[52px] sm:h-[52px]" />
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:block sm:text-right font-mono text-xs shrink-0 sm:pl-2 border-t border-slate-800/70 pt-2 sm:border-0 sm:pt-0">
                        <div className="text-orange-300 font-semibold whitespace-nowrap">{core.uses} uses</div>
                        {core.winRate != null ? (
                          <div className={`${winRateColorClass(core.winRate)} whitespace-nowrap`}>
                            {`${core.winRate.toFixed(1)}% WR`}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))
                )}
              </section>
            )}

            {/* Vista 3: Equipos de torneo */}
            {tab === "teams" && (
              <TeamsTab
                snapshot={snapshot}
                filteredTeams={filteredTeams}
                availableTournaments={availableTournaments}
                tournamentFilter={tournamentFilter}
                setTournamentFilter={setTournamentFilter}
                selectedTournamentId={selectedTournamentId}
                setSelectedTournamentId={setSelectedTournamentId}
                copiedPasteTeamKey={copiedPasteTeamKey}
                setCopiedPasteTeamKey={setCopiedPasteTeamKey}
                lang={lang}
                t={t}
                categoryBadgeLabel={categoryBadgeLabel}
                inferTeamCategory={inferTeamCategory}
                countUniqueTournaments={countUniqueTournaments}
              />
            )}
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-slate-900 py-5 px-4 text-center text-xs text-slate-500">
        {t.disclaimer}
      </footer>
    </div>
  );
}



