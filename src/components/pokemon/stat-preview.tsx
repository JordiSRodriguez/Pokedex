import React from "react";
import type { PokemonStatsSummary } from "~/lib/types";
import { STAT_COLORS, STAT_RATING_COLORS, STAT_RATING_THRESHOLDS } from "~/lib/types";

// Get overall rating from total stats
function getOverallRating(total: number): { tier: string; color: string } {
  if (total >= STAT_RATING_THRESHOLDS.outstanding) return { tier: "S+", color: STAT_RATING_COLORS["S+"] || "#F59E0B" };
  if (total >= STAT_RATING_THRESHOLDS.excellent) return { tier: "S", color: STAT_RATING_COLORS["S"] || "#F59E0B" };
  if (total >= STAT_RATING_THRESHOLDS.good) return { tier: "A", color: STAT_RATING_COLORS["A"] || "#8B5CF6" };
  if (total >= STAT_RATING_THRESHOLDS.above_average) return { tier: "B", color: STAT_RATING_COLORS["B"] || "#3B82F6" };
  if (total >= STAT_RATING_THRESHOLDS.average) return { tier: "C", color: STAT_RATING_COLORS["C"] || "#6B7280" };
  return { tier: "D", color: STAT_RATING_COLORS["D"] || "#9CA3AF" };
}

interface StatPreviewProps {
  stats: PokemonStatsSummary;
  viewMode: "grid" | "list";
}

export const StatPreview = React.memo(function StatPreview({
  stats,
  viewMode,
}: StatPreviewProps) {
  const overallRating = getOverallRating(stats.total);

  // Grid view: Only show overall rating badge (cleaner look)
  if (viewMode === "grid") {
    return (
      <div className="flex justify-center mt-2">
        <div
          className="px-2 py-0.5 rounded-full text-[8px] font-bold relative overflow-hidden stat-badge-glow"
          style={{
            background: `linear-gradient(135deg, ${overallRating.color} 0%, ${overallRating.color}dd 100%)`,
            color: "#FFFFFF",
            textShadow: "0 1px 2px rgba(0,0,0,0.3)",
            boxShadow: `0 2px 8px ${overallRating.color}66, 0 0 12px ${overallRating.color}44`,
            border: "1.5px solid rgba(255,255,255,0.3)",
          }}
        >
          <span className="relative z-10">{overallRating.tier} RANK</span>
          {/* Shine effect */}
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
              animation: "shine 2s ease-in-out infinite",
            }}
          />
        </div>
      </div>
    );
  }

  // List view: Show all 6 stats horizontally
  const allStats = [
    { name: "HP", value: stats.hp, max: 255, key: "hp" },
    { name: "ATK", value: stats.attack, max: 150, key: "attack" },
    { name: "DEF", value: stats.defense, max: 230, key: "defense" },
    { name: "SPA", value: stats.specialAttack, max: 150, key: "special-attack" },
    { name: "SPD", value: stats.specialDefense, max: 150, key: "special-defense" },
    { name: "SPE", value: stats.speed, max: 150, key: "speed" },
  ];

  return (
    <div className="flex items-center gap-2 mt-2 flex-wrap">
      {/* Overall rating */}
      <div
        className="px-2 py-0.5 rounded text-[9px] font-bold flex-shrink-0"
        style={{
          background: overallRating.color,
          color: "#FFFFFF",
          textShadow: "0 1px 1px rgba(0,0,0,0.2)",
        }}
      >
        {overallRating.tier}
      </div>

      {/* Stat bars */}
      {allStats.map((stat) => {
        // Safeguard against division by zero and negative values
        const percentage = stat.max > 0
          ? Math.max(0, Math.min((stat.value / stat.max) * 100, 100))
          : 0;
        const statColor = STAT_COLORS[stat.key];

        return (
          <div key={stat.key} className="flex items-center gap-1 min-w-[50px] flex-1">
            <span
              className="text-[8px] font-semibold flex-shrink-0"
              style={{
                color: "#4B5563",
                fontFamily: '"Press Start 2P", cursive',
                fontSize: "8px",
              }}
            >
              {stat.name}
            </span>
            <div className="flex-1 h-2 bg-gray-200/80 rounded-full overflow-hidden min-w-[30px]">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${percentage}%`,
                  background: statColor,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
});
