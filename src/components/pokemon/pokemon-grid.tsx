"use client";

import { useEffect, useMemo, memo, useState, useRef } from "react";
import Link from "next/link";
import { CustomSelect } from "./custom-select";
import { ThemeSelector } from "./theme-selector";
import { usePokedexStore } from "~/lib/store";
import { usePokemonList } from "~/lib/hooks/use-pokemon-list";
import { useEasterEggs, EasterEggEffects } from "./easter-eggs";
import { LoadingSequence } from "./loading-sequence";
import { EmptyState } from "./empty-state";
import { StatPreview } from "./stat-preview";
import { PhysicalBadge } from "./physical-badge";
import type { PokemonType, PokedexTheme, PokemonListItem } from "~/lib/types";
import { TYPE_CONFIG } from "~/lib/types";
import { ChevronLeft } from "lucide-react";
import { usePokemonStats, usePokemonStatsBatch } from "~/lib/hooks/use-pokemon-stats";
import { cleanPokemonName } from "~/lib/utils";

type ViewMode = "grid" | "list";

// Responsive items per page
const getItemsPerPage = (): number => {
  if (typeof window === "undefined") return 9;
  const width = window.innerWidth;
  if (width < 640) return 4; // Mobile: 2x2 (2 rows)
  if (width < 1024) return 6; // Tablet: 2x3 (3 rows)
  return 9; // Desktop: 3x3 (3 rows)
};

const TYPE_COLORS: Record<string, { bg: string; text: string; glow?: string }> = {
  normal: { bg: "#A8A77A", text: "#FFFFFF", glow: "rgba(168, 167, 122, 0.4)" },
  fire: { bg: "#EE8130", text: "#FFFFFF", glow: "rgba(238, 129, 48, 0.4)" },
  water: { bg: "#6390F0", text: "#FFFFFF", glow: "rgba(99, 144, 240, 0.4)" },
  electric: { bg: "#F7D02C", text: "#212121", glow: "rgba(247, 208, 44, 0.4)" },
  grass: { bg: "#7AC74C", text: "#FFFFFF", glow: "rgba(122, 199, 76, 0.4)" },
  ice: { bg: "#96D9D6", text: "#212121", glow: "rgba(150, 217, 214, 0.4)" },
  fighting: { bg: "#C22E28", text: "#FFFFFF", glow: "rgba(194, 46, 40, 0.4)" },
  poison: { bg: "#A33EA1", text: "#FFFFFF", glow: "rgba(163, 62, 161, 0.4)" },
  ground: { bg: "#E2BF65", text: "#212121", glow: "rgba(226, 191, 101, 0.4)" },
  flying: { bg: "#A98FF3", text: "#FFFFFF", glow: "rgba(169, 143, 243, 0.4)" },
  psychic: { bg: "#F95587", text: "#FFFFFF", glow: "rgba(249, 85, 135, 0.4)" },
  bug: { bg: "#A6B91A", text: "#FFFFFF", glow: "rgba(166, 185, 26, 0.4)" },
  rock: { bg: "#B6A136", text: "#FFFFFF", glow: "rgba(182, 161, 54, 0.4)" },
  ghost: { bg: "#735797", text: "#FFFFFF", glow: "rgba(115, 87, 151, 0.4)" },
  dragon: { bg: "#6F35FC", text: "#FFFFFF", glow: "rgba(111, 53, 252, 0.4)" },
  dark: { bg: "#705746", text: "#FFFFFF", glow: "rgba(112, 87, 70, 0.4)" },
  steel: { bg: "#B7B7CE", text: "#212121", glow: "rgba(183, 183, 206, 0.4)" },
  fairy: { bg: "#D685AD", text: "#FFFFFF", glow: "rgba(214, 133, 173, 0.4)" },
};

const TYPE_OPTIONS = [
  { value: "all", label: "ALL TYPES" },
  { value: "normal", label: "NORMAL" },
  { value: "fire", label: "FIRE" },
  { value: "water", label: "WATER" },
  { value: "electric", label: "ELECTRIC" },
  { value: "grass", label: "GRASS" },
  { value: "ice", label: "ICE" },
  { value: "fighting", label: "FIGHTING" },
  { value: "poison", label: "POISON" },
  { value: "ground", label: "GROUND" },
  { value: "flying", label: "FLYING" },
  { value: "psychic", label: "PSYCHIC" },
  { value: "bug", label: "BUG" },
  { value: "rock", label: "ROCK" },
  { value: "ghost", label: "GHOST" },
  { value: "dragon", label: "DRAGON" },
  { value: "dark", label: "DARK" },
  { value: "steel", label: "STEEL" },
  { value: "fairy", label: "FAIRY" },
];

const GENERATION_OPTIONS = [
  { value: "all", label: "ALL GEN" },
  { value: "1", label: "GEN I" },
  { value: "2", label: "GEN II" },
  { value: "3", label: "GEN III" },
  { value: "4", label: "GEN IV" },
  { value: "5", label: "GEN V" },
  { value: "6", label: "GEN VI" },
  { value: "7", label: "GEN VII" },
  { value: "8", label: "GEN VIII" },
  { value: "9", label: "GEN IX" },
];

const GENERATION_EMOJIS: Record<string, string> = {
  "1": "🔴",
  "2": "🟠",
  "3": "🟡",
  "4": "🟢",
  "5": "🔵",
  "6": "🟣",
  "7": "⚪",
  "8": "🟤",
  "9": "⚫",
};

