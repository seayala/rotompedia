import { useEffect, useMemo, useState } from "react";
import { DEFAULT_REGULATION_CODE,
  getRegulationDefinition,
  REGULATIONS,
  type PokemonMetaStats,
  type RegulationCode,
  type RegulationSnapshot,
  type TournamentCategory } from "@rotompedia/core";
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
} from "./lib/tournamentHelpers";
import { TeamsTab } from "./components/TeamsTab";
import { UsageTab } from "./components/UsageTab";
import { CoresTab } from "./components/CoresTab";
import { RotomNetworkBackground } from "./components/RotomNetworkBackground";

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
              <UsageTab
                filteredPokemon={filteredPokemon}
                allPokemon={snapshot?.pokemon ?? []}
                selectedMon={selectedMon}
                onSelectPokemonId={setSelectedId}
              />
            )}

            {/* Vista 2: Cores */}
            {tab === "cores" && <CoresTab filteredCores={filteredCores} />}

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



