"use client";

import { useEffect, useState } from "react";

interface PokemonSearchProps {
  value: string;
  onChange: (value: string) => void;
}

const DEBOUNCE_MS = 300;

export function PokemonSearch({ value, onChange }: PokemonSearchProps) {
  const [localValue, setLocalValue] = useState(value);

  // Update local value when prop changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounce the onChange callback
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [localValue, onChange]);

  return (
    <div className="relative w-full md:w-auto md:flex-1">
      <input
        type="text"
        placeholder="Search Pokémon..."
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className="w-full px-4 py-3 pr-10 rounded-lg text-sm font-semibold border-2 border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-gray-500"
        style={{
          background: "#2D2D2D",
          color: "#F8FAFC",
          fontFamily: "Poppins, sans-serif",
        }}
      />
      {/* Search Icon */}
      <svg
        className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
        />
      </svg>
    </div>
  );
}
