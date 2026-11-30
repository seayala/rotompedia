// Utilidades para resolución y precarga de sprites de Pokémon y objetos

import { normalizePokemonKey } from "./pokemonNames";

export const SPRITE_SPECIAL_SLUGS: Record<string, string> = {


  "alolan-muk": "muk-alola",
  "alolan-ninetales": "ninetales-alola",
  "alolan-persian": "persian-alola",
  "alolan-raichu": "raichu-alola",
  "galarian-weezing": "weezing-galar",
  "galarian-slowking": "slowking-galar",
  "hisuian-arcanine": "arcanine-hisui",
  "hisuian-lilligant": "lilligant-hisui",
  "hisuian-samurott": "samurott-hisui",
  "hisuian-typhlosion": "typhlosion-hisui",
  "hisuian-decidueye": "decidueye-hisui",
  "hisuian-goodra": "goodra-hisui",
  "hisuian-zoroark": "zoroark-hisui",
  "paldean-tauros-aqua-breed": "tauros-paldea-aqua",
  "paldean-tauros": "tauros-paldea",
  "bloodmoon-ursaluna": "ursaluna-bloodmoon",
  "eternal-floette": "floette-eternal",
  "floette-eternal": "floette-eternal",
  "eternal-flower-floette": "floette-eternal",
  "giratina-origin": "giratina-origin",
  "hearthflame-mask-ogerpon": "ogerpon-hearthflame",
  "wellspring-mask-ogerpon": "ogerpon-wellspring",
  "cornerstone-mask-ogerpon": "ogerpon-cornerstone",
  "oogerpon-hearthflame": "ogerpon-hearthflame",
  "oogerpon-wellspring": "ogerpon-wellspring",
  "oogerpon-cornerstone": "ogerpon-cornerstone",
  "heat-rotom": "rotom-heat",
  "wash-rotom": "rotom-wash",
  "mow-rotom": "rotom-mow",
  "frost-rotom": "rotom-frost",
  "rotom-frost": "rotom-frost",
  "ice-rider-calyrex": "calyrex-ice",
  "shadow-rider-calyrex": "calyrex-shadow",
  "rapid-strike-urshifu": "urshifu-rapid-strike",
  "single-strike-urshifu": "urshifu",
  "landorus-therian": "landorus-therian",
  "tornadus-therian": "tornadus-therian",
  "thundurus-therian": "thundurus-therian",
  "enamorus-therian": "enamorus-therian",
  "lycanroc-dusk": "lycanroc-dusk",
  "tatsugiri-droopy-form": "tatsugiri-droopy",
  "sirfetch-d": "sirfetchd",
  "kommo-o": "kommoo",
  "ho-oh": "hooh",
  "chi-yu": "chiyu",
  "chien-pao": "chienpao",
  "ting-lu": "tinglu",
  "iron-bundle": "ironbundle",
  "iron-hands": "ironhands",
  "iron-jugulis": "ironjugulis",
  "iron-moth": "ironmoth",
  "iron-treads": "irontreads",
  "iron-valiant": "ironvaliant",
  "flutter-mane": "fluttermane",
  "brute-bonnet": "brutebonnet",
  "gouging-fire": "gougingfire",
  "raging-bolt": "ragingbolt",
  "roaring-moon": "roaringmoon",
  "walking-wake": "walkingwake",
  "indeedee": "indeedee",
  "indeedee-f": "indeedee-f",
  "basculegion": "basculegion-m",
  "basculegion-f": "basculegion-f",
  "meowstic": "meowstic-m",
  "meowstic-f": "meowstic-f",
  "low-key-toxtricity": "toxtricity-lowkey",
  "toxtricity-low-key": "toxtricity-lowkey",
  "toxtricity-lowkey": "toxtricity-lowkey",
  "amped-toxtricity": "toxtricity",
  "toxtricity-amped": "toxtricity",
};

