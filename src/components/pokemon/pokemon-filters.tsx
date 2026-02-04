"use client";

import type { PokemonType } from "~/lib/types";

interface PokemonFiltersProps {
  selectedType: PokemonType | "all";
  selectedGeneration: number | "all";
  onTypeChange: (type: PokemonType | "all") => void;
  onGenerationChange: (generation: number | "all") => void;
}

const TYPES: Array<{ value: PokemonType | "all"; label: string; color: string }> = [
  { value: "all", label: "All Types", color: "#6B7280" },
  { value: "normal", label: "Normal", color: "#A8A77A" },
  { value: "fire", label: "Fire", color: "#EE8130" },
  { value: "water", label: "Water", color: "#6390F0" },
  { value: "electric", label: "Electric", color: "#F7D02C" },
  { value: "grass", label: "Grass", color: "#7AC74C" },
  { value: "ice", label: "Ice", color: "#96D9D6" },
  { value: "fighting", label: "Fighting", color: "#C22E28" },
  { value: "poison", label: "Poison", color: "#A33EA1" },
  { value: "ground", label: "Ground", color: "#E2BF65" },
  { value: "flying", label: "Flying", color: "#A98FF3" },
  { value: "psychic", label: "Psychic", color: "#F95587" },
  { value: "bug", label: "Bug", color: "#A6B91A" },
  { value: "rock", label: "Rock", color: "#B6A136" },
  { value: "ghost", label: "Ghost", color: "#735797" },
  { value: "dragon", label: "Dragon", color: "#6F35FC" },
  { value: "dark", label: "Dark", color: "#705746" },
  { value: "steel", label: "Steel", color: "#B7B7CE" },
  { value: "fairy", label: "Fairy", color: "#D685AD" },
];

const GENERATIONS = [
  { value: "all", label: "All Gen", color: "#6B7280" },
  { value: "1", label: "Gen I", color: "#A8A77A" },
  { value: "2", label: "Gen II", color: "#E3350D" },
  { value: "3", label: "Gen III", color: "#6390F0" },
  { value: "4", label: "Gen IV", color: "#7AC74C" },
  { value: "5", label: "Gen V", color: "#EE8130" },
  { value: "6", label: "Gen VI", color: "#96D9D6" },
  { value: "7", label: "Gen VII", color: "#C22E28" },
  { value: "8", label: "Gen VIII", color: "#735797" },
  { value: "9", label: "Gen IX", color: "#6F35FC" },
];

export function PokemonFilters({
  selectedType,
  selectedGeneration,
  onTypeChange,
  onGenerationChange,
}: PokemonFiltersProps) {
  return (
    <div className="flex gap-2">
      {/* Type Filter */}
      <select
        value={selectedType}
        onChange={(e) => onTypeChange(e.target.value as PokemonType | "all")}
        className="font-semibold text-sm px-4 py-2 rounded-lg cursor-pointer border-2 border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        style={{
          background: "#2D2D2D",
          color: "#F8FAFC",
          fontFamily: "Poppins, sans-serif",
        }}
      >
        {TYPES.map((type) => (
          <option key={type.value} value={type.value}>
            {type.label}
          </option>
        ))}
      </select>

      {/* Generation Filter */}
      <select
        value={String(selectedGeneration)}
        onChange={(e) =>
          onGenerationChange(e.target.value === "all" ? "all" : Number(e.target.value))
        }
        className="font-semibold text-sm px-4 py-2 rounded-lg cursor-pointer border-2 border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
        style={{
          background: "#2D2D2D",
          color: "#F8FAFC",
          fontFamily: "Poppins, sans-serif",
        }}
      >
        {GENERATIONS.map((gen) => (
          <option key={gen.value} value={gen.value}>
            {gen.label}
          </option>
        ))}
      </select>
    </div>
  );
}
