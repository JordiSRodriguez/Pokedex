// PokéAPI Type Definitions

export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "electric"
  | "grass"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "dark"
  | "steel"
  | "fairy";

export type Generation =
  | "generation-i"
  | "generation-ii"
  | "generation-iii"
  | "generation-iv"
  | "generation-v"
  | "generation-vi"
  | "generation-vii"
  | "generation-viii"
  | "generation-ix";

export interface NamedAPIResource {
  name: string;
  url: string;
}

export interface APIResource {
  url: string;
}

export interface PokemonSprite {
  front_default: string | null;
  front_shiny: string | null;
  back_default: string | null;
  back_shiny: string | null;
}

export interface OtherSprites {
  "official-artwork": {
    front_default: string | null;
    front_shiny: string | null;
  };
}

export interface Sprites {
  front_default: string | null;
  front_shiny: string | null;
  back_default: string | null;
  back_shiny: string | null;
  other: OtherSprites;
}

export interface TypeSlot {
  slot: number;
  type: NamedAPIResource;
}

export interface AbilitySlot {
  slot: number;
  is_hidden: boolean;
  ability: NamedAPIResource;
}

export interface Stat {
  base_stat: number;
  effort: number;
  stat: NamedAPIResource;
}

export interface Pokemon {
  id: number;
  name: string;
  order: number;
  sprites: Sprites;
  types: TypeSlot[];
  abilities: AbilitySlot[];
  stats: Stat[];
  height: number;
  weight: number;
  species: NamedAPIResource;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedAPIResource[];
}

export interface PokemonSpecies {
  id: number;
  name: string;
  generation: NamedAPIResource;
  evolution_chain: APIResource;
  flavor_text_entries: FlavorTextEntry[];
}

export interface FlavorTextEntry {
  flavor_text: string;
  language: NamedAPIResource;
  version: NamedAPIResource;
}

export interface EvolutionChain {
  id: number;
  chain: ChainLink;
}

// Flattened evolution chain item for rendering
export interface EvolutionChainItem {
  name: string;
  url: string;
  id: number;
}

export interface ChainLink {
  species: NamedAPIResource;
  is_baby: boolean;
  evolution_details: EvolutionDetail[];
  evolves_to: ChainLink[];
}

export interface EvolutionDetail {
  trigger: NamedAPIResource;
  min_level: number | null;
  item: NamedAPIResource | null;
  held_item: NamedAPIResource | null;
  known_move: NamedAPIResource | null;
  known_move_type: NamedAPIResource | null;
  location: NamedAPIResource | null;
  min_affection: number | null;
  min_beauty: number | null;
  min_happiness: number | null;
  min_damage_taken: number | null;
  overhead_rain: boolean;
  party_species: NamedAPIResource | null;
  party_type: NamedAPIResource | null;
  relative_physical_stats: number | null;
  time_of_day: string;
  trade_species: NamedAPIResource | null;
  turn_upside_down: boolean;
}

export interface Type {
  id: number;
  name: PokemonType;
  pokemon: TypePokemon[];
}

export interface TypePokemon {
  slot: number;
  pokemon: NamedAPIResource;
}

// Extended types for our app

export interface PokemonStatsSummary {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
  total: number;
}

export interface PokemonPhysicalInfo {
  height: number; // in decimeters
  weight: number; // in hectograms
  abilities: Array<{ name: string; isHidden: boolean }>;
}

export interface PokemonListItem {
  id: number;
  name: string;
  url: string;
  types: PokemonType[];
  generation: number;
  sprite: string | null;
  evolutionFamily: number[]; // IDs of all related pokemon in evolution chain
  // Extended data (lazy-loaded)
  statsSummary?: PokemonStatsSummary;
  physicalInfo?: PokemonPhysicalInfo;
}

export interface PokemonDetail {
  pokemon: Pokemon;
  species: PokemonSpecies;
  evolutionChain: EvolutionChainItem[];
  generation: number;
}

export const POKEMON_TYPE_COLORS: Record<PokemonType, string> = {
  normal: "#A8A878",
  fire: "#F08030",
  water: "#6890F0",
  electric: "#F8D030",
  grass: "#78C850",
  ice: "#98D8D8",
  fighting: "#C03028",
  poison: "#A040A0",
  ground: "#E0C068",
  flying: "#A890F0",
  psychic: "#F85888",
  bug: "#A8B820",
  rock: "#B8A038",
  ghost: "#705898",
  dragon: "#7038F8",
  dark: "#705848",
  steel: "#B8B8D0",
  fairy: "#EE99AC",
};

