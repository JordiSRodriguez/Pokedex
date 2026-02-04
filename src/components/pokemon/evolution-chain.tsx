"use client";

import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import type { EvolutionChainItem } from "~/lib/types";
import { cleanPokemonName } from "~/lib/utils";

interface EvolutionChainProps {
  evolutionChain: EvolutionChainItem[];
  currentPokemonId: number;
}

export function EvolutionChain({
  evolutionChain,
  currentPokemonId,
}: EvolutionChainProps) {
  if (evolutionChain.length === 0) {
    return (
      <p className="text-center text-gray-500 text-sm py-4">
        No evolution data available
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-1">
      {evolutionChain.map((pokemon, index) => {
        const isCurrent = pokemon.id === currentPokemonId;
        const isLast = index === evolutionChain.length - 1;

        return (
          <div key={pokemon.id} className="flex items-center">
            <Link href={`/pokemon/${pokemon.id}`}>
              <div
                className={`text-center p-3 rounded-xl border-2 transition-all ${
                  isCurrent
                    ? "border-blue-500 bg-blue-50 scale-105 shadow-lg"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50 hover:scale-105"
                }`}
              >
                {/* Image */}
                <div className="relative h-20 w-20 mx-auto mb-2">
                  <Image
                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`}
                    alt={pokemon.name}
                    fill
                    className="object-contain"
                    sizes="80px"
                    loading="lazy"
                  />
                </div>

                {/* Name */}
                <p className="text-sm font-bold text-gray-800 mb-0.5">
                  {cleanPokemonName(pokemon.name)}
                </p>

                {/* ID */}
                <p className="text-xs text-gray-500 font-mono">
                  #{String(pokemon.id).padStart(3, "0")}
                </p>

                {/* Current Badge */}
                {isCurrent && (
                  <span className="inline-block mt-1 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full font-bold">
                    YOU
                  </span>
                )}
              </div>
            </Link>

            {/* Arrow */}
            {!isLast && (
              <ChevronRight className="h-5 w-5 text-gray-400 mx-1 flex-shrink-0" />
            )}
          </div>
        );
      })}
    </div>
  );
}
