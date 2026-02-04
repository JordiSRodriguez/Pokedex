"use client";

import { useState, useEffect } from "react";
import { PokemonGrid } from "~/components/pokemon/pokemon-grid";
import { BootSequence } from "~/components/pokemon/boot-sequence";
import { usePokedexStore } from "~/lib/store";

export default function HomePage() {
  const hasBootPlayed = usePokedexStore((state) => state.hasBootPlayed);
  const setHasBootPlayed = usePokedexStore((state) => state.setHasBootPlayed);
  const [isClient, setIsClient] = useState(false);

  // Wait for client-side to ensure hasBootPlayed is correctly loaded from localStorage
  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleBootComplete = () => {
    setHasBootPlayed();
  };

  // Don't render anything until client-side (prevents flash)
  if (!isClient) {
    return null;
  }

  // Show boot sequence only on first visit
  if (!hasBootPlayed) {
    return <BootSequence onComplete={handleBootComplete} />;
  }

  return <PokemonGrid />;
}
