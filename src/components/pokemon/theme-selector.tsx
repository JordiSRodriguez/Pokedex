"use client";

import type { PokedexTheme } from "~/lib/types";

interface ThemeSelectorProps {
  currentTheme: PokedexTheme;
  onThemeChange: (theme: PokedexTheme) => void;
}

const THEMES: Array<{ value: PokedexTheme; label: string; emoji: string }> = [
  { value: "red", label: "Classic Red", emoji: "🔴" },
  { value: "blue", label: "Ocean Blue", emoji: "🔵" },
  { value: "yellow", label: "Pikachu Yellow", emoji: "⚡" },
  { value: "purple", label: "Ghost Purple", emoji: "👻" },
];

export function ThemeSelector({ currentTheme, onThemeChange }: ThemeSelectorProps) {
  return (
    <div
      className="rounded-lg p-2"
      style={{
        background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)",
        border: "2px solid #444",
      }}
    >
      <p
        className="text-[8px] font-bold mb-2 text-center"
        style={{ fontFamily: '"Press Start 2P", cursive', color: "#666" }}
      >
        POKÉDEX COLOR
      </p>
      <div className="flex justify-center gap-2">
        {THEMES.map((theme) => (
          <button
            key={theme.value}
            onClick={() => onThemeChange(theme.value)}
            className={`theme-btn theme-btn-${theme.value} ${currentTheme === theme.value ? "active" : ""
              }`}
            title={theme.label}
            style={{ position: "relative" }}
          >
            {currentTheme === theme.value && (
              <span
                className="absolute inset-0 flex items-center justify-center text-white text-xs"
                style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5)" }}
              >
                ✓
              </span>
            )}
          </button>
        ))}
      </div>
      <p
        className="text-[7px] mt-2 text-center opacity-60"
        style={{ fontFamily: '"Press Start 2P", cursive', color: "#888" }}
      >
        {THEMES.find((t) => t.value === currentTheme)?.emoji}{" "}
        {THEMES.find((t) => t.value === currentTheme)?.label.toUpperCase()}
      </p>
    </div>
  );
}
