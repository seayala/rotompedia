// Componente visual de icono de objeto con fallback automático de candidatos

import { useState } from "react";
import { getItemSpriteCandidates } from "../../lib/sprites";

export function ItemSpriteIcon({
  name,
  className = "w-5 h-5 object-contain shrink-0",
}: {
  name: string;
  className?: string;
}) {
  const candidates = getItemSpriteCandidates(name);
  const [idx, setIdx] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  if (candidates.length === 0 || exhausted) return null;
  const currentSrc = candidates[Math.min(idx, candidates.length - 1)];

  return (
    <img
      key={`${name}-${currentSrc}`}
      src={currentSrc}
      alt={name}
      title={name}
      loading="lazy"
      onError={() => {
        if (idx + 1 < candidates.length) {
          setIdx((prev) => prev + 1);
        } else {
          setExhausted(true);
        }
      }}
      className={className}
    />
  );
}
