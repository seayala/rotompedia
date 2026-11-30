import { useEffect } from "react";
import type { RegulationSnapshot } from "@rotompedia/core";
import { getPokemonSpriteCandidates, preloadSpriteUrl } from "../lib/sprites";

export function usePreloadCoreSprites(
  snapshot: RegulationSnapshot | null,
  isCoresTabActive: boolean
): void {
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
    }, isCoresTabActive ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [snapshot, isCoresTabActive]);
}
