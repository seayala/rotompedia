// Utilidades de normalización y nombres canónicos de Pokémon

export function canonicalSpeciesDedupeKey(name: string): string {
  const trimmed = name.trim().toLowerCase();
  const femaleMatch = trimmed.match(/^(?:female\s+(.+)|(.+?)\s*♀)$/);
  if (femaleMatch) {
    const base = (femaleMatch[1] || femaleMatch[2] || "").trim().replace(/[^a-z0-9]+/g, "-");
    return `${base}-f`;
  }
  return trimmed.replace(/[^a-z0-9]+/g, "-");
}

export function canonicalDisplayName(name: string): string {
  let base = name.trim();
  if (!base) return "";

  let genderSymbol: "♀" | "♂" | "" = "";

  if (/♀|\bfemale\b/i.test(base) || /-f$/i.test(base)) {
    genderSymbol = "♀";
  } else if (/♂|\bmale\b/i.test(base) || /-m$/i.test(base)) {
    genderSymbol = "♂";
  }

  base = base
    .replace(/^female\s+/i, "")
    .replace(/^male\s+/i, "")
    .replace(/\s*[♀♂]\s*/g, " ")
    .replace(/-(?:f|m)$/i, "")
    .trim();

  const regionPrefixMap: Record<string, string> = {
    hisuian: "Hisuian",
    hisui: "Hisuian",
    alolan: "Alolan",
    alola: "Alolan",
    paldean: "Paldean",
    paldea: "Paldean",
    galarian: "Galarian",
    galar: "Galarian",
  };

  let detectedRegion: string | null = null;

  const parenMatch = base.match(/^(.*?)\s*\((hisuian|hisui|alolan|alola|paldean|paldea|galarian|galar)\)\s*(.*)$/i);
  if (parenMatch) {
    detectedRegion = regionPrefixMap[parenMatch[2].toLowerCase()] ?? null;
    base = `${parenMatch[1]} ${parenMatch[3]}`.trim();
  }

  if (!detectedRegion) {
    const prefixMatch = base.match(/^(hisuian|hisui|alolan|alola|paldean|paldea|galarian|galar)[\s-]+(.+)$/i);
    if (prefixMatch) {
      detectedRegion = regionPrefixMap[prefixMatch[1].toLowerCase()] ?? null;
      base = prefixMatch[2].trim();
    }
  }

  if (!detectedRegion) {
    const suffixMatch = base.match(/^(.+?)[\s-]+(hisuian|hisui|alolan|alola|paldean|paldea|galarian|galar)$/i);
    if (suffixMatch) {
      detectedRegion = regionPrefixMap[suffixMatch[2].toLowerCase()] ?? null;
      base = suffixMatch[1].trim();
    }
  }

  const cleanWords = base
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const slugKey = cleanWords
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const genderDimorphicSpecies = new Set(["basculegion", "meowstic", "indeedee"]);
  if (!genderSymbol && genderDimorphicSpecies.has(slugKey)) {
    genderSymbol = "♂";
  }

  let formatted = cleanWords;

  if (
    slugKey === "floette-eternal" ||
    slugKey === "eternal-floette" ||
    slugKey === "eternal-flower-floette"
  ) {
    formatted = "Eternal Floette";
  } else if (
    slugKey === "low-key-toxtricity" ||
    slugKey === "toxtricity-low-key" ||
    slugKey === "toxtricity-lowkey" ||
    (/\blow[-\s]?key\b/i.test(cleanWords) && /toxtricity/i.test(cleanWords))
  ) {
    formatted = "Low Key Toxtricity";
  } else if (
    slugKey === "toxtricity" ||
    slugKey === "amped-toxtricity" ||
    slugKey === "toxtricity-amped" ||
    (/\bamped\b/i.test(cleanWords) && /toxtricity/i.test(cleanWords))
  ) {
    formatted = "Amped Toxtricity";
  } else if (detectedRegion) {
    const titleBase = cleanWords
      .split(" ")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
    formatted = `${detectedRegion} ${titleBase}`;
  }

  return genderSymbol ? `${formatted} ${genderSymbol}` : formatted;
}

export function normalizePokemonKey(name: string): string {
  const raw = name.trim().toLowerCase();
  const hasFemaleMarker = /♀/.test(raw) || /^female\s+/.test(raw);
  const base = raw
    .replace(/^female\s+/, "")
    .replace(/[♀]/g, "")
    .replace(/['’.]/g, "")
    .replace(/\s*\((hisuian|galarian|alolan|paldean)\)\s*/g, "-$1")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return hasFemaleMarker && !base.endsWith("-f") ? `${base}-f` : base;
}
