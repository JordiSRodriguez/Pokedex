"use client";

import { useState, useEffect, useCallback } from "react";
import type { PokemonStatsSummary, PokemonPhysicalInfo } from "~/lib/types";
import { fetchPokemonStatsSummary } from "~/lib/api/pokemon";

// Shared cache accessible by both batch and individual hooks
// This allows batch pre-fetching to fill the cache that individual cards read from
const sharedStatsCache = new Map<number, { statsSummary: PokemonStatsSummary; physicalInfo: PokemonPhysicalInfo }>();
const pendingRequests = new Map<number, Promise<{ statsSummary: PokemonStatsSummary; physicalInfo: PokemonPhysicalInfo }>>();

interface UsePokemonStatsResult {
  statsSummary: PokemonStatsSummary | undefined;
  physicalInfo: PokemonPhysicalInfo | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching and managing Pokemon stats data.
 * Only runs on client-side to prevent hydration mismatches.
 */
export function usePokemonStats(pokemonId: number | null): UsePokemonStatsResult {
  const [data, setData] = useState<{
    statsSummary?: PokemonStatsSummary;
    physicalInfo?: PokemonPhysicalInfo;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Set mounted state on client-side
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const fetchStats = useCallback(async () => {
    if (pokemonId === null || !isMounted) {
      return;
    }

    // Check shared cache first
    const cached = sharedStatsCache.get(pokemonId);
    if (cached) {
      setData(cached);
      return;
    }

    // Check if there's already a pending request for this Pokemon
    const existingRequest = pendingRequests.get(pokemonId);
    if (existingRequest) {
      try {
        const result = await existingRequest;
        setData(result);
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Failed to fetch Pokemon stats");
        setError(error);
      }
      return;
    }

    setIsLoading(true);
    setError(null);

    // Create the fetch promise and store it
    const fetchPromise = fetchPokemonStatsSummary(pokemonId);
    pendingRequests.set(pokemonId, fetchPromise);

    try {
      const result = await fetchPromise;
      // Store in shared cache
      sharedStatsCache.set(pokemonId, result);
      setData(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch Pokemon stats");
      setError(error);
      console.error(`Error fetching stats for Pokemon ${pokemonId}:`, error);
    } finally {
      setIsLoading(false);
      pendingRequests.delete(pokemonId);
    }
  }, [pokemonId, isMounted]);

  // Check cache immediately on mount
  useEffect(() => {
    if (isMounted && pokemonId !== null) {
      const cached = sharedStatsCache.get(pokemonId);
      if (cached) {
        setData(cached);
      } else {
        fetchStats();
      }
    }
  }, [fetchStats, isMounted, pokemonId]);

  const refetch = useCallback(async () => {
    sharedStatsCache.delete(pokemonId ?? 0);
    await fetchStats();
  }, [fetchStats, pokemonId]);

  return {
    statsSummary: data.statsSummary,
    physicalInfo: data.physicalInfo,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook for batch fetching Pokemon stats with caching.
 * Uses the shared cache so individual cards can read the pre-fetched data.
 */
export function usePokemonStatsBatch() {
  const [isFetching, setIsFetching] = useState(false);
  const [trigger, setTrigger] = useState(0);

  const fetchBatch = useCallback(async (pokemonIds: number[]): Promise<void> => {
    // Filter out already cached IDs
    const unfetchedIds = pokemonIds.filter((id) => !sharedStatsCache.has(id));

    if (unfetchedIds.length === 0) return;

    setIsFetching(true);

    try {
      // Fetch in parallel
      await Promise.all(
        unfetchedIds.map(async (id) => {
          try {
            // Create the fetch promise
            const fetchPromise = fetchPokemonStatsSummary(id);
            pendingRequests.set(id, fetchPromise);

            const result = await fetchPromise;
            // Store in shared cache
            sharedStatsCache.set(id, result);
          } catch (error) {
            console.error(`Error fetching stats for Pokemon ${id}:`, error);
          } finally {
            pendingRequests.delete(id);
          }
        })
      );
    } catch (error) {
      console.error("Error in batch fetch:", error);
    } finally {
      setIsFetching(false);
      setTrigger((prev) => prev + 1);
    }
  }, []);

  const getStats = useCallback((pokemonId: number) => {
    return sharedStatsCache.get(pokemonId);
  }, []);

  const hasStats = useCallback((pokemonId: number) => {
    return sharedStatsCache.has(pokemonId);
  }, []);

  const areAllReady = useCallback((pokemonIds: number[]): boolean => {
    return pokemonIds.every((id) => sharedStatsCache.has(id));
  }, []);

  const clearCache = useCallback(() => {
    sharedStatsCache.clear();
    pendingRequests.clear();
    setTrigger((prev) => prev + 1);
  }, []);

  return {
    fetchBatch,
    getStats,
    hasStats,
    areAllReady,
    isFetching,
    clearCache,
  };
}
