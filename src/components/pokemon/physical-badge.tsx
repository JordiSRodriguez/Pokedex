import React from "react";
import type { PokemonPhysicalInfo, PokemonType } from "~/lib/types";
import { TYPE_CONFIG } from "~/lib/types";

// Shared icon components to avoid duplication
const HeightIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <path d="M12 2v20M8 6h8M8 10h8M8 14h8M8 18h8" />
  </svg>
);

const WeightIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v6m0 8v6M2 12h6m8 0h6" />
  </svg>
);

const StarIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={style}
  >
    <path d="M12 2l3 6 6 1-4 4 1 6-6 3-6-3-1-6-4-4 1-6z" />
  </svg>
);

// Constants for unit conversion
const DECIMETERS_TO_METERS = 0.1;
const HECTOGRAMS_TO_KG = 0.1;

// Format height from decimeters to metric display format
function formatHeight(decimeters: number): string {
  const meters = decimeters * DECIMETERS_TO_METERS;
  if (meters < 1) {
    const centimeters = Math.round(meters * 100);
    return `${centimeters}cm`;
  }
  return `${meters.toFixed(1)}m`;
}

// Format weight from hectograms to display format
function formatWeight(hectograms: number): string {
  const kg = hectograms * HECTOGRAMS_TO_KG;
  if (kg >= 100) return `${Math.round(kg)}kg`;
  if (kg >= 10) return `${kg.toFixed(1)}kg`;
  return `${kg.toFixed(1)}kg`;
}

interface PhysicalBadgeProps {
  physicalInfo: PokemonPhysicalInfo;
  viewMode: "grid" | "list";
  primaryType?: PokemonType;
}

export const PhysicalBadge = React.memo(function PhysicalBadge({
  physicalInfo,
  viewMode,
  primaryType = "normal",
}: PhysicalBadgeProps) {
  const heightDisplay = formatHeight(physicalInfo.height);
  const weightDisplay = formatWeight(physicalInfo.weight);
  const typeConfig = TYPE_CONFIG[primaryType] || TYPE_CONFIG.normal;

  // Get main abilities (first 2, hide hidden ability in compact view)
  const mainAbilities = physicalInfo.abilities
    .filter((a) => !a.isHidden)
    .slice(0, 2)
    .map((a) => a.name.replace(/-/g, " ").toUpperCase());

  const hasHiddenAbility = physicalInfo.abilities.some((a) => a.isHidden);

  // Grid view: Fancy colorful pills with icons
  if (viewMode === "grid") {
    return (
      <div className="flex items-center justify-center gap-2 mt-2 pt-2 flex-wrap">
        {/* Height Pill */}
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-bold relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, #10B981 0%, #059669 100%)`,
            color: "#FFFFFF",
            boxShadow: `0 2px 4px rgba(16, 185, 129, 0.3)`,
            textShadow: "0 1px 1px rgba(0,0,0,0.2)",
          }}
        >
          <HeightIcon className="w-3 h-3" style={{ strokeWidth: "2.5" }} />
          <span className="relative z-10">{heightDisplay}</span>
        </div>

        {/* Weight Pill */}
        <div
          className="flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-bold relative overflow-hidden"
          style={{
            background: `linear-gradient(135deg, #F59E0B 0%, #D97706 100%)`,
            color: "#FFFFFF",
            boxShadow: `0 2px 4px rgba(245, 158, 11, 0.3)`,
            textShadow: "0 1px 1px rgba(0,0,0,0.2)",
          }}
        >
          <WeightIcon className="w-3 h-3" style={{ strokeWidth: "2.5" }} />
          <span className="relative z-10">{weightDisplay}</span>
        </div>

        {/* Ability Pill - only show first ability */}
        {mainAbilities.length > 0 && (
          <div
            className="flex items-center gap-1 px-2 py-1 rounded-full text-[8px] font-bold relative overflow-hidden max-w-[80px]"
            style={{
              background: `linear-gradient(135deg, ${typeConfig.bg} 0%, ${typeConfig.border} 100%)`,
              color: typeConfig.text || "#FFFFFF",
              boxShadow: `0 2px 4px ${typeConfig.glow || "rgba(0,0,0,0.2)"}`,
              textShadow: "0 1px 1px rgba(0,0,0,0.2)",
            }}
          >
            <StarIcon className="w-3 h-3" style={{ strokeWidth: "2.5" }} />
            <span className="truncate relative z-10">{mainAbilities[0]}</span>
          </div>
        )}

        {/* Hidden ability indicator */}
        {hasHiddenAbility && (
          <div
            className="px-1.5 py-1 rounded-full text-[8px] font-bold"
            style={{
              background: "linear-gradient(135deg, #A855F7 0%, #7C3AED 100%)",
              color: "#FFFFFF",
              boxShadow: "0 2px 4px rgba(168, 85, 247, 0.3)",
              textShadow: "0 1px 1px rgba(0,0,0,0.2)",
            }}
          >
            H
          </div>
        )}
      </div>
    );
  }

  // List view: More detailed display
  return (
    <div className="flex items-center gap-2 mt-2 text-[10px] flex-wrap">
      {/* Height */}
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-md shadow-sm"
        style={{
          background: "linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)",
          border: "1px solid #10B981",
        }}
        title="Height"
      >
        <HeightIcon className="w-3.5 h-3.5" style={{ color: "#059669" }} />
        <span className="font-mono font-bold" style={{ color: "#065F46" }}>{heightDisplay}</span>
      </div>

      {/* Weight */}
      <div
        className="flex items-center gap-1 px-2 py-1 rounded-md shadow-sm"
        style={{
          background: "linear-gradient(135deg, #FEF3C7 0%, #FDE68A 100%)",
          border: "1px solid #F59E0B",
        }}
        title="Weight"
      >
        <WeightIcon className="w-3.5 h-3.5" style={{ color: "#D97706" }} />
        <span className="font-mono font-bold" style={{ color: "#92400E" }}>{weightDisplay}</span>
      </div>

      {/* Abilities */}
      <div className="flex items-center gap-1 flex-wrap">
        {mainAbilities.map((ability, index) => (
          <span
            key={index}
            className="px-2 py-1 rounded-md font-medium truncate max-w-[100px] shadow-sm"
            style={{
              background: `linear-gradient(135deg, ${typeConfig.bg}40 0%, ${typeConfig.bg}60 100%)`,
              border: `1px solid ${typeConfig.border}`,
              color: typeConfig.text || "#FFFFFF",
            }}
            title={ability}
          >
            {ability}
          </span>
        ))}
        {hasHiddenAbility && (
          <span
            className="px-2 py-1 rounded-md font-medium shadow-sm"
            style={{
              background: "linear-gradient(135deg, #E9D5FF 0%, #C4B5FD 100%)",
              border: "1px solid #A855F7",
              color: "#6B21A8",
            }}
            title="Hidden Ability"
          >
            H
          </span>
        )}
        {mainAbilities.length === 0 && !hasHiddenAbility && (
          <span className="text-gray-400 italic text-[9px]">No abilities</span>
        )}
      </div>
    </div>
  );
});