// Get theme colors
const getThemeColors = (theme: PokedexTheme) => {
  const colors: Record<PokedexTheme, { primary: string; secondary: string; tertiary: string; sensor: string }> = {
    red: { primary: "#DC2626", secondary: "#991B1B", tertiary: "#7F1D1D", sensor: "#22c55e" },
    blue: { primary: "#2563EB", secondary: "#1d4ed8", tertiary: "#1e40af", sensor: "#ef4444" },
    yellow: { primary: "#F7D02C", secondary: "#e5bd10", tertiary: "#d4a017", sensor: "#ef4444" },
    purple: { primary: "#9333EA", secondary: "#7e22ce", tertiary: "#6b21a8", sensor: "#22c55e" },
  };
  return colors[theme];
};

// Main Pokedex Device Frame - Responsive with Theme Support
const PokedexFrame = memo(function PokedexFrame({
  children,
  search,
  type,
  generation,
  setSearch,
  setType,
  onGenerationChange,
  viewMode,
  setViewMode,
  currentPage,
  totalPages,
  onPageChange,
  theme,
  setTheme,
  filterWaveActive,
  onSensorClick,
}: {
  children: React.ReactNode;
  search: string;
  type: PokemonType | "all";
  generation: number | "all";
  setSearch: (value: string) => void;
  setType: (type: PokemonType | "all") => void;
  onGenerationChange: (generation: number | "all") => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  theme: PokedexTheme;
  setTheme: (theme: PokedexTheme) => void;
  filterWaveActive: boolean;
  onSensorClick: () => void;
}) {
  const themeColors = getThemeColors(theme);
  const [prevPage, setPrevPage] = useState(currentPage);
  const [pageChanged, setPageChanged] = useState(false);

  // Detect page change for animation
  useEffect(() => {
    if (prevPage !== currentPage) {
      setPageChanged(true);
      setPrevPage(currentPage);
      setTimeout(() => setPageChanged(false), 500);
    }
  }, [currentPage, prevPage]);

  const handlePageChange = (page: number) => {
    onPageChange(page);
  };

  return (
    <div className="min-h-screen py-2 sm:py-3 md:py-3 lg:py-8 px-2 sm:px-4 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
      <div className="relative w-full max-w-6xl xl:max-w-7xl">
        {/* Easter Egg Effects Overlay */}
        <EasterEggEffects
          activeEffect={usePokedexStore.getState().activeEasterEgg}
          onComplete={() => usePokedexStore.getState().clearEasterEgg()}
        />

        {/* Main Pokedex Body - Themed clamshell design */}
        <div
          className="relative rounded-2xl sm:rounded-3xl p-1 shell-themed"
          style={{
            background: `linear-gradient(145deg, ${themeColors.primary} 0%, ${themeColors.secondary} 50%, ${themeColors.tertiary} 100%)`,
            boxShadow: `
              0 10px 30px rgba(0,0,0,0.5),
              inset 0 2px 4px rgba(255,255,255,0.2),
              inset 0 -2px 4px rgba(0,0,0,0.3)
            `,
          }}
        >
          {/* Top Curve Highlight */}
          <div
            className="absolute top-0 left-4 right-4 sm:left-8 sm:right-8 h-2 rounded-t-full"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)" }}
          />

          {/* Main Inner Container */}
          <div
            className="rounded-2xl sm:rounded-3xl p-1.5 sm:p-2 md:p-2 lg:p-6"
            style={{
              background: "linear-gradient(180deg, #1a1a1a 0%, #0d0d0d 100%)",
              border: "3px solid #333",
            }}
          >
            <div className="flex flex-col lg:flex-row gap-2 sm:gap-2 md:gap-2 lg:gap-6">
              {/* LEFT PANEL - Controls */}
              <div className="flex flex-col gap-1.5 sm:gap-1.5 md:gap-1.5 lg:gap-4 lg:w-72 xl:w-80">
                {/* Sensor + Title */}
                <div className="flex items-center gap-2 lg:gap-3">
                  {/* Camera/Sensor with click easter egg - smaller on tablet */}
                  <button
                    onClick={onSensorClick}
                    className="flex-shrink-0"
                  >
                    <div
                      className="boot-sensor rounded-full flex items-center justify-center transition-transform active:scale-95"
                      style={{
                        width: "36px",
                        height: "36px",
                        background: `linear-gradient(145deg, ${themeColors.sensor} 0%, ${themeColors.sensor}dd 50%, ${themeColors.sensor}aa 100%)`,
                        boxShadow: `
                          0 0 20px ${themeColors.sensor}80,
                          inset 0 2px 8px rgba(255,255,255,0.3),
                          inset 0 -2px 8px rgba(0,0,0,0.3)
                        `,
                        border: `3px solid ${themeColors.sensor === "#22c55e" ? "#15803d" : themeColors.sensor === "#ef4444" ? "#b91c1c" : "#15803d"}`,
                      }}
                    >
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-blue-500/30 animate-pulse" />
                    </div>
                  </button>
                  {/* Small indicator lights */}
                  <div className="hidden lg:flex gap-1.5 mt-2 justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                  </div>
                </div>

                {/* Title Screen */}
                <div
                  className="rounded-lg p-1 sm:p-1.5 lg:p-2.5 text-center"
                  style={{
                    background: "linear-gradient(180deg, #3B4CCA 0%, #2563EB 100%)",
                    border: "3px solid #1d4ed8",
                    boxShadow: "inset 0 2px 8px rgba(0,0,0,0.3)",
                  }}
                >
                  <h1
                    className="text-white font-bold tracking-wider"
                    style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "10px" }}
                  >
                    POKÉDEX
                  </h1>
                </div>

                {/* FILTERS PANEL - Centered on tablet */}
                <div
                  className="rounded-lg p-1 sm:p-1.5 lg:p-3 relative sm:mx-4 lg:mx-0"
                  style={{
                    background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)",
                    border: "2px solid #444",
                  }}
                >
                  {/* Filter wave animation */}
                  {filterWaveActive && <div className="filter-wave-indicator" />}

                  <div className="flex flex-col sm:flex-row lg:flex-col gap-2 relative z-10">
                    {/* Search - Full width on tablet, centered */}
                    <div className="relative sm:flex-1">
                      <input
                        type="text"
                        placeholder="SEARCH..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full px-3 py-2 rounded text-xs font-bold"
                        style={{
                          background: "#0a0a0a",
                          color: "#9BBC0F",
                          border: "2px solid #333",
                          fontFamily: '"Press Start 2P", cursive',
                          fontSize: "8px",
                        }}
                      />
                    </div>

                    {/* Filter Row - Type + Gen - Side by side on tablet */}
                    <div className="flex gap-2 sm:gap-3 lg:gap-2 sm:flex-1">
                      <div className="flex-1 relative">
                        <CustomSelect
                          value={type}
                          onChange={(value) => setType(value as PokemonType | "all")}
                          options={TYPE_OPTIONS}
                          className="flex-1"
                          style={{
                            fontFamily: '"Press Start 2P", cursive',
                            fontSize: "8px",
                          }}
                        />
                        {/* Type glow effect */}
                        {type !== "all" && (
                          <div
                            className="absolute inset-0 rounded pointer-events-none type-active"
                            style={{ "--type-color": TYPE_COLORS[type]?.glow } as React.CSSProperties}
                          />
                        )}
                      </div>
                      <div className="flex-1 relative">
                        <CustomSelect
                          value={String(generation)}
                          onChange={(value) =>
                            onGenerationChange(value === "all" ? "all" : Number(value))
                          }
                          options={GENERATION_OPTIONS}
                          className="flex-1"
                          style={{
                            fontFamily: '"Press Start 2P", cursive',
                            fontSize: "8px",
                          }}
                        />
                        {/* Generation silhouette */}
                        {generation !== "all" && (
                          <div
                            className="gen-silhouette pointer-events-none"
                            style={{ fontSize: "24px" }}
                          >
                            {GENERATION_EMOJIS[String(generation)]}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* TABLET: View Toggle - Left side (sm to lg) */}
                <div className="hidden sm:flex lg:hidden gap-1.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`flex-1 px-2 py-2 rounded font-bold transition-all ${viewMode === "grid"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "8px" }}
                  >
                    GRID
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`flex-1 px-2 py-2 rounded font-bold transition-all ${viewMode === "list"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "8px" }}
                  >
                    LIST
                  </button>
                </div>

                {/* TABLET: Compact D-Pad + A/B Buttons - Centered (sm to lg) */}
                <div className="hidden sm:flex lg:hidden gap-3 justify-center items-center">
                  {/* Compact D-Pad */}
                  <div
                    className="rounded-lg p-2"
                    style={{
                      background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)",
                      border: "2px solid #444",
                    }}
                  >
                    <div className="relative w-20 h-20">
                      {/* D-Pad Base */}
                      <div
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full"
                        style={{ background: "#1a1a1a", boxShadow: "inset 0 2px 6px rgba(0,0,0,0.6)" }}
                      />
                      {/* Up */}
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`dpad-btn absolute top-0 left-1/2 -translate-x-1/2 w-6 h-7 rounded-t disabled:opacity-30 transition-all ${pageChanged && currentPage < prevPage ? "dpad-active-up" : ""}`}
                        style={{
                          background: currentPage === 1 ? "#333" : "#222",
                          boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.6)",
                          border: "2px solid #444",
                          borderBottom: "none",
                        }}
                      >
                        <ChevronLeft className="w-3 h-3 mx-auto rotate-90" />
                      </button>
                      {/* Down */}
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`dpad-btn absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-7 rounded-b disabled:opacity-30 transition-all ${pageChanged && currentPage > prevPage ? "dpad-active-down" : ""}`}
                        style={{
                          background: currentPage === totalPages ? "#333" : "#222",
                          boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5)",
                          border: "2px solid #444",
                          borderTop: "none",
                        }}
                      >
                        <ChevronLeft className="w-3 h-3 mx-auto -rotate-90" />
                      </button>
                      {/* Left */}
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`dpad-btn absolute left-0 top-1/2 -translate-y-1/2 w-7 h-6 rounded-l disabled:opacity-30 transition-all ${pageChanged && currentPage < prevPage ? "dpad-active-left" : ""}`}
                        style={{
                          background: currentPage === 1 ? "#333" : "#222",
                          boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.5)",
                          border: "2px solid #444",
                          borderRight: "none",
                        }}
                      >
                        <ChevronLeft className="w-3 h-3 mx-auto" />
                      </button>
                      {/* Right */}
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`dpad-btn absolute right-0 top-1/2 -translate-y-1/2 w-7 h-6 rounded-r disabled:opacity-30 transition-all ${pageChanged && currentPage > prevPage ? "dpad-active-right" : ""}`}
                        style={{
                          background: currentPage === totalPages ? "#333" : "#222",
                          boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.5)",
                          border: "2px solid #444",
                          borderLeft: "none",
                        }}
                      >
                        <ChevronLeft className="w-3 h-3 mx-auto rotate-180" />
                      </button>
                    </div>
                  </div>

                  {/* Page indicator */}
                  <div className="text-center">
                    <span
                      className={`text-xs font-bold ${pageChanged ? "slot-scroll" : ""}`}
                      style={{ fontFamily: '"Press Start 2P", cursive', color: "#9BBC0F", fontSize: "9px" }}
                    >
                      {currentPage}/{totalPages}
                    </span>
                  </div>

                  {/* Compact A/B Buttons - Horizontal */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlePageChange(1)}
                      className="w-11 h-11 rounded-full font-bold flex flex-col items-center justify-center"
                      style={{
                        background: "linear-gradient(145deg, #ef4444, #dc2626)",
                        boxShadow: "0 3px 0 #991b1b, 0 4px 8px rgba(0,0,0,0.4)",
                        fontFamily: '"Press Start 2P", cursive',
                        fontSize: "9px",
                        color: "#fff",
                      }}
                    >
                      <span>A</span>
                    </button>
                    <button
                      onClick={() => handlePageChange(totalPages)}
                      className="w-11 h-11 rounded-full font-bold flex flex-col items-center justify-center"
                      style={{
                        background: "linear-gradient(145deg, #3b82f6, #2563eb)",
                        boxShadow: "0 3px 0 #1d4ed8, 0 4px 8px rgba(0,0,0,0.4)",
                        fontFamily: '"Press Start 2P", cursive',
                        fontSize: "9px",
                        color: "#fff",
                      }}
                    >
                      <span>B</span>
                    </button>
                  </div>
                </div>

                {/* Spacer to push D-pad and controls to the bottom on desktop */}
                <div className="hidden lg:flex-1 lg:block" />

                {/* DESKTOP: Full size D-PAD (lg+ only) */}
                <div
                  className="hidden lg:flex flex-col items-center rounded-lg p-3 mx-auto"
                  style={{
                    background: "linear-gradient(180deg, #2a2a2a 0%, #1a1a1a 100%)",
                    border: "2px solid #444",
                    width: "100%",
                  }}
                >
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32">
                    {/* D-Pad Base */}
                    <div
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full"
                      style={{ background: "#1a1a1a", boxShadow: "inset 0 3px 8px rgba(0,0,0,0.6)" }}
                    />
                    {/* Up */}
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`dpad-btn absolute top-0 left-1/2 -translate-x-1/2 w-10 h-11 rounded-t-lg disabled:opacity-30 transition-all ${pageChanged && currentPage < prevPage ? "dpad-active-up" : ""
                        }`}
                      style={{
                        background: currentPage === 1 ? "#333" : "#222",
                        boxShadow: "inset 0 -3px 6px rgba(0,0,0,0.6), inset 0 2px 4px rgba(255,255,255,0.05)",
                        border: "3px solid #444",
                        borderBottom: "none",
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 mx-auto rotate-90" />
                    </button>
                    {/* Down */}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`dpad-btn absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-11 rounded-b-lg disabled:opacity-30 transition-all ${pageChanged && currentPage > prevPage ? "dpad-active-down" : ""
                        }`}
                      style={{
                        background: currentPage === totalPages ? "#333" : "#222",
                        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.5), inset 0 -2px 4px rgba(255,255,255,0.05)",
                        border: "3px solid #444",
                        borderTop: "none",
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 mx-auto -rotate-90" />
                    </button>
                    {/* Left */}
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className={`dpad-btn absolute left-0 top-1/2 -translate-y-1/2 w-11 h-10 rounded-l-lg disabled:opacity-30 transition-all ${pageChanged && currentPage < prevPage ? "dpad-active-left" : ""
                        }`}
                      style={{
                        background: currentPage === 1 ? "#333" : "#222",
                        boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.05)",
                        border: "3px solid #444",
                        borderRight: "none",
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 mx-auto" />
                    </button>
                    {/* Right */}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className={`dpad-btn absolute right-0 top-1/2 -translate-y-1/2 w-11 h-10 rounded-r-lg disabled:opacity-30 transition-all ${pageChanged && currentPage > prevPage ? "dpad-active-right" : ""
                        }`}
                      style={{
                        background: currentPage === totalPages ? "#333" : "#222",
                        boxShadow: "inset 0 -2px 4px rgba(0,0,0,0.5), inset 0 2px 4px rgba(255,255,255,0.05)",
                        border: "3px solid #444",
                        borderLeft: "none",
                      }}
                    >
                      <ChevronLeft className="w-5 h-5 mx-auto rotate-180" />
                    </button>
                  </div>

                  {/* Page indicator with slot scroll animation */}
                  <div className="text-center mt-3">
                    <span
                      className={`text-xs font-bold ${pageChanged ? "slot-scroll" : ""}`}
                      style={{ fontFamily: '"Press Start 2P", cursive', color: "#9BBC0F", fontSize: "10px" }}
                    >
                      {currentPage}/{totalPages}
                    </span>
                  </div>
                </div>

                {/* DESKTOP: BIG ACTION BUTTONS (lg+ only) */}
                <div className="hidden lg:flex gap-4 justify-center">
                  <button
                    onClick={() => handlePageChange(1)}
                    className="action-btn w-16 h-16 rounded-full font-bold transition-all flex flex-col items-center justify-center"
                    style={{
                      background: "linear-gradient(145deg, #ef4444, #dc2626)",
                      boxShadow: "0 6px 0 #991b1b, 0 8px 14px rgba(0,0,0,0.4)",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  >
                    <span>A</span>
                    <span className="text-[8px] font-normal opacity-70">FIRST</span>
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className="action-btn w-16 h-16 rounded-full font-bold transition-all flex flex-col items-center justify-center"
                    style={{
                      background: "linear-gradient(145deg, #3b82f6, #2563eb)",
                      boxShadow: "0 6px 0 #1d4ed8, 0 8px 14px rgba(0,0,0,0.4)",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  >
                    <span>B</span>
                    <span className="text-[8px] font-normal opacity-70">LAST</span>
                  </button>
                </div>

                {/* Theme Selector - Hide on tablet, show on desktop */}
                <div className="hidden lg:block">
                  <ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
                </div>

                {/* View Toggle - Desktop only */}
                <div className="hidden lg:flex gap-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${viewMode === "grid"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "10px" }}
                  >
                    GRID
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`flex-1 py-3 rounded-lg font-bold transition-all ${viewMode === "list"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "10px" }}
                  >
                    LIST
                  </button>
                </div>
              </div>

              {/* RIGHT PANEL - Main Display Screen */}
              <div className="flex-1">
                {/* Mobile View Toggle - Above screen for phone */}
                <div className="flex sm:hidden gap-2 mb-2">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`flex-1 py-2 rounded-lg font-bold text-[8px] transition-all ${viewMode === "grid"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive' }}
                  >
                    GRID
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`flex-1 py-2 rounded-lg font-bold text-[8px] transition-all ${viewMode === "list"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      }`}
                    style={{ fontFamily: '"Press Start 2P", cursive' }}
                  >
                    LIST
                  </button>
                </div>

                <div
                  className="rounded-xl p-1"
                  style={{
                    background: "linear-gradient(180deg, #444 0%, #222 100%)",
                    boxShadow: "inset 0 4px 20px rgba(0,0,0,0.5)",
                  }}
                >
                  <div
                    className="rounded-lg p-1.5 sm:p-2 md:p-2 lg:p-3 min-h-[180px] sm:min-h-[220px] md:min-h-[250px] lg:min-h-[400px] relative screen-curve"
                    style={{
                      background: "linear-gradient(180deg, #9BBC0F 0%, #8bac0f 50%, #306230 100%)",
                      boxShadow: "inset 0 4px 20px rgba(0,0,0,0.3)",
                    }}
                  >
                    {/* Screen Effects */}
                    <div className="crt-vignette" />
                    <div
                      className="absolute inset-0 pointer-events-none rounded-lg"
                      style={{
                        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
                      }}
                    />

                    {/* Pikachu thunder effect on screen */}
                    {search.toLowerCase().includes("pikachu") && (
                      <div className="absolute inset-0 thunder-flash pointer-events-none rounded-lg" />
                    )}

                    {children}
                  </div>
                </div>

                {/* Mobile Navigation */}
                <div className="flex sm:hidden items-center justify-between gap-2 mt-3 px-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex-1 py-2 rounded-lg font-bold disabled:opacity-30 transition-all"
                    style={{
                      background: currentPage === 1 ? "#333" : "#DC2626",
                      color: "#fff",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "8px",
                      boxShadow: "0 2px 0 #991B1B",
                    }}
                  >
                    PREV
                  </button>
                  <span
                    className={`px-3 py-2 rounded-lg ${pageChanged ? "slot-scroll" : ""}`}
                    style={{
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "8px",
                      color: "#1a3d1a",
                      background: "rgba(255,255,255,0.3)",
                    }}
                  >
                    {currentPage}/{totalPages}
                  </span>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="flex-1 py-2 rounded-lg font-bold disabled:opacity-30 transition-all"
                    style={{
                      background: currentPage === totalPages ? "#333" : "#DC2626",
                      color: "#fff",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "8px",
                      boxShadow: "0 2px 0 #991B1B",
                    }}
                  >
                    NEXT
                  </button>
                </div>

                {/* Mobile A/B Buttons */}
                <div className="flex sm:hidden items-center justify-center gap-4 mt-2 px-2">
                  <button
                    onClick={() => handlePageChange(1)}
                    className="w-14 h-14 rounded-full font-bold flex flex-col items-center justify-center"
                    style={{
                      background: "linear-gradient(145deg, #ef4444, #dc2626)",
                      boxShadow: "0 4px 0 #991b1b, 0 5px 10px rgba(0,0,0,0.4)",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "10px",
                      color: "#fff",
                    }}
                  >
                    <span>A</span>
                    <span className="text-[6px] font-normal opacity-70">FIRST</span>
                  </button>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className="w-14 h-14 rounded-full font-bold flex flex-col items-center justify-center"
                    style={{
                      background: "linear-gradient(145deg, #3b82f6, #2563eb)",
                      boxShadow: "0 4px 0 #1d4ed8, 0 5px 10px rgba(0,0,0,0.4)",
                      fontFamily: '"Press Start 2P", cursive',
                      fontSize: "10px",
                      color: "#fff",
                    }}
                  >
                    <span>B</span>
                    <span className="text-[6px] font-normal opacity-70">LAST</span>
                  </button>
                </div>

              </div>
            </div>

            {/* Bottom Status Bar */}
            <div
              className="mt-3 sm:mt-4 rounded-lg p-2 sm:p-3 flex flex-col sm:flex-row justify-between items-center gap-2"
              style={{
                background: "linear-gradient(90deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%)",
                border: "2px solid #444",
              }}
            >
              <div className="flex items-center gap-2 sm:gap-4">
                <div
                  className="w-2 h-2 sm:w-3 sm:h-3 rounded-full animate-pulse"
                  style={{ background: "#22c55e" }}
                />
                <span
                  className="text-[8px] sm:text-xs"
                  style={{ fontFamily: '"Press Start 2P", cursive', color: "#666" }}
                >
                  SYSTEM READY
                </span>
              </div>
              <span
                className="text-[8px] sm:text-xs"
                style={{ fontFamily: '"Press Start 2P", cursive', color: "#666" }}
              >
                © 1996-2026
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// Grid Pokemon Card with 3D hover effects
const GridPokemonCard = memo(function GridPokemonCard({
  pokemon,
  shinyMode,
}: {
  pokemon: PokemonListItem;
  shinyMode: boolean;
}) {
  const [selected, setSelected] = useState(false);
  const primaryType = pokemon.types[0] ?? "normal";

  // Use the proper hook for stats fetching - no state mutation
  const { statsSummary, physicalInfo, isLoading: isLoadingStats } = usePokemonStats(pokemon.id);

  const hasStats = statsSummary !== undefined;
  const hasPhysicalInfo = physicalInfo !== undefined;

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div
        className={`bg-white/10 rounded-lg p-1.5 sm:p-2 lg:p-3 hover:bg-white/20 transition-all cursor-pointer h-full flex flex-col border-2 border-white/20 pokemon-card-3d ${selected ? "pokemon-card-selected" : ""
          }`}
        onClick={() => {
          setSelected(true);
          setTimeout(() => setSelected(false), 500);
        }}
      >
        {/* Shiny sparkle effect */}
        {shinyMode && (
          <div className="absolute top-1 right-1">
            <span className="shiny-sparkle" style={{ animationDelay: "0s" }} />
            <span className="shiny-sparkle" style={{ animationDelay: "0.3s", left: "20px" }} />
          </div>
        )}

        {/* Sprite */}
        <div className="flex-shrink-0 flex items-center justify-center h-12 sm:h-14 lg:h-16">
          {pokemon.sprite ? (
            <img
              src={pokemon.sprite}
              alt={pokemon.name}
              className="h-full object-contain"
              loading="lazy"
            />
          ) : (
            <div className="text-2xl sm:text-3xl text-gray-600">?</div>
          )}
        </div>

        {/* Name */}
        <p className="text-[10px] sm:text-xs lg:text-sm font-bold text-gray-900 truncate text-center leading-tight">
          {cleanPokemonName(pokemon.name)}
        </p>

        {/* ID */}
        <p className="text-[10px] sm:text-xs lg:text-sm font-mono text-gray-800 text-center font-semibold">
          #{String(pokemon.id).padStart(3, "0")}
        </p>

        {/* Types */}
        <div className="flex flex-wrap justify-center gap-0.5 sm:gap-1 mt-1">
          {pokemon.types.map((type) => {
            const typeConfig = TYPE_CONFIG[type as PokemonType];
            return (
              <span
                key={type}
                className="text-[8px] sm:text-[10px] lg:text-xs font-bold px-1 sm:px-1.5 lg:px-2 py-0.5 rounded type-badge-glow"
                style={{ background: typeConfig.bg, color: typeConfig.text }}
              >
                {type}
              </span>
            );
          })}
        </div>

        {/* Generation */}
        <p className="text-[8px] sm:text-[10px] lg:text-xs font-semibold text-gray-700 text-center mt-1">
          Gen {pokemon.generation}
        </p>

        {/* Stat Preview - Progressive enhancement for grid */}
        {hasStats && !isLoadingStats && (
          <div className="mt-1.5 pt-1.5 border-t border-white/10">
            <StatPreview
              stats={statsSummary}
              viewMode="grid"
            />
          </div>
        )}

        {/* Physical Info - Compact for grid */}
        {hasPhysicalInfo && !isLoadingStats && (
          <div className="mt-1">
            <PhysicalBadge physicalInfo={physicalInfo} viewMode="grid" primaryType={primaryType} />
          </div>
        )}
      </div>
    </Link>
  );
});

// List Pokemon Item
const ListPokemonItem = memo(function ListPokemonItem({
  pokemon,
  shinyMode,
}: {
  pokemon: PokemonListItem;
  shinyMode: boolean;
}) {
  const primaryType = pokemon.types[0] ?? "normal";

  // Use the proper hook for stats fetching - no state mutation
  const { statsSummary, physicalInfo, isLoading: isLoadingStats } = usePokemonStats(pokemon.id);

  const hasStats = statsSummary !== undefined;
  const hasPhysicalInfo = physicalInfo !== undefined;

  return (
    <Link href={`/pokemon/${pokemon.id}`}>
      <div className="flex flex-col gap-1 sm:gap-1.5 p-2 sm:p-2.5 rounded bg-white/10 hover:bg-white/20 transition-all border border-white/20 pokemon-card-3d">
        {/* Shiny sparkle */}
        {shinyMode && (
          <div className="absolute top-1 right-1">
            <span className="shiny-sparkle" style={{ animationDelay: "0s" }} />
          </div>
        )}

        {/* Top row: Number, Sprite, Name, Types, Generation */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Number */}
          <span
            className="text-[10px] sm:text-xs font-bold w-10 sm:w-14 text-center flex-shrink-0"
            style={{ fontFamily: '"Press Start 2P", cursive', color: "#1a3d1a" }}
          >
            #{String(pokemon.id).padStart(3, "0")}
          </span>

          {/* Sprite */}
          <div className="relative h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
            {pokemon.sprite ? (
              <img
                src={pokemon.sprite}
                alt={pokemon.name}
                className="object-contain"
                loading="lazy"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-gray-600 text-sm">
                ?
              </div>
            )}
          </div>

          {/* Name */}
          <span className="flex-1 font-bold text-gray-900 text-xs sm:text-sm truncate">
            {cleanPokemonName(pokemon.name)}
          </span>

          {/* Types */}
          <div className="flex gap-0.5 sm:gap-1 flex-shrink-0">
            {pokemon.types.map((type) => {
              const typeConfig = TYPE_CONFIG[type as PokemonType];
              return (
                <span
                  key={type}
                  className="text-[8px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded type-badge-glow"
                  style={{ background: typeConfig.bg, color: typeConfig.text }}
                >
                  {type}
                </span>
              );
            })}
          </div>

          {/* Generation */}
          <span className="text-[8px] sm:text-[10px] font-semibold px-1.5 sm:px-2 py-0.5 bg-white/30 rounded text-gray-800 flex-shrink-0">
            G{pokemon.generation}
          </span>
        </div>

        {/* Bottom row: Stats and Physical Info - only when loaded */}
        {(hasStats || hasPhysicalInfo) && !isLoadingStats && (
          <div className="flex items-center gap-2 sm:gap-3 pl-12 sm:pl-14 flex-wrap">
            {/* Stat Preview for list view */}
            {hasStats && (
              <div className="flex-1 min-w-[120px]">
                <StatPreview
                  stats={statsSummary}
                  viewMode="list"
                />
              </div>
            )}

            {/* Physical Info for list view */}
            {hasPhysicalInfo && (
              <PhysicalBadge physicalInfo={physicalInfo} viewMode="list" primaryType={primaryType} />
            )}
          </div>
        )}
      </div>
    </Link>
  );
});

export function PokemonGrid() {
  const {
    search,
    type,
    generation,
    currentPage,
    viewMode,
    theme,
    setSearch,
    setType,
    setGeneration,
    setCurrentPage,
    setViewMode,
    syncFromUrl,
    setTheme,
    triggerEasterEgg,
  } = usePokedexStore();

  // Easter eggs hook
  const { shinyMode, handleSensorClick } = useEasterEggs(
    search,
    triggerEasterEgg
  );

  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [showLoading, setShowLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [statsReady, setStatsReady] = useState(false);
  const isInitialMount = useRef(true);
  const hasLoadedFromStorage = useRef(false);
  const screenInitialized = useRef(false);

  // Batch stats hook for pre-fetching
  const { fetchBatch, areAllReady, isFetching: isFetchingStats } = usePokemonStatsBatch();

  // Fetch Pokemon data with progressive loading
  const {
    data: pokemonList,
    isLoading,
    error
  } = usePokemonList({
    enabled: true,
  });

  // Track if initial load is complete
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  useEffect(() => {
    const handleResize = () => {
      const newItemsPerPage = getItemsPerPage();
      setItemsPerPage(newItemsPerPage);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Set mounted state after client-side hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Initial URL sync and screen wake-up
  useEffect(() => {
    syncFromUrl();
    isInitialMount.current = false;
    hasLoadedFromStorage.current = true;

    // Trigger screen wake-up animation
    if (!screenInitialized.current) {
      screenInitialized.current = true;
      const screen = document.querySelector(".screen-curve");
      if (screen) {
        screen.classList.add("screen-wake-up");
      }
    }
  }, [syncFromUrl]);

  const filteredPokemon = useMemo(() => {
    if (!pokemonList) return [];

    const searchMatchIds = new Set<number>();
    const evolutionFamilyIds = new Set<number>();

    if (search) {
      const searchLower = search.toLowerCase();
      pokemonList.forEach((pokemon) => {
        if (pokemon.name.toLowerCase().includes(searchLower)) {
          searchMatchIds.add(pokemon.id);
          pokemon.evolutionFamily.forEach((id: string | number) => evolutionFamilyIds.add(Number(id)));
        }
      });
    }

    return pokemonList.filter((pokemon) => {
      if (type !== "all" && !pokemon.types.includes(type as PokemonType)) {
        return false;
      }
      if (generation !== "all" && pokemon.generation !== generation) {
        return false;
      }
      if (search) {
        const directMatch = pokemon.name.toLowerCase().includes(search.toLowerCase());
        const evolutionMatch = evolutionFamilyIds.has(pokemon.id);
        if (!directMatch && !evolutionMatch) {
          return false;
        }
      }
      return true;
    });
  }, [pokemonList, search, type, generation]);

  const totalPages = Math.ceil(filteredPokemon.length / itemsPerPage);
  const paginatedPokemon = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPokemon.slice(start, start + itemsPerPage);
  }, [filteredPokemon, currentPage, itemsPerPage]);

  // Crossfade state for smooth page transitions
  const [previousPokemon, setPreviousPokemon] = useState<typeof paginatedPokemon>([]);
  const [isCrossfading, setIsCrossfading] = useState(false);
  const [displayPokemon, setDisplayPokemon] = useState<typeof paginatedPokemon>([]);

  // Trigger crossfade when page changes
  useEffect(() => {
    if (previousPokemon.length > 0 && previousPokemon[0]?.id !== paginatedPokemon[0]?.id) {
      // Start crossfade - new Pokemon fade in while old ones stay visible
      setIsCrossfading(true);
      setDisplayPokemon(paginatedPokemon);

      // After crossfade completes, update previous and reset state
      const timer = setTimeout(() => {
        setPreviousPokemon(paginatedPokemon);
        setIsCrossfading(false);
      }, 300); // Full crossfade duration

      return () => clearTimeout(timer);
    } else if (previousPokemon.length === 0) {
      setPreviousPokemon(paginatedPokemon);
      setDisplayPokemon(paginatedPokemon);
    } else {
      setDisplayPokemon(paginatedPokemon);
    }
  }, [paginatedPokemon, previousPokemon]);

  // Get IDs of Pokemon to fetch stats for
  const visiblePokemonIds = useMemo(() => {
    return paginatedPokemon.map((p) => p.id);
  }, [paginatedPokemon]);

  // Batch fetch stats when visible Pokemon change
  useEffect(() => {
    if (mounted && visiblePokemonIds.length > 0 && !isLoading) {
      setStatsReady(false);
      fetchBatch(visiblePokemonIds);
    }
  }, [visiblePokemonIds, mounted, isLoading, fetchBatch]);

  // Check if stats are ready
  useEffect(() => {
    if (mounted && visiblePokemonIds.length > 0 && !isLoading && !isFetchingStats) {
      const ready = areAllReady(visiblePokemonIds);
      setStatsReady(ready);
      // Mark initial load as complete once stats are ready first time
      if (ready && !initialLoadComplete) {
        setInitialLoadComplete(true);
      }
    }
  }, [mounted, visiblePokemonIds, isLoading, isFetchingStats, areAllReady, initialLoadComplete]);

  // Page bounds checking
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages, setCurrentPage]);

  // Filter change detection
  const prevFiltersRef = useRef({ search, type, generation });
  useEffect(() => {
    if (isInitialMount.current || !hasLoadedFromStorage.current) {
      prevFiltersRef.current = { search, type, generation };
      return;
    }

    const filtersChanged =
      prevFiltersRef.current.search !== search ||
      prevFiltersRef.current.type !== type ||
      prevFiltersRef.current.generation !== generation;

    if (filtersChanged) {
      prevFiltersRef.current = { search, type, generation };
      setCurrentPage(1);
    }
  }, [search, type, generation, setCurrentPage]);

  const startIdx = filteredPokemon.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endIdx = Math.min(currentPage * itemsPerPage, filteredPokemon.length);

  return (
    <PokedexFrame
      search={search}
      type={type}
      generation={generation}
      setSearch={setSearch}
      setType={setType}
      onGenerationChange={setGeneration}
      viewMode={viewMode}
      setViewMode={setViewMode}
      currentPage={currentPage}
      totalPages={totalPages}
      onPageChange={setCurrentPage}
      theme={theme}
      setTheme={setTheme}
      filterWaveActive={false}
      onSensorClick={handleSensorClick}
    >
      {/* Loading State - only show on initial load, not page changes */}
      {mounted && showLoading && !initialLoadComplete && (isLoading || !statsReady) && (
        <LoadingSequence
          onComplete={() => setShowLoading(false)}
          dataReady={!isLoading && statsReady}
        />
      )}

      {/* Error State */}
      {error && (
        <div className="py-12 sm:py-16 lg:py-20 text-center">
          <p className="text-red-800 font-bold text-xs sm:text-sm">DATA ERROR</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filteredPokemon.length === 0 && pokemonList && pokemonList.length > 0 && (
        <EmptyState searchQuery={search} onRetry={() => setSearch("")} />
      )}

      {/* Pokemon Display - show immediately after initial load, even if stats aren't ready yet */}
      {!isLoading && !error && filteredPokemon.length > 0 && initialLoadComplete && (
        <div className="relative">
          {/* Results Counter */}
          <div className="mb-2 sm:mb-3 text-center">
            <p
              className="text-[10px] sm:text-xs font-bold"
              style={{ fontFamily: '"Press Start 2P", cursive', color: "#1a3d1a" }}
            >
              {startIdx}-{endIdx} / {filteredPokemon.length}
            </p>
          </div>

          {viewMode === "grid" ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
              {Array.from({ length: itemsPerPage }).map((_, index) => {
                const pokemon = displayPokemon[index];
                const prevPokemon = isCrossfading ? previousPokemon[index] : null;
                const showCrossfadeOut = isCrossfading && prevPokemon && prevPokemon.id !== pokemon?.id;

                return (
                  <div key={`${currentPage}-${index}`} className="relative h-[240px] sm:h-[260px]">
                    {/* Previous page Pokemon - fading out */}
                    {showCrossfadeOut && prevPokemon && (
                      <div className="absolute inset-0 pokemon-card-crossfade-out">
                        <GridPokemonCard pokemon={prevPokemon} shinyMode={shinyMode} />
                      </div>
                    )}
                    {/* Current page Pokemon - always rendered */}
                    <div className={showCrossfadeOut ? "pokemon-card-crossfade-in" : "h-full"}>
                      {pokemon ? (
                        <GridPokemonCard pokemon={pokemon} shinyMode={shinyMode} />
                      ) : (
                        <div className="bg-white/5 rounded-lg p-2 h-full border-2 border-white/10" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5 sm:space-y-2">
              {Array.from({ length: itemsPerPage }).map((_, index) => {
                const pokemon = displayPokemon[index];
                const prevPokemon = isCrossfading ? previousPokemon[index] : null;
                const showCrossfadeOut = isCrossfading && prevPokemon && prevPokemon.id !== pokemon?.id;

                return (
                  <div key={`${currentPage}-${index}`} className="relative h-[100px]">
                    {/* Previous page Pokemon - fading out */}
                    {showCrossfadeOut && prevPokemon && (
                      <div className="absolute inset-0 pokemon-card-crossfade-out">
                        <ListPokemonItem pokemon={prevPokemon} shinyMode={shinyMode} />
                      </div>
                    )}
                    {/* Current page Pokemon - always rendered */}
                    <div className={showCrossfadeOut ? "pokemon-card-crossfade-in" : "h-full"}>
                      {pokemon ? (
                        <ListPokemonItem pokemon={pokemon} shinyMode={shinyMode} />
                      ) : (
                        <div className="bg-white/5 rounded-lg p-3 h-full border-2 border-white/10" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Page Navigation Hints */}
          {totalPages > 1 && (
            <div className="hidden sm:mt-4 sm:flex sm:justify-center sm:gap-4 text-xs">
              <span
                style={{ fontFamily: '"Press Start 2P", cursive', color: "#1a3d1a", fontSize: "8px" }}
              >
                USE D-PAD
              </span>
              <span
                style={{ fontFamily: '"Press Start 2P", cursive', color: "#1a3d1a", fontSize: "8px" }}
              >
                A=FIRST B=LAST
              </span>
            </div>
          )}
        </div>
      )}
    </PokedexFrame>
  );
}
