import fs from "node:fs/promises";
import path from "node:path";

function parseArgs(argv) {
  const args = {
    file: "",
    patch: "",
    stdin: false,
    mode: "fill-missing",
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--file" && argv[i + 1]) {
      args.file = argv[++i];
    } else if (token === "--patch" && argv[i + 1]) {
      args.patch = argv[++i];
    } else if (token === "--stdin") {
      args.stdin = true;
    } else if (token === "--mode" && argv[i + 1]) {
      args.mode = argv[++i];
    } else if (token === "--overwrite") {
      args.mode = "overwrite";
    } else if (token === "--dry-run") {
      args.dryRun = true;
    }
  }

  if (args.mode !== "fill-missing" && args.mode !== "overwrite") {
    throw new Error(`Modo no válido: "${args.mode}". Usa "fill-missing" o "overwrite".`);
  }

  if (!args.file) {
    throw new Error("Falta --file <ruta-a-teams.json>");
  }

  if (!args.patch && !args.stdin) {
    throw new Error("Indica --patch <archivo.json> o --stdin");
  }

  return args;
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function findTargetTeam(teams, patchEntry) {
  const targetTournamentId =
    patchEntry.tournamentId != null ? String(patchEntry.tournamentId) : "";

  return teams.find((team) => {
    if (targetTournamentId && String(team.tournamentId ?? "") !== targetTournamentId) {
      return false;
    }
    if (patchEntry.teamPageId != null && String(team.teamPageId ?? "") === String(patchEntry.teamPageId)) {
      return true;
    }
    if (patchEntry.placing != null && Number(team.placing) === Number(patchEntry.placing)) {
      const patchPlayer = normalizeText(patchEntry.playerDisplayName || patchEntry.player);
      if (!patchPlayer) return true;
      const teamPlayer = normalizeText(team.playerDisplayName || team.player);
      return teamPlayer === patchPlayer;
    }
    const patchPlayer = normalizeText(patchEntry.playerDisplayName || patchEntry.player);
    if (patchPlayer) {
      const teamPlayer = normalizeText(team.playerDisplayName || team.player);
      return teamPlayer === patchPlayer;
    }
    return false;
  });
}

function mergePokemonSet(existingMon, incomingSet, mode) {
  const nextMoves =
    Array.isArray(incomingSet.moves) && incomingSet.moves.length > 0
      ? incomingSet.moves
      : undefined;

  const hasExistingMoves = Array.isArray(existingMon.moves) && existingMon.moves.length > 0;

  const item =
    incomingSet.item !== undefined &&
    (mode === "overwrite" || existingMon.item == null || existingMon.item === "")
      ? incomingSet.item
      : existingMon.item ?? null;

  const ability =
    incomingSet.ability !== undefined &&
    (mode === "overwrite" || existingMon.ability == null || existingMon.ability === "")
      ? incomingSet.ability
      : existingMon.ability ?? null;

  const nature =
    incomingSet.nature !== undefined &&
    (mode === "overwrite" || existingMon.nature == null || existingMon.nature === "")
      ? incomingSet.nature
      : existingMon.nature ?? null;

  const moves =
    nextMoves !== undefined && (mode === "overwrite" || !hasExistingMoves)
      ? nextMoves
      : existingMon.moves ?? [];

  const changed =
    (existingMon.item ?? null) !== item ||
    (existingMon.ability ?? null) !== ability ||
    (existingMon.nature ?? null) !== nature ||
    JSON.stringify(existingMon.moves ?? []) !== JSON.stringify(moves);

  return {
    changed,
    pokemon: {
      ...existingMon,
      item,
      ability,
      nature,
      moves,
    },
  };
}

export async function applyTeamSetPatches({ filePath, patches, mode = "fill-missing", dryRun = false }) {
  const resolvedFile = path.resolve(filePath);
  const raw = await fs.readFile(resolvedFile, "utf8");
  const parsed = JSON.parse(raw);
  const teams = Array.isArray(parsed) ? parsed : parsed.teams;

  if (!Array.isArray(teams)) {
    throw new Error(`El archivo ${filePath} no contiene un array de equipos válido.`);
  }

  let matchedTeams = 0;
  let updatedTeams = 0;
  let updatedPokemon = 0;

  for (const patchEntry of patches) {
    const team = findTargetTeam(teams, patchEntry);
    if (!team || !Array.isArray(team.pokemon)) continue;

    matchedTeams += 1;
    let teamChanged = false;
    const setsMap = patchEntry.sets ?? {};

    team.pokemon = team.pokemon.map((mon, idx) => {
      const idKey = normalizeText(mon.id);
      const nameKey = normalizeText(mon.name);
      const set =
        setsMap[mon.id] ??
        setsMap[idKey] ??
        setsMap[mon.name] ??
        setsMap[nameKey] ??
        (Array.isArray(patchEntry.pokemon) ? patchEntry.pokemon[idx] : undefined);

      if (!set) return mon;

      const merged = mergePokemonSet(mon, set, mode);
      if (merged.changed) {
        teamChanged = true;
        updatedPokemon += 1;
      }
      return merged.pokemon;
    });

    if (teamChanged) {
      updatedTeams += 1;
    }
  }

  if (!dryRun && updatedTeams > 0) {
    await fs.writeFile(resolvedFile, `${JSON.stringify(parsed, null, 2)}\n`, "utf8");
  }

  return {
    mode,
    dryRun,
    matchedTeams,
    updatedTeams,
    updatedPokemon,
  };
}

async function readPatchInput(args) {
  if (args.stdin) {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  }
  const content = await fs.readFile(path.resolve(args.patch), "utf8");
  return JSON.parse(content);
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);

if (isDirectExecution) {
  try {
    const args = parseArgs(process.argv.slice(2));
    const patchData = await readPatchInput(args);
    const patches = Array.isArray(patchData) ? patchData : patchData.patches ?? [];
    const summary = await applyTeamSetPatches({
      filePath: args.file,
      patches,
      mode: args.mode,
      dryRun: args.dryRun,
    });
    console.log(JSON.stringify(summary, null, 2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  }
}
