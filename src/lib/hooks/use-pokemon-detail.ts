"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPokemonDetail } from "~/lib/api/pokemon";

export function usePokemonDetail(idOrName: string | number) {
  return useQuery({
    queryKey: ["pokemon-detail", idOrName],
    queryFn: () => fetchPokemonDetail(idOrName),
    enabled: !!idOrName,
  });
}

export function useEvolutionFamilyMap() {
  return useQuery({
    queryKey: ["evolution-family-map"],
    queryFn: async () => {
      // This is a heavy operation - we'll build it progressively
      // For now, return an empty map and populate it as we go
      return {} as Record<string, string[]>;
    },
    staleTime: Infinity, // Evolution chains don't change
  });
}
