import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Form suffixes to remove from Pokemon names for cleaner display
const FORM_SUFFIXES = [
  "-normal", "-attack", "-defense", "-speed",
  "-altered", "-origin",
  "-land", "-sky",
  "-incarnate", "-therian",
  "-red", "-blue", "-white", "-black", "-yellow", "-green",
  "-plant", "-sandy", "-trash", "-wash", "-heat", "-fan", "-frost", "-mow", "-douse",
  "-spring", "-summer", "-autumn", "-winter",
  "-aria", "-pirouette",
  "-school", "-solo",
  "-average", "-small", "-large", "-super",
  "-midday", "-midnight",
  "-sunshine", "-moonlight",
  "-disguised", "-busted",
  "-strike", "-blade", "-shield",
  "-percent", "-no", "bellossom-gigantamax",
  "-eternal", "-active", "-flower", "-apple",
  "-ice", "-shadow", "-hangry",
  "-roaming", "-curly", "-droopy", "-stretchy", "-bouncy", "-tea",
  "-zero", "-hero", "-full-belly",
  "-cries", "-family", "-baby", "-youngster",
  "-male", "-female",
  "-original-cap", "-partner-cap", "-starter-cap", "-world-cap", "-national-cap", "-kapu-coko",
  "-senior", "-phase-one", "-phase-two", "-phase-three",
  "-spotlight", "-may", "-us", "- jp", "-vlad", "-khai", "-english", "-french", "-german", "-japanese", "-korean", "-chinese",
  "-palafin", "-zero", "-hero", "-uncapped", "-supreme",
  "-bread", "-butter", "-chestnut", "-citrus", "-clover", "-cream", "-cube", "-diamond", "-double-dip", "-dough",
  "-flower", "-foil", "-grape", "-ham", "-heart", " kea", "-kiawe", "-lana", "-mallow", "-mallow",
  "-meowth", "-milk", "-mochi", "-nene", "-pepper", "-pie", "-pom-pom", "-pop", "-pudding",
  "-rock", "-roll", "-ruby", "-salt", "-sandwich", "-sauce", "-smoked", "-soda", "-sour",
  "-sugar", "-tart", "-triple", "-truffle", "-vanilla", "-walnut", "-yogurt",
];

export function cleanPokemonName(name: string): string {
  const lowerName = name.toLowerCase();

  // Special cases that need full name replacement (compound names, special characters)
  const specialCases: Record<string, string> = {
    "type-null": "Type: Null",
    "porygon-z": "Porygon-Z",
    "ho-oh": "Ho-Oh",
    "mime-jr": "Mime Jr.",
    "mr-mime": "Mr. Mime",
    "mr-rime": "Mr. Rime",
    "tapu-koko": "Tapu Koko",
    "tapu-lele": "Tapu Lele",
    "tapu-bulu": "Tapu Bulu",
    "tapu-fini": "Tapu Fini",
    "jangmo-o": "Jangmo-o",
    "hakamo-o": "Hakamo-o",
    "kommo-o": "Kommo-o",
    "ting-lu": "Ting-Lu",
    "chien-pao": "Chien-Pao",
    "wo-chieu": "Wo-Chien",
    "chi-yu": "Chi-Yu",
    "farigiraf": "Farigiraf",
    "flutter-mane": "Flutter Mane",
    "iron-treads": "Iron Treads",
    "iron-bundle": "Iron Bundle",
    "iron-hands": "Iron Hands",
    "iron-thorns": "Iron Thorns",
    "scream-tail": "Scream Tail",
    "brute-bonnet": "Brute Bonnet",
    "iron-valiant": "Iron Valiant",
    "great-tusk": "Great Tusk",
    "iron-moth": "Iron Moth",
    "iron-jugulis": "Iron Jugulis",
    "gouging-fire": "Gouging Fire",
    "raging-bolt": "Raging Bolt",
    "iron-boulder": "Iron Boulder",
    "iron-crown": "Iron Crown",
    "ogerpon": "Ogerpon",
    "okidogi": "Okidogi",
    "munkidori": "Munkidori",
    "fezandipiti": "Fezandipiti",
    "archaludon": "Archaludon",
    "hydrapple": "Hydrapple",
    "glimmora": "Glimmora",
    "rabsca": "Rabsca",
    "revavroom": "Revavroom",
    "cyclizar": "Cyclizar",
    "orthworm": "Orthworm",
    "slither-wing": "Slither Wing",
    "sandy-shocks": "Sandy Shocks",
    "walking-wake": "Walking Wake",
    "roaring-moon": "Roaring Moon",
    "gholdengo": "Gholdengo",
    "annihilape": "Annihilape",
    "kingambit": "Kingambit",
  };

  // Check special cases first
  if (specialCases[lowerName]) {
    return specialCases[lowerName];
  }

  // Remove form suffixes
  let cleanedName = name;
  for (const suffix of FORM_SUFFIXES) {
    if (lowerName.endsWith(suffix)) {
      cleanedName = name.slice(0, -suffix.length);
      break;
    }
  }

  // Capitalize the cleaned name
  const baseName = cleanedName.charAt(0).toUpperCase() + cleanedName.slice(1).toLowerCase();

  // Fix specific capitalization rules for certain base names
  const capitalizationFixes: Record<string, string> = {
    "deoxys": "Deoxys",
    "giratina": "Giratina",
    "shaymin": "Shaymin",
    "rotom": "Rotom",
    "pumpkaboo": "Pumpkaboo",
    "gourgeist": "Gourgeist",
    "meowstic": "Meowstic",
    "aegislash": "Aegislash",
    "zygarde": "Zygarde",
    "greninja": "Greninja",
    "wishiwashi": "Wishiwashi",
    "lycanroc": "Lycanroc",
    "minior": "Minior",
    "mimikyu": "Mimikyu",
    "necrozma": "Necrozma",
    "toxtricity": "Toxtricity",
    "eiscue": "Eiscue",
    "indeedee": "Indeedee",
    "morpeko": "Morpeko",
    "urshifu": "Urshifu",
    "basculegion": "Basculegion",
    "enamorus": "Enamorus",
    "keldeo": "Keldeo",
    "meloetta": "Meloetta",
    "kyurem": "Kyurem",
    "tornadus": "Tornadus",
    "thundurus": "Thundurus",
    "landorus": "Landorus",
    "calyrex": "Calyrex",
    "slowpoke": "Slowpoke",
    "slowbro": "Slowbro",
    "slowking": "Slowking",
    "silvally": "Silvally",
    "arceus": "Arceus",
    "vivillon": "Vivillon",
    "flabebe": "Flabébé",
    "floette": "Floette",
    "florges": "Florges",
    "furfrou": "Furfrou",
    "alcremie": "Alcremie",
    "polteageist": "Polteageist",
    "sinistcha": "Sinistcha",
    "poltchageist": "Poltchageist",
    "maushold": "Maushold",
    "tatsugiri": "Tatsugiri",
    "dudunsparce": "Dudunsparce",
    "palafin": "Palafin",
    "primeape": "Primeape",
    "clodsire": "Clodsire",
    "toxapex": "Toxapex",
    "toxicroak": "Toxicroak",
    "togetic": "Togetic",
    "togekiss": "Togekiss",
    "togepi": "Togepi",
  };

  return capitalizationFixes[baseName.toLowerCase()] || baseName;
}
