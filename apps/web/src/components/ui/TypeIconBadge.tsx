const TYPE_META: Record<
  string,
  { bg: string; border: string; text: string; glyph: string }
> = {
  normal: { bg: "bg-stone-700/80", border: "border-stone-500/50", text: "text-stone-100", glyph: "●" },
  fire: { bg: "bg-orange-950/85", border: "border-orange-500/50", text: "text-orange-200", glyph: "🔥" },
  water: { bg: "bg-sky-950/85", border: "border-sky-500/50", text: "text-sky-200", glyph: "💧" },
  electric: { bg: "bg-amber-950/85", border: "border-amber-400/50", text: "text-amber-200", glyph: "⚡" },
  grass: { bg: "bg-emerald-950/85", border: "border-emerald-500/50", text: "text-emerald-200", glyph: "🌿" },
  ice: { bg: "bg-cyan-950/85", border: "border-cyan-400/50", text: "text-cyan-200", glyph: "❄" },
  fighting: { bg: "bg-rose-950/85", border: "border-rose-500/50", text: "text-rose-200", glyph: "🥊" },
  poison: { bg: "bg-purple-950/85", border: "border-purple-400/50", text: "text-purple-200", glyph: "☠" },
  ground: { bg: "bg-amber-900/75", border: "border-amber-600/50", text: "text-amber-100", glyph: "⛰" },
  flying: { bg: "bg-indigo-950/85", border: "border-indigo-400/50", text: "text-indigo-200", glyph: "🕊" },
  psychic: { bg: "bg-pink-950/85", border: "border-pink-400/50", text: "text-pink-200", glyph: "🔮" },
  bug: { bg: "bg-lime-950/85", border: "border-lime-500/50", text: "text-lime-200", glyph: "🐛" },
  rock: { bg: "bg-yellow-950/80", border: "border-yellow-600/50", text: "text-yellow-200", glyph: "🪨" },
  ghost: { bg: "bg-violet-950/85", border: "border-violet-500/50", text: "text-violet-200", glyph: "👻" },
  dragon: { bg: "bg-blue-950/85", border: "border-indigo-500/50", text: "text-blue-200", glyph: "🐉" },
  dark: { bg: "bg-zinc-900/90", border: "border-zinc-600/50", text: "text-zinc-200", glyph: "🌑" },
  steel: { bg: "bg-slate-800/90", border: "border-slate-500/50", text: "text-slate-200", glyph: "⚙" },
  fairy: { bg: "bg-fuchsia-950/85", border: "border-fuchsia-400/50", text: "text-fuchsia-200", glyph: "✦" },
};

export function TypeIconBadge({ label }: { label: string }) {
  const match = label.match(/^([^(]+?)(?:\s*\(([^)]+)\))?$/);
  const rawName = (match?.[1] ?? label).trim();
  const mult = (match?.[2] ?? "").trim();
  const key = rawName.toLowerCase().replace(/[^a-z]/g, "");
  const meta = TYPE_META[key] ?? {
    bg: "bg-slate-800/90",
    border: "border-slate-700/80",
    text: "text-slate-200",
    glyph: "•",
  };

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-xs leading-none ${meta.bg} ${meta.border} ${meta.text}`}
    >
      <svg
        viewBox="0 0 16 16"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="7" fill="currentColor" fillOpacity="0.24" />
        <text
          x="8"
          y="11.5"
          textAnchor="middle"
          fontSize="10"
          fill="currentColor"
        >
          {meta.glyph}
        </text>
      </svg>
      {mult ? (
        <span className="font-mono text-[11px] font-semibold opacity-95">{mult}</span>
      ) : (
        <span className="sr-only">{rawName}</span>
      )}
    </span>
  );
}
