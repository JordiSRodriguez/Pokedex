import Link from "next/link";
import Image from "next/image";
import React from "react";
import type { PokemonListItem, PokemonType } from "~/lib/types";
import { TYPE_CONFIG } from "~/lib/types";
import { usePokemonStats } from "~/lib/hooks/use-pokemon-stats";
import { StatPreview } from "./stat-preview";
import { PhysicalBadge } from "./physical-badge";
import { cleanPokemonName } from "~/lib/utils";

interface PokemonCardProps {
  pokemon: PokemonListItem;
  viewMode?: "grid" | "list";
  showStats?: boolean;
}

function getPrimaryType(pokemon: PokemonListItem): PokemonType {
  return pokemon.types[0] ?? "normal";
}

export const PokemonCard = React.memo(function PokemonCard({
  pokemon,
  viewMode = "grid",
  showStats = true,
}: PokemonCardProps) {
  const primaryType = getPrimaryType(pokemon);
  const colors = TYPE_CONFIG[primaryType as PokemonType];

  // Use proper hook for stats fetching
  const { statsSummary, physicalInfo } = usePokemonStats(pokemon.id);

  const hasStats = statsSummary !== undefined;
  const hasPhysicalInfo = physicalInfo !== undefined;

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div className={`pokemon-card-tcg group cursor-pointer type-${primaryType}`}>
        {/* Card Border Frame */}
        <div
          className="relative rounded-2xl overflow-hidden transition-all duration-300"
          style={{
            background: colors.bg,
            border: `3px solid ${colors.border}`,
            boxShadow: `0 4px 0 ${colors.border}, 0 8px 20px rgba(0,0,0,0.3)`,
          }}
        >
          {/* Inner Border */}
          <div className="m-1 rounded-xl overflow-hidden">
            {/* Top Bar with Card Style Pattern */}
            <div className="h-2 bg-black/10"></div>

            {/* Content Area */}
            <div className="p-4 bg-gradient-to-b from-white/20 to-transparent">
              {/* Pokemon Image Circle Container */}
              <div
                className="relative h-32 w-32 mx-auto mb-3 rounded-full p-2"
                style={{
                  background: `linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.1) 100%)`,
                boxShadow: `inset 0 2px 8px rgba(0,0,0,0.1)`,
                border: `2px solid ${colors.border}`,
                }}
              >
                {pokemon.sprite ? (
                  <Image
                    src={pokemon.sprite}
                    alt={pokemon.name}
                    fill
                    className="object-contain floating-subtle"
                    sizes="(max-width: 640px) 128px, 128px"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <span className="text-4xl opacity-50">?</span>
                  </div>
                )}
              </div>

              {/* Pokemon Name - Dark text on light background */}
              <h3
                className="text-center font-bold text-lg mb-2 px-3 py-1 rounded-lg truncate"
                style={{
                  color: "#212121",
                  background: "rgba(255,255,255,0.8)",
                  textShadow: "0 1px 2px rgba(255,255,255,0.5)",
                }}
              >
                {cleanPokemonName(pokemon.name)}
              </h3>

              {/* Pokemon Number Badge - High contrast, always legible */}
              <div className="flex justify-center mb-3">
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full shadow-sm"
                  style={{
                    color: "#212121",
                    background: "rgba(255,255,255,0.95)",
                    border: `2px solid ${colors.border}`,
                    textShadow: "none",
                  }}
                >
                  #{String(pokemon.id).padStart(3, "0")}
                </span>
              </div>

              {/* Type Badges */}
              <div className="flex flex-wrap justify-center gap-2 mb-3">
                {pokemon.types.map((type) => {
                  const typeConfig = TYPE_CONFIG[type];
                  return (
                    <span
                      key={type}
                      className="text-xs font-bold px-3 py-1 rounded-full shadow-sm uppercase tracking-wide"
                      style={{
                        background: typeConfig.bg,
                        color: typeConfig.text,
                        border: `1px solid ${typeConfig.border}`,
                        textShadow: "0 1px 1px rgba(0,0,0,0.2)",
                      }}
                    >
                      {type}
                    </span>
                  );
                })}
              </div>

              {/* Generation Badge - Always legible */}
              <div className="flex justify-center">
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded"
                  style={{
                    color: "#4B5563",
                    background: "#F3F4F6",
                    border: "1px solid #D1D5DB",
                  }}
                >
                  GEN {pokemon.generation}
                </span>
              </div>

              {/* Stat Preview - Progressive enhancement */}
              {showStats && hasStats && (
                <StatPreview
                  stats={statsSummary}
                  viewMode={viewMode}
                />
              )}

              {/* Physical Info - Progressive enhancement */}
              {showStats && hasPhysicalInfo && (
                <PhysicalBadge physicalInfo={physicalInfo} viewMode={viewMode} primaryType={primaryType} />
              )}
            </div>

            {/* Bottom decorative line */}
            <div className="h-1 mt-2 bg-black/10"></div>
          </div>

          {/* Hover effect overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl" />
        </div>
      </div>
    </Link>
  );
});
