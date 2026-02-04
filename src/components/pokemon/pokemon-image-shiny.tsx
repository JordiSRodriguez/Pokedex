"use client";

import { useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import type { Pokemon } from "~/lib/types";

interface TypeConfig {
  bg: string;
  text: string;
  border: string;
  glow: string;
  gradient: string;
}

interface PokemonImageWithShinyProps {
  pokemon: Pokemon;
  typeConfig: TypeConfig;
}

export function PokemonImageWithShiny({ pokemon, typeConfig }: PokemonImageWithShinyProps) {
  const [showShiny, setShowShiny] = useState(false);

  // Get sprite URL (normal or shiny)
  const spriteUrl = showShiny
    ? pokemon.sprites.front_shiny ?? pokemon.sprites.front_default ?? ""
    : pokemon.sprites.front_default ?? pokemon.sprites.other?.["official-artwork"]?.front_default ?? "";

  return (
    <div className="relative">
      {/* Shiny Toggle Button */}
      <button
        onClick={() => setShowShiny(!showShiny)}
        className="absolute -top-2 -right-2 z-10 p-2 rounded-full transition-all hover:scale-110"
        style={{
          background: showShiny
            ? "linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)"
            : "rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
        }}
        title={showShiny ? "Show normal" : "Show shiny"}
      >
        {showShiny ? (
          <Star className="h-4 w-4 text-yellow-900 fill-current" />
        ) : (
          <Star className="h-4 w-4 text-gray-400" />
        )}
      </button>

      <div
        className="h-64 w-64 rounded-2xl p-3 mx-auto relative"
        style={{
          background: "rgba(255,255,255,0.25)",
          backdropFilter: "blur(10px)",
          border: "3px solid rgba(255,255,255,0.3)",
          boxShadow: `0 8px 32px ${typeConfig.glow || "rgba(0,0,0,0.2)"}`,
        }}
      >
        {spriteUrl ? (
          <Image
            src={spriteUrl}
            alt={pokemon.name}
            fill
            className="object-contain floating-subtle"
            priority
            sizes="(max-width: 768px) 256px, 256px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-white text-4xl">?</span>
          </div>
        )}

        {/* Shiny sparkle effect */}
        {showShiny && (
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-2 right-4 w-2 h-2 bg-yellow-300 rounded-full animate-pulse" />
            <div className="absolute top-8 right-8 w-1.5 h-1.5 bg-yellow-200 rounded-full animate-pulse" style={{ animationDelay: "0.5s" }} />
            <div className="absolute bottom-4 left-6 w-2 h-2 bg-yellow-300 rounded-full animate-pulse" style={{ animationDelay: "0.3s" }} />
          </div>
        )}
      </div>
    </div>
  );
}