// Comprehensive type configuration for all UI needs
// Consolidates TYPE_COLORS from pokemon-card.tsx, pokemon-grid.tsx, and stat-preview.tsx
export const TYPE_CONFIG: Record<PokemonType, {
  bg: string;
  text: string;
  border: string;
  glow: string;
  gradient: string;
}> = {
  normal: {
    bg: "#A8A77A",
    text: "#FFFFFF",
    border: "#8A8A5E",
    glow: "rgba(168, 167, 122, 0.4)",
    gradient: "linear-gradient(135deg, #A8A77A, #8A8A5E)",
  },
  fire: {
    bg: "#EE8130",
    text: "#FFFFFF",
    border: "#C66A28",
    glow: "rgba(238, 129, 48, 0.4)",
    gradient: "linear-gradient(135deg, #EE8130, #C66A28)",
  },
  water: {
    bg: "#6390F0",
    text: "#FFFFFF",
    border: "#4A76C0",
    glow: "rgba(99, 144, 240, 0.4)",
    gradient: "linear-gradient(135deg, #6390F0, #4A76C0)",
  },
  electric: {
    bg: "#F7D02C",
    text: "#212121",
    border: "#D4A824",
    glow: "rgba(247, 208, 44, 0.4)",
    gradient: "linear-gradient(135deg, #F7D02C, #D4A824)",
  },
  grass: {
    bg: "#7AC74C",
    text: "#FFFFFF",
    border: "#5CA93A",
    glow: "rgba(122, 199, 76, 0.4)",
    gradient: "linear-gradient(135deg, #7AC74C, #5CA93A)",
  },
  ice: {
    bg: "#96D9D6",
    text: "#212121",
    border: "#74B8B6",
    glow: "rgba(150, 217, 214, 0.4)",
    gradient: "linear-gradient(135deg, #96D9D6, #74B8B6)",
  },
  fighting: {
    bg: "#C22E28",
    text: "#FFFFFF",
    border: "#9E2424",
    glow: "rgba(194, 46, 40, 0.4)",
    gradient: "linear-gradient(135deg, #C22E28, #9E2424)",
  },
  poison: {
    bg: "#A33EA1",
    text: "#FFFFFF",
    border: "#813281",
    glow: "rgba(163, 62, 161, 0.4)",
    gradient: "linear-gradient(135deg, #A33EA1, #813281)",
  },
  ground: {
    bg: "#E2BF65",
    text: "#212121",
    border: "#C5A14D",
    glow: "rgba(226, 191, 101, 0.4)",
    gradient: "linear-gradient(135deg, #E2BF65, #C5A14D)",
  },
  flying: {
    bg: "#A98FF3",
    text: "#FFFFFF",
    border: "#846FD4",
    glow: "rgba(169, 143, 243, 0.4)",
    gradient: "linear-gradient(135deg, #A98FF3, #846FD4)",
  },
  psychic: {
    bg: "#F95587",
    text: "#FFFFFF",
    border: "#D64569",
    glow: "rgba(249, 85, 135, 0.4)",
    gradient: "linear-gradient(135deg, #F95587, #D64569)",
  },
  bug: {
    bg: "#A6B91A",
    text: "#FFFFFF",
    border: "#859316",
    glow: "rgba(166, 185, 26, 0.4)",
    gradient: "linear-gradient(135deg, #A6B91A, #859316)",
  },
  rock: {
    bg: "#B6A136",
    text: "#FFFFFF",
    border: "#91802B",
    glow: "rgba(182, 161, 54, 0.4)",
    gradient: "linear-gradient(135deg, #B6A136, #91802B)",
  },
  ghost: {
    bg: "#735797",
    text: "#FFFFFF",
    border: "#5C467A",
    glow: "rgba(115, 87, 151, 0.4)",
    gradient: "linear-gradient(135deg, #735797, #5C467A)",
  },
  dragon: {
    bg: "#6F35FC",
    text: "#FFFFFF",
    border: "#5A2BC4",
    glow: "rgba(111, 53, 252, 0.4)",
    gradient: "linear-gradient(135deg, #6F35FC, #5A2BC4)",
  },
  dark: {
    bg: "#705746",
    text: "#FFFFFF",
    border: "#5A4637",
    glow: "rgba(112, 87, 70, 0.4)",
    gradient: "linear-gradient(135deg, #705746, #5A4637)",
  },
  steel: {
    bg: "#B7B7CE",
    text: "#212121",
    border: "#9A9AAA",
    glow: "rgba(183, 183, 206, 0.4)",
    gradient: "linear-gradient(135deg, #B7B7CE, #9A9AAA)",
  },
  fairy: {
    bg: "#D685AD",
    text: "#FFFFFF",
    border: "#AF698E",
    glow: "rgba(214, 133, 173, 0.4)",
    gradient: "linear-gradient(135deg, #D685AD, #AF698E)",
  },
};

// Stat colors for stat bars
export const STAT_COLORS: Record<string, string> = {
  hp: "#FF6B6B",
  attack: "#FB923C",
  defense: "#FBBF24",
  "special-attack": "#60A5FA",
  "special-defense": "#34D399",
  speed: "#A78BFA",
};

// Stat rating thresholds and colors
export const STAT_RATING_THRESHOLDS = {
  outstanding: 600,
  excellent: 550,
  good: 500,
  above_average: 450,
  average: 400,
};

export const STAT_RATING_COLORS: Record<string, string> = {
  "S+": "#F59E0B",
  S: "#F59E0B",
  A: "#8B5CF6",
  B: "#3B82F6",
  C: "#6B7280",
  D: "#9CA3AF",
};

export const GENERATION_RANGES: Record<number, [number, number]> = {
  1: [1, 151],
  2: [152, 251],
  3: [252, 386],
  4: [387, 493],
  5: [494, 649],
  6: [650, 721],
  7: [722, 809],
  8: [810, 905],
  9: [906, 1025],
};

export function getGenerationById(id: number): number {
  for (const [gen, [min, max]] of Object.entries(GENERATION_RANGES)) {
    if (id >= min && id <= max) {
      return Number(gen);
    }
  }
  return 1;
}

// Pokedex Theme Types
export type PokedexTheme = "red" | "blue" | "yellow" | "purple";

export const THEME_COLORS: Record<PokedexTheme, { primary: string; secondary: string; tertiary: string; sensor: string }> = {
  red: {
    primary: "#DC2626",
    secondary: "#991B1B",
    tertiary: "#7F1D1D",
    sensor: "#22c55e",
  },
  blue: {
    primary: "#2563EB",
    secondary: "#1d4ed8",
    tertiary: "#1e40af",
    sensor: "#ef4444",
  },
  yellow: {
    primary: "#F7D02C",
    secondary: "#e5bd10",
    tertiary: "#d4a017",
    sensor: "#ef4444",
  },
  purple: {
    primary: "#9333EA",
    secondary: "#7e22ce",
    tertiary: "#6b21a8",
    sensor: "#22c55e",
  },
};
