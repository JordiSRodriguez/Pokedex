"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchAllPokemonIds } from "~/lib/api/pokemon";
import type { PokemonListItem, PokemonType, ChainLink } from "~/lib/types";

interface UsePokemonListOptions {
  search?: string;
  type?: PokemonType | "all";
  generation?: number | "all";
  enabled?: boolean;
}

// Get generation from Pokemon ID (accurate for all Pokemon)
function getGenerationFromId(id: number): number {
  if (id <= 151) return 1;      // Gen 1: 1-151
  if (id <= 251) return 2;      // Gen 2: 152-251
  if (id <= 386) return 3;      // Gen 3: 252-386
  if (id <= 493) return 4;      // Gen 4: 387-493
  if (id <= 649) return 5;      // Gen 5: 494-649
  if (id <= 721) return 6;      // Gen 6: 650-721
  if (id <= 809) return 7;      // Gen 7: 722-809
  if (id <= 905) return 8;      // Gen 8: 810-905
  return 9;                     // Gen 9: 906+
}

// Helper to extract all Pokemon IDs from an evolution chain
function extractEvolutionIds(chain: ChainLink): number[] {
  const ids: number[] = [];

  function extract(node: ChainLink) {
    if (!node) return;
    // Extract ID from URL
    const url = node.species?.url || "";
    const idMatch = url.match(/\/(\d+)\/$/);
    if (idMatch && idMatch[1]) {
      ids.push(Number.parseInt(idMatch[1], 10));
    }
    // Recursively extract from evolves_to
    if (node.evolves_to) {
      node.evolves_to.forEach(extract);
    }
  }

  extract(chain);
  return ids;
}

export function usePokemonList({
  search: _search = "",
  type: _type = "all",
  generation: _generation = "all",
  enabled = true,
}: UsePokemonListOptions) {
  const [isEvolutionDataReady, setIsEvolutionDataReady] = useState(false);
  const [evolutionLoadProgress, setEvolutionLoadProgress] = useState(0);
  const evolutionLoadRef = useRef<{ started: boolean; complete: boolean }>({ started: false, complete: false });
  const pokemonListRef = useRef<PokemonListItem[] | null>(null);

  const query = useQuery({
    queryKey: ["pokemon-list-progressive", "v1"],
    queryFn: async () => {
      // Reset evolution state on new fetch
      setIsEvolutionDataReady(false);
      setEvolutionLoadProgress(0);
      evolutionLoadRef.current = { started: false, complete: false };

      // Fetch all pokemon IDs first
      const allPokemon = await fetchAllPokemonIds();

      // Fetch basic Pokemon data in parallel (NO evolution chains yet)
      // Extra large batch size for maximum parallelization
      const batchSize = 350;
      const results: PokemonListItem[] = [];

      // First pass: fetch basic Pokemon data ONLY (no evolution chains)
      for (let i = 0; i < allPokemon.length; i += batchSize) {
        const batch = allPokemon.slice(i, i + batchSize);
        const batchResults = await Promise.all(
          batch.map(async (pokemon) => {
            try {
              const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.name}`);
              const data = await res.json();

              return {
                id: data.id,
                name: data.name,
                url: pokemon.url,
                types: data.types.map((t: { type: { name: string } }) => t.type.name) as PokemonType[],
                generation: getGenerationFromId(data.id),
                sprite:
                  data.sprites.other?.["official-artwork"]?.front_default ??
                  data.sprites.front_default,
                evolutionFamily: [data.id] as number[], // Default: just self until evolution data loads
              };
            } catch {
              return null;
            }
          }),
        );
        results.push(...batchResults.filter((r): r is PokemonListItem => r !== null));
      }

      // Store reference for background evolution loading
      pokemonListRef.current = results;

      return results;
    },
    staleTime: 1000 * 60 * 30, // 30 minutes - cache basic data
    enabled,
  });

  // Background evolution data loading
  useEffect(() => {
    // Start loading evolution data after basic data is available
    if (
      query.data &&
      query.data.length > 0 &&
      !evolutionLoadRef.current.started &&
      !evolutionLoadRef.current.complete
    ) {
      evolutionLoadRef.current.started = true;

      const loadEvolutionData = async () => {
        const pokemonList = pokemonListRef.current;
        if (!pokemonList) return;

        const total = pokemonList.length;
        const speciesBatchSize = 300;
        let processed = 0;

        try {
          // Second pass: fetch evolution chains for all Pokemon in parallel
          for (let i = 0; i < pokemonList.length; i += speciesBatchSize) {
            const batch = pokemonList.slice(i, i + speciesBatchSize);

            await Promise.all(
              batch.map(async (pokemon) => {
                try {
                  // Fetch species data using ID (more reliable than name for alternate forms)
                  const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemon.id}`);
                  if (!speciesRes.ok) {
                    pokemon.evolutionFamily = [pokemon.id];
                    return;
                  }
                  const speciesData = await speciesRes.json();
                  const evolutionChainUrl = speciesData.evolution_chain?.url;

                  if (evolutionChainUrl) {
                    // Fetch evolution chain
                    const evoRes = await fetch(evolutionChainUrl);
                    const evoData = await evoRes.json();

                    // Extract all Pokemon IDs from the evolution chain
                    const evolutionIds = extractEvolutionIds(evoData.chain);

                    // Update Pokemon's evolution family
                    pokemon.evolutionFamily = evolutionIds;
                  } else {
                    pokemon.evolutionFamily = [pokemon.id]; // No evolutions, just self
                  }
                } catch {
                  // If evolution fetch fails, keep the default (just self)
                  pokemon.evolutionFamily = [pokemon.id];
                }
              }),
            );

            // Update progress
            processed += batch.length;
            const progress = Math.min(Math.round((processed / total) * 100), 100);
            setEvolutionLoadProgress(progress);
          }

          // Evolution data loading complete
          setIsEvolutionDataReady(true);
          evolutionLoadRef.current.complete = true;
        } catch (error) {
          console.error("Error loading evolution data:", error);
          // Still mark as ready so the app doesn't get stuck
          setIsEvolutionDataReady(true);
          evolutionLoadRef.current.complete = true;
        }
      };

      // Start background loading
      loadEvolutionData();
    }
  }, [query.data]);

  // Calculate overall loading state
  const isBasicDataReady = query.data !== undefined && query.data.length > 0;
  const isLoading = query.isPending || !isBasicDataReady;

  return {
    data: query.data,
    isLoading, // Only true during initial basic data load
    isEvolutionDataReady,
    evolutionLoadProgress,
    error: query.error,
  };
}
