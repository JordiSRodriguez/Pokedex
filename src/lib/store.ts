import { create } from "zustand";
import type { PokemonType, PokedexTheme } from "./types";

interface PokedexState {
  search: string;
  type: PokemonType | "all";
  generation: number | "all";
  currentPage: number;
  viewMode: "grid" | "list";
  hasBootPlayed: boolean;
  theme: PokedexTheme;
  filterWaveActive: boolean;

  setSearch: (search: string) => void;
  setType: (type: PokemonType | "all") => void;
  setGeneration: (generation: number | "all") => void;
  setCurrentPage: (page: number) => void;
  setViewMode: (viewMode: "grid" | "list") => void;
  resetFilters: () => void;
  setHasBootPlayed: () => void;
  saveSession: () => void;
  setTheme: (theme: PokedexTheme) => void;

  // Animation triggers
  triggerDpadAnimation: (direction: "up" | "down" | "left" | "right") => void;
  triggerButtonAnimation: (button: "a" | "b") => void;
  triggerFilterWave: () => void;

  // Easter egg effects
  activeEasterEgg: string | null;
  triggerEasterEgg: (effect: string) => void;
  clearEasterEgg: () => void;

  // URL sync
  syncFromUrl: () => void;
  updateUrl: () => void;
}

// Load boot state from localStorage (persists across sessions)
const loadBootState = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem("pokedex-boot-played") === "true";
  } catch {
    return false;
  }
};

// Load filters from sessionStorage (persists only during current session)
const loadSessionFilters = () => {
  if (typeof window === "undefined") {
    return { search: "", type: "all" as const, generation: "all" as const, currentPage: 1, viewMode: "grid" as const, theme: "red" as const };
  }
  try {
    const sessionFilters = sessionStorage.getItem("pokedex-filters");
    if (sessionFilters) {
      const parsed = JSON.parse(sessionFilters);
      console.log("Loading from sessionStorage:", parsed);
      return parsed;
    }
  } catch {
    // Ignore errors
  }
  const defaults = { search: "", type: "all" as const, generation: "all" as const, currentPage: 1, viewMode: "grid" as const, theme: "red" as const };
  console.log("No sessionStorage found, using defaults:", defaults);
  return defaults;
};

// Load theme from localStorage (persists across sessions)
const loadTheme = (): PokedexTheme => {
  if (typeof window === "undefined") return "red";
  try {
    const saved = localStorage.getItem("pokedex-theme");
    if (saved && ["red", "blue", "yellow", "purple"].includes(saved)) {
      return saved as PokedexTheme;
    }
  } catch {
    // Ignore errors
  }
  return "red";
};

const sessionFilters = loadSessionFilters();
console.log("Initial sessionFilters:", sessionFilters);

// Animation state management
let dpadAnimationTimeout: NodeJS.Timeout | null = null;
let buttonAnimationTimeout: NodeJS.Timeout | null = null;
let filterWaveTimeout: NodeJS.Timeout | null = null;

