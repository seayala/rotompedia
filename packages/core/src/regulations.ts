import type { RegulationCode } from "./types.js";

export interface RegulationDefinition {
  code: RegulationCode;
  name: string;
  shortLabel: {
    es: string;
    en: string;
  };
  limitlessFormat: string;
  pikalyticsFormat: string;
  snapshotDir: string;
  startDate?: string;
  endDate?: string;
  status: "active" | "archived" | "upcoming";
}

export const REGULATIONS: RegulationDefinition[] = [
  {
    code: "M-D",
    name: "Pokémon Champions VGC 2026 — Regulation M-D",
    shortLabel: {
      es: "Reg. M-D",
      en: "Reg. M-D",
    },
    limitlessFormat: "M-D",
    pikalyticsFormat: "gen9championsvgc2026regmd",
    snapshotDir: "M-D",
    startDate: "2026-12-02",
    status: "active",
  },
  {
    code: "M-C",
    name: "Pokémon Champions VGC 2026 — Regulation M-C",
    shortLabel: {
      es: "Reg. M-C",
      en: "Reg. M-C",
    },
    limitlessFormat: "M-C",
    pikalyticsFormat: "gen9championsvgc2026regmc",
    snapshotDir: "M-C",
    startDate: "2026-09-09",
    endDate: "2026-12-02",
    status: "archived",
  },
  {
    code: "M-B",
    name: "Pokémon Champions VGC 2026 — Regulation M-B",
    shortLabel: {
      es: "Reg. M-B",
      en: "Reg. M-B",
    },
    limitlessFormat: "M-B",
    pikalyticsFormat: "gen9championsvgc2026regmb",
    snapshotDir: "M-B",
    startDate: "2026-06-17",
    endDate: "2026-09-09",
    status: "archived",
  },
  {
    code: "M-A",
    name: "Pokémon Champions VGC 2026 — Regulation M-A",
    shortLabel: {
      es: "Reg. M-A",
      en: "Reg. M-A",
    },
    limitlessFormat: "M-A",
    pikalyticsFormat: "gen9championsvgc2026regma",
    snapshotDir: "M-A",
    startDate: "2026-04-08",
    endDate: "2026-06-17",
    status: "archived",
  },
];

export const DEFAULT_REGULATION_CODE: RegulationCode =
  REGULATIONS.find((r) => r.status === "active")?.code ?? "M-C";

export function getRegulationDefinition(code?: string | null): RegulationDefinition {
  if (!code) return REGULATIONS[0];
  const normalized = code.trim().toUpperCase();
  return (
    REGULATIONS.find((r) => r.code.toUpperCase() === normalized) ?? REGULATIONS[0]
  );
}