export const BASE_SPECIES_FALLBACKS: Record<string, string> = {
  "low-key-toxtricity": "toxtricity",
  "toxtricity-low-key": "toxtricity",
  "toxtricity-lowkey": "toxtricity",
  "alolan-muk": "muk",
  "alolan-ninetales": "ninetales",
  "alolan-persian": "persian",
  "galarian-weezing": "weezing",
  "galarian-slowking": "slowking",
  "hisuian-arcanine": "arcanine",
  "hisuian-lilligant": "lilligant",
  "hisuian-samurott": "samurott",
  "hisuian-typhlosion": "typhlosion",
  "hisuian-decidueye": "decidueye",
  "hisuian-goodra": "goodra",
  "hisuian-zoroark": "zoroark",
  "paldean-tauros-aqua-breed": "tauros",
  "paldean-tauros": "tauros",
  "female-indeedee": "indeedee",
  "basculegion": "basculegion-m",
  "female-basculegion": "basculegion-f",
  "basculegion-f": "basculegion-f",
  "female-meowstic": "meowstic",
  "bloodmoon-ursaluna": "ursaluna",
  "eternal-floette": "floette-eternal",
  "floette-eternal": "floette-eternal",
  "eternal-flower-floette": "floette-eternal",
  "hearthflame-mask-ogerpon": "ogerpon",
  "wellspring-mask-ogerpon": "ogerpon",
  "cornerstone-mask-ogerpon": "ogerpon",
  "heat-rotom": "rotom",
  "wash-rotom": "rotom",
  "mow-rotom": "rotom",
  "ice-rider-calyrex": "calyrex",
  "shadow-rider-calyrex": "calyrex",
  "rapid-strike-urshifu": "urshifu",
  "single-strike-urshifu": "urshifu",
  "lycanroc-dusk": "lycanroc",
  "tatsugiri-droopy-form": "tatsugiri",
};


export const EXTRA_SPRITE_SLUGS: Record<string, string> = {
  "sirfetch": "sirfetchd",
  "sirfetchd": "sirfetchd",
  "paldean-tauros": "tauros-paldeacombat",
  "paldean-tauros-combat-breed": "tauros-paldeacombat",
  "paldean-tauros-blaze-breed": "tauros-paldeablaze",
  "paldean-tauros-aqua-breed": "tauros-paldeaaqua",
  "tauros-paldea-blaze": "tauros-paldeablaze",
  "tauros-paldea-aqua": "tauros-paldeaaqua",
  "tauros-paldea-combat": "tauros-paldeacombat",
  "galarian-stunfisk": "stunfisk-galar",
  "stunfisk-galar": "stunfisk-galar",
  "hisuian-avalugg": "avalugg-hisui",
  "avalugg-hisui": "avalugg-hisui",
};

