# RotomPedia (v1.3.0)

Static VGC meta and tournament team analyzer for **Pokémon Champions**, built with Vite, React, TypeScript, and Tailwind CSS, and deployed on GitHub Pages. Modularized in `v1.2.0` and updated in `v1.3.0` for the transition to **Regulation M-D**.

## Overview

RotomPedia (`v1.3.0`) helps competitive VGC players explore regulation snapshots without a backend database:

- **Usage & Stats:** Pokémon usage rankings, static sprites with fallback resolution (including special forms such as **Eternal Floette**), and detailed side panels (`DetailList` with BST, defensive matchups, common items with local `ItemSpriteIcon` sprites, moves, abilities, natures, and teammates).
- **Team Cores & Tournament Teams:** Six-Pokémon roster cores (`CoresTab` with `TeamCore` types and core sprite preloading), prioritizing Pikalytics when valid regulation data is available and falling back to full 6-Pokémon rosters from `teams.json` ordered by usage, plus tournament rosters (`TeamsTab` and `TournamentTeamCard`) sorted by descending tournament date with category filters and copyable PokéPaste support (`formatTeamPokePaste`).
- **Regulation & Language Controls:** Switch between regulations (`Reg. M-D` active since `2026-12-02`, archived `M-C`, `M-B`, and `M-A`) and toggle UI language (`EN` default / `ES`).

## Architecture & Data

- **Modular Frontend (`apps/web/src`):** `App.tsx` focuses on top-level orchestration, segmented UI components live under `src/components/`, pure domain helpers live under `src/lib/` (`pokePaste.ts`, `tournamentFilters.ts`, `tournamentHelpers.ts`, `pokemonNames.ts`, `sprites.ts`), and shared effects live under `src/hooks/`.
- **Static Client App:** Runs in the browser against pre-generated JSON snapshots under `apps/web/public/data/regulations/` and local item sprites under `apps/web/public/items/` (152 item icons resolved relative to `import.meta.env.BASE_URL`, e.g. `/rotompedia/items/`).
- **Automated Sync:** Scheduled weekly GitHub Actions workflow (`.github/workflows/weekly-update.yml` -> `packages/ingest/src/weekly-update.ts`, every Monday at `09:00 UTC` plus manual `workflow_dispatch`) updates active regulation snapshots and deploys via `.github/workflows/deploy-pages.yml`.
- **Data Sources:** Tournament and meta data sourced from Limitless and Pikalytics, item icons served locally from `apps/web/public/items/`, and Pokémon sprites loaded from external sprite sources.

## Disclaimer

RotomPedia is an unofficial fan-made project created for educational and portfolio purposes. It is not affiliated with, endorsed, sponsored, or approved by Nintendo, Game Freak, or The Pokémon Company. All Pokémon names, sprites, and related trademarks belong to their respective owners.
