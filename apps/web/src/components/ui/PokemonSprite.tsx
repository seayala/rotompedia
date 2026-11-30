// Componente visual de sprite de Pokémon con fallback automático de candidatos

import { useEffect, useMemo, useState } from "react";
import { getPokemonSpriteCandidates } from "../../lib/sprites";

export function PokemonSprite({
  name,
  sizeClass = "w-8 h-8",
  eager = false,
}: {
  name: string;
  sizeClass?: string;
  eager?: boolean;
}) {
  const candidates = useMemo(() => getPokemonSpriteCandidates(name), [name]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setStep(0);
  }, [name]);

  if (step >= candidates.length) {
    return (
      <span
        aria-hidden="true"
        className={`${sizeClass} inline-block shrink-0`}
      />
    );
  }

  return (
    <img
      src={candidates[step]}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      alt={name}
      onError={() => setStep((prev) => prev + 1)}
      className={`${sizeClass} object-contain shrink-0 select-none`}
    />
  );
}