export function getPokemonSpriteCandidates(name: string): string[] {
  const clean = normalizePokemonKey(name);
  const extra = EXTRA_SPRITE_SLUGS[clean];
  const mapped = extra ?? SPRITE_SPECIAL_SLUGS[clean] ?? clean;
  const noHyphenMapped = mapped.replace(/-/g, "");
  const fallbackSpecies = BASE_SPECIES_FALLBACKS[clean];
  const lastWord = clean.split("-").pop() || clean;
  const firstWord = clean.split("-")[0] || clean;

  const isVariantSpecific =
    clean.endsWith("-f") ||
    mapped.endsWith("-f") ||
    mapped.endsWith("-m") ||
    mapped.endsWith("-lowkey") ||
    clean.startsWith("alolan-") ||
    clean.startsWith("galarian-") ||
    clean.startsWith("hisuian-") ||
    clean.startsWith("paldean-") ||
    mapped.endsWith("-alola") ||
    mapped.endsWith("-galar") ||
    mapped.endsWith("-hisui") ||
    clean === "low-key-toxtricity" ||
    clean === "toxtricity-low-key" ||
    clean === "basculegion";

  const explicitMegaMap: Record<string, string[]> = {
    "raichu-mega-x": ["raichu-megax", "raichumegax", "raichu-mega-x", "raichumega-x", "raichu-mega", "raichumega"],
    "raichu-mega-y": ["raichu-megay", "raichumegay", "raichu-mega-y", "raichumega-y", "raichu-mega", "raichumega"],
    "staraptor-mega": ["staraptor-mega", "staraptormega"],
  };

  const megaMatch = clean.match(/^(.+?)-mega(-([xyz]))?$/);
  const megaSuffix = megaMatch?.[3] ?? "";
  const megaBase = megaMatch?.[1] ?? clean.replace(/-mega(-[xyz])?$/, "");
  const extraExplicit =
    explicitMegaMap[clean] ?? explicitMegaMap[mapped] ?? [];

  const megaVariants =
    clean.includes("-mega") || mapped.includes("-mega") || extraExplicit.length > 0
      ? [
          ...extraExplicit,
          mapped,
          noHyphenMapped,
          clean,
          clean.replace(/-/g, ""),
          megaSuffix ? `${megaBase}-mega${megaSuffix}` : "",
          megaSuffix ? `${megaBase}mega${megaSuffix}` : "",
          `${megaBase}-mega`,
          `${megaBase}mega`,
          megaBase,
        ]
      : [];

  const slugs = Array.from(
    new Set(
      (
        isVariantSpecific
          ? [...megaVariants, mapped, noHyphenMapped, clean, fallbackSpecies]
          : [
              ...megaVariants,
              mapped,
              noHyphenMapped,
              clean,
              fallbackSpecies,
              lastWord,
              firstWord,
            ]
      ).filter((s): s is string => Boolean(s))
    )
  );

  if (clean === "basculegion" && !slugs.includes("basculegion")) {
    slugs.push("basculegion");
  }

  const urls: string[] = [];
  for (const slug of slugs) {
    urls.push(`https://play.pokemonshowdown.com/sprites/dex/${slug}.png`);
    urls.push(`https://play.pokemonshowdown.com/sprites/gen5/${slug}.png`);
    urls.push(`https://play.pokemonshowdown.com/sprites/ani/${slug}.gif`);
  }

  return Array.from(new Set(urls));
}
export const preloadedSpriteUrls = new Set<string>();

export function preloadSpriteUrl(url: string) {
  if (!url || typeof window === "undefined" || preloadedSpriteUrls.has(url)) return;
  preloadedSpriteUrls.add(url);
  const img = new Image();
  img.decoding = "async";
  img.src = url;
}

export const ITEM_SLUG_ALIASES: Record<string, string[]> = {
  "king-s-rock": ["kings-rock"],
  "kings-rock": ["kings-rock", "king-s-rock"],
  "miracleseed": ["miracle-seed"],
  "miracle-seed": ["miracle-seed", "miracleseed"],
  "mysticwater": ["mystic-water"],
  "mystic-water": ["mystic-water", "mysticwater"],
  "sharpbeak": ["sharp-beak"],
  "sharp-beak": ["sharp-beak", "sharpbeak"],
  "culbur-berry": ["colbur-berry"],
  "frosslasite": ["froslassite"],
  "leek": ["leek", "stick"],
};

export function getItemSpriteCandidates(rawItem: string): string[] {
  const clean = String(rawItem ?? "").trim();
  if (!clean) return [];
  const lower = clean.toLowerCase();
  if (lower === "nothing" || lower === "other" || lower === "none") return [];

  const slug = lower
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (!slug) return [];

  const candidates = new Set<string>([slug, slug.replace(/-/g, "")]);
  const aliases = ITEM_SLUG_ALIASES[slug] ?? [];
  for (const alias of aliases) {
    candidates.add(alias);
    candidates.add(alias.replace(/-/g, ""));
  }

  const rawBase = String(import.meta.env.BASE_URL ?? "/");
  const normalizedBase = rawBase.endsWith("/") ? rawBase : `${rawBase}/`;

  const urls: string[] = [];
  for (const c of candidates) {
    if (c) urls.push(`${normalizedBase}items/${c}.png`);
  }
  return urls;
}
