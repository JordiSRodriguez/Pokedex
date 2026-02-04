import type {
  Pokemon,
  PokemonListResponse,
  PokemonSpecies,
  EvolutionChain,
  PokemonListItem,
  PokemonDetail,
  Type,
  PokemonType,
  PokemonStatsSummary,
  PokemonPhysicalInfo,
} from "~/lib/types";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2";

// Generic fetch with error handling
async function fetchFromAPI<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${POKEAPI_BASE_URL}${endpoint}`);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

// Get list of all pokemon (paginated)
export async function fetchPokemonList(
  limit = 20,
  offset = 0,
): Promise<PokemonListResponse> {
  return fetchFromAPI<PokemonListResponse>(
    `/pokemon?limit=${limit}&offset=${offset}`,
  );
}

// Get all pokemon IDs and names (for complete list)
export async function fetchAllPokemonIds(): Promise<
  Array<{ name: string; url: string }>
> {
  // We need to fetch all pokemon - there are about 1025 as of 2025
  const result = await fetchFromAPI<PokemonListResponse>(
    "/pokemon?limit=1025&offset=0",
  );
  return result.results;
}

// Get single pokemon by id or name
export async function fetchPokemon(idOrName: string | number): Promise<Pokemon> {
  return fetchFromAPI<Pokemon>(`/pokemon/${idOrName}`);
}

// Get pokemon species data (contains generation and evolution chain url)
export async function fetchPokemonSpecies(
  idOrName: string | number,
): Promise<PokemonSpecies> {
  return fetchFromAPI<PokemonSpecies>(`/pokemon-species/${idOrName}`);
}

// Get evolution chain
export async function fetchEvolutionChain(
  id: number,
): Promise<EvolutionChain> {
  return fetchFromAPI<EvolutionChain>(`/evolution-chain/${id}`);
}

// Get type data (for filter dropdown)
export async function fetchType(typeName: string): Promise<Type> {
  return fetchFromAPI<Type>(`/type/${typeName}`);
}

// Get all types
export async function fetchAllTypes(): Promise<Type[]> {
  const response = await fetchFromAPI<{ results: Array<{ name: string; url: string }> }>(
    "/type",
  );
  // Fetch each type to get the id for sorting
  const types = await Promise.all(
    response.results.map((t) => fetchType(t.name)),
  );
  return types.sort((a, b) => a.id - b.id);
}

// Enhanced pokemon list item with types and generation
export async function enrichPokemonListItem(
  item: { name: string; url: string },
): Promise<PokemonListItem> {
  const url = item.url;
  const idMatch = url.match(/\/(\d+)\/$/);
  const id = idMatch ? Number(idMatch[1]) : 0;

  if (id === 0) {
    return {
      id,
      name: item.name,
      url: item.url,
      types: [],
      generation: 1,
      sprite: null,
      evolutionFamily: [],
    };
  }

  try {
    const pokemon = await fetchPokemon(id);
    const generation = pokemon.species.url.match(/\/generation\/(\d+)\//)
      ? Number(pokemon.species.url.match(/\/generation\/(\d+)\//)?.[1])
      : 1;

    return {
      id: pokemon.id,
      name: pokemon.name,
      url: item.url,
      types: pokemon.types.map((t) => t.type.name as PokemonType),
      generation,
      sprite: pokemon.sprites.other?.["official-artwork"]?.front_default ?? pokemon.sprites.front_default,
      evolutionFamily: [], // Will be filled later when we fetch evolution data
    };
  } catch (error) {
    console.error(`Error fetching pokemon ${id}:`, error);
    return {
      id,
      name: item.name,
      url: item.url,
      types: [],
      generation: 1,
      sprite: null,
      evolutionFamily: [],
    };
  }
}

// Get complete pokemon detail with evolution chain
export async function fetchPokemonDetail(
  idOrName: string | number,
): Promise<PokemonDetail> {
  const [pokemon, species] = await Promise.all([
    fetchPokemon(idOrName),
    fetchPokemonSpecies(idOrName),
  ]);

  // Extract evolution chain ID from URL
  const evolutionChainUrl = species.evolution_chain.url;
  const evolutionChainId = Number(evolutionChainUrl.match(/\/(\d+)\/$/)?.[1]);

  const evolutionChain = await fetchEvolutionChain(evolutionChainId);

  // Flatten evolution chain to array
  const flattenedChain = flattenEvolutionChain(evolutionChain.chain);

  // Get generation from species
  const generation = species.generation.url.match(/\/generation\/(\d+)\//)
    ? Number(species.generation.url.match(/\/generation\/(\d+)\//)?.[1])
    : 1;

  return {
    pokemon,
    species,
    evolutionChain: flattenedChain,
    generation,
  };
}

// Flatten evolution chain to array for easier rendering
export function flattenEvolutionChain(chain: {
  species: { name: string; url: string };
  evolves_to: unknown[];
}): Array<{
  name: string;
  url: string;
  id: number;
}> {
  const result: Array<{ name: string; url: string; id: number }> = [];

  function traverse(node: {
    species: { name: string; url: string };
    evolves_to: unknown[];
  }) {
    const idMatch = node.species.url.match(/\/(\d+)\/$/);
    const id = idMatch ? Number(idMatch[1]) : 0;

    result.push({
      name: node.species.name,
      url: node.species.url,
      id,
    });

    for (const evo of node.evolves_to as Array<{
      species: { name: string; url: string };
      evolves_to: unknown[];
    }>) {
      traverse(evo);
    }
  }

  traverse(chain);
  return result;
}

// Get all pokemon names in an evolution family
export function getEvolutionFamilyNames(chain: {
  species: { name: string; url: string };
  evolves_to: unknown[];
}): string[] {
  const names: string[] = [];

  function traverse(node: {
    species: { name: string; url: string };
    evolves_to: unknown[];
  }) {
    names.push(node.species.name);

    for (const evo of node.evolves_to as Array<{
      species: { name: string; url: string };
      evolves_to: unknown[];
    }>) {
      traverse(evo);
    }
  }

  traverse(chain);
  return names;
}

// Build evolution family lookup map for all pokemon
export async function buildEvolutionFamilyMap(): Promise<
  Record<string, string[]>
> {
  const map: Record<string, string[]> = {};

  // Fetch evolution chains - there are about 500 chains
  // We'll fetch them in batches
  const totalChains = 500; // Approximate number

  for (let i = 1; i <= totalChains; i++) {
    try {
      const chain = await fetchEvolutionChain(i);
      const familyNames = getEvolutionFamilyNames(chain.chain);

      // Add all pokemon in this family to the map
      for (const name of familyNames) {
        map[name] = familyNames;
      }
    } catch {
      // Some evolution chain IDs might not exist, skip them
      console.warn(`Failed to fetch evolution chain ${i}`);
    }
  }

  return map;
}

// Fetch stats summary and physical info for a single Pokemon
export async function fetchPokemonStatsSummary(
  idOrName: string | number,
): Promise<{ statsSummary: PokemonStatsSummary; physicalInfo: PokemonPhysicalInfo }> {
  const pokemon = await fetchPokemon(idOrName);

  // Parse stats into summary format
  const statsMap = new Map(
    pokemon.stats.map((s) => [s.stat.name, s.base_stat] as const),
  );

  const statsSummary: PokemonStatsSummary = {
    hp: statsMap.get("hp") ?? 0,
    attack: statsMap.get("attack") ?? 0,
    defense: statsMap.get("defense") ?? 0,
    specialAttack: statsMap.get("special-attack") ?? 0,
    specialDefense: statsMap.get("special-defense") ?? 0,
    speed: statsMap.get("speed") ?? 0,
    total: pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0),
  };

  const physicalInfo: PokemonPhysicalInfo = {
    height: pokemon.height, // decimeters
    weight: pokemon.weight, // hectograms
    abilities: pokemon.abilities.map((a) => ({
      name: a.ability.name,
      isHidden: a.is_hidden,
    })),
  };

  return { statsSummary, physicalInfo };
}
