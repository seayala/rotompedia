import { ItemSpriteIcon } from "../ui/ItemSpriteIcon";
import { PokemonSprite } from "../ui/PokemonSprite";

export function DetailList({
  title,
  items,
  kind = "generic",
  onSelectPokemon,
}: {
  title: string;
  items: { name: string; usage: number }[];
  kind?: "item" | "pokemon" | "generic";
  onSelectPokemon?: (name: string) => void;
}) {
  if (items.length === 0) return null;
  const maxUsage = Math.max(...items.map((x) => x.usage), 1);

  const renderLeadingVisual = (name: string) => {
    if (kind === "pokemon") {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 shrink-0">
          <PokemonSprite name={name} sizeClass="w-6 h-6" />
        </span>
      );
    }
    if (kind === "item") {
      return <ItemSpriteIcon name={name} className="w-5 h-5 object-contain shrink-0" />;
    }
    return null;
  };

  return (
    <div className="space-y-2.5 border-t border-slate-800/70 pt-3.5 first:border-t-0 first:pt-0">
      <div className="text-center">
        <h3 className="inline-block text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-700/80 pb-1">
          {title}
        </h3>
      </div>
      <ul className="space-y-1.5">
        {items.map((entry) => {
          const pctWidth = Math.min(100, Math.max(4, (entry.usage / maxUsage) * 100));
          const isClickableMon = kind === "pokemon" && typeof onSelectPokemon === "function";
          return (
            <li
              key={entry.name}
              onClick={isClickableMon ? () => onSelectPokemon(entry.name) : undefined}
              className={`flex items-center justify-center gap-3 sm:gap-4 text-xs rounded-md px-2 py-1 transition ${
                isClickableMon
                  ? "cursor-pointer hover:bg-slate-800/70"
                  : "hover:bg-slate-900/50"
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1 max-w-[180px] sm:max-w-[200px]">
                {renderLeadingVisual(entry.name)}
                <span className="text-slate-200 truncate">{entry.name}</span>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <div className="w-16 sm:w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden hidden sm:block">
                  <div
                    className="h-full rounded-full bg-orange-400/70"
                    style={{ width: `${pctWidth}%` }}
                  />
                </div>
                <span className="font-mono text-slate-300 w-12 text-right">
                  {entry.usage.toFixed(1)}%
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