export const usePokedexStore = create<PokedexState>((set, get) => ({
  search: sessionFilters.search,
  type: sessionFilters.type,
  generation: sessionFilters.generation,
  currentPage: sessionFilters.currentPage || 1,
  viewMode: sessionFilters.viewMode || "grid",
  hasBootPlayed: loadBootState(),
  theme: loadTheme(),
  filterWaveActive: false,
  activeEasterEgg: null,

  setSearch: (search) => {
    set({ search });
    get().saveSession();
    get().updateUrl();
  },

  setType: (type) => {
    set({ type });
    get().saveSession();
    get().updateUrl();
    get().triggerFilterWave();
  },

  setGeneration: (generation) => {
    set({ generation });
    get().saveSession();
    get().updateUrl();
    get().triggerFilterWave();
  },

  setCurrentPage: (currentPage) => {
    set({ currentPage });
    get().saveSession();
    get().updateUrl();
  },

  setViewMode: (viewMode) => {
    set({ viewMode });
    get().saveSession();
    get().updateUrl();
  },

  resetFilters: () => {
    set({ search: "", type: "all", generation: "all", currentPage: 1 });
    get().saveSession();
    get().updateUrl();
  },

  saveSession: () => {
    if (typeof window === "undefined") return;
    try {
      const { search, type, generation, currentPage, viewMode } = get();
      console.log("Saving to sessionStorage:", { search, type, generation, currentPage, viewMode });
      sessionStorage.setItem("pokedex-filters", JSON.stringify({ search, type, generation, currentPage, viewMode }));
    } catch {
      // Ignore sessionStorage errors
    }
  },

  setHasBootPlayed: () => {
    set({ hasBootPlayed: true });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("pokedex-boot-played", "true");
      } catch {
        // Ignore localStorage errors
      }
    }
  },

  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("pokedex-theme", theme);
      } catch {
        // Ignore localStorage errors
      }
    }
  },

  triggerDpadAnimation: (direction) => {
    set({ [`dpad_${direction}_active`]: true });
    if (dpadAnimationTimeout) clearTimeout(dpadAnimationTimeout);
    dpadAnimationTimeout = setTimeout(() => {
      set({ [`dpad_${direction}_active`]: false });
    }, 300);
  },

  triggerButtonAnimation: (button) => {
    set({ [`button_${button}_active`]: true });
    if (buttonAnimationTimeout) clearTimeout(buttonAnimationTimeout);
    buttonAnimationTimeout = setTimeout(() => {
      set({ [`button_${button}_active`]: false });
    }, 300);
  },

  triggerFilterWave: () => {
    set({ filterWaveActive: true });
    if (filterWaveTimeout) clearTimeout(filterWaveTimeout);
    filterWaveTimeout = setTimeout(() => {
      set({ filterWaveActive: false });
    }, 600);
  },

  triggerEasterEgg: (effect) => {
    set({ activeEasterEgg: effect });
  },

  clearEasterEgg: () => {
    set({ activeEasterEgg: null });
  },

  syncFromUrl: () => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    console.log("syncFromUrl called, URL params:", window.location.search);

    // Only sync from URL if there are actual params
    // Otherwise keep the sessionStorage values (for navigation back from detail pages)
    const hasRealParams = params.has("search") || params.has("type") || params.has("gen") || params.has("page") || params.has("view");

    if (!hasRealParams) {
      console.log("No URL params, keeping sessionStorage values");
      return; // Don't override sessionStorage state
    }

    const search = params.get("search") ?? "";
    const type = params.get("type") ?? "all";
    const generation = params.get("gen") ?? "all";
    const page = params.get("page");
    const view = params.get("view");

    console.log("Setting from URL:", { search, type, generation, currentPage: page ? Math.max(1, Number(page)) : 1, viewMode: view === "grid" || view === "list" ? view : null });

    set({
      search,
      type: (type === "all" || isValidType(type) ? type : "all") as
        | PokemonType
        | "all",
      generation: generation === "all" ? "all" : Number(generation),
      currentPage: page ? Math.max(1, Number(page)) : 1,
      viewMode: view === "grid" || view === "list" ? view : "grid",
    });
  },

  updateUrl: () => {
    if (typeof window === "undefined") return;

    const { search, type, generation, currentPage, viewMode } = get();
    const params = new URLSearchParams();

    if (search) params.set("search", search);
    if (type !== "all") params.set("type", type);
    if (generation !== "all") params.set("gen", String(generation));
    if (currentPage > 1) params.set("page", String(currentPage));
    if (viewMode !== "grid") params.set("view", viewMode); // Only add to URL if not default

    const newUrl = `${window.location.pathname}${
      params.toString() ? `?${params.toString()}` : ""
    }`;

    window.history.replaceState({}, "", newUrl);
  },
}));

function isValidType(value: string): value is PokemonType {
  return [
    "normal",
    "fire",
    "water",
    "electric",
    "grass",
    "ice",
    "fighting",
    "poison",
    "ground",
    "flying",
    "psychic",
    "bug",
    "rock",
    "ghost",
    "dragon",
    "dark",
    "steel",
    "fairy",
  ].includes(value);
}
