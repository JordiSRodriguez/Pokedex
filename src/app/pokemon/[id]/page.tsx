import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Shield, Sword, Sparkles, Star } from "lucide-react";
import { EvolutionChain } from "~/components/pokemon/evolution-chain";
import { PokemonImageWithShiny } from "~/components/pokemon/pokemon-image-shiny";
import { TYPE_CONFIG, STAT_COLORS, STAT_RATING_COLORS, STAT_RATING_THRESHOLDS, type PokemonType } from "~/lib/types";
import { cleanPokemonName } from "~/lib/utils";

interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  color: string;
}

function StatBar({ label, value, max = 255, color }: StatBarProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-bold w-12 text-gray-600 uppercase tracking-wide">
        {label}
      </span>
      <div className="flex-1 h-4 rounded-full overflow-hidden bg-gray-100 shadow-inner">
        <div
          className="h-full rounded-full transition-all duration-500 relative"
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${color} 0%, ${color} 100%)`,
            boxShadow: `0 0 10px ${color}66`,
          }}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.8) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)" }}
          />
        </div>
      </div>
      <span
        className="text-sm font-bold w-10 text-right text-gray-800"
        style={{ fontFamily: "'Press Start 2P', cursive" }}
      >
        {value}
      </span>
    </div>
  );
}

// Format height from decimeters to metric
function formatHeight(decimeters: number): string {
  const meters = decimeters * 0.1;
  if (meters < 1) {
    return `${Math.round(meters * 100)}cm`;
  }
  return `${meters.toFixed(1)}m`;
}

// Format weight from hectograms to metric
function formatWeight(hectograms: number): string {
  const kg = hectograms * 0.1;
  if (kg >= 100) return `${Math.round(kg)}kg`;
  if (kg >= 10) return `${kg.toFixed(1)}kg`;
  return `${kg.toFixed(1)}kg`;
}

// Get overall rating from total stats
function getOverallRating(total: number): { tier: string; color: string } {
  if (total >= STAT_RATING_THRESHOLDS.outstanding) return { tier: "S+", color: STAT_RATING_COLORS["S+"] || "#F59E0B" };
  if (total >= STAT_RATING_THRESHOLDS.excellent) return { tier: "S", color: STAT_RATING_COLORS["S"] || "#F59E0B" };
  if (total >= STAT_RATING_THRESHOLDS.good) return { tier: "A", color: STAT_RATING_COLORS["A"] || "#8B5CF6" };
  if (total >= STAT_RATING_THRESHOLDS.above_average) return { tier: "B", color: STAT_RATING_COLORS["B"] || "#3B82F6" };
  if (total >= STAT_RATING_THRESHOLDS.average) return { tier: "C", color: STAT_RATING_COLORS["C"] || "#6B7280" };
  return { tier: "D", color: STAT_RATING_COLORS["D"] || "#9CA3AF" };
}

async function getPokemonDetail(id: string) {
  const { fetchPokemonDetail } = await import("~/lib/api/pokemon");
  return fetchPokemonDetail(id);
}

async function PokemonDetailContent({ id }: { id: string }) {
  const detail = await getPokemonDetail(id);
  const { pokemon, evolutionChain, generation } = detail;
  const primaryType = (pokemon.types[0]?.type.name ?? "normal") as PokemonType;
  const typeConfig = TYPE_CONFIG[primaryType];

  // Calculate stats for rating
  const totalStats = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
  const rating = getOverallRating(totalStats);

  // Format abilities
  const abilities = pokemon.abilities.map((a) => ({
    name: a.ability.name.replace(/-/g, " ").toUpperCase(),
    isHidden: a.is_hidden,
  }));

  const mainAbilities = abilities.filter((a) => !a.isHidden);
  const hasHiddenAbility = abilities.some((a) => a.isHidden);

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      {/* Header - Pokemon Type Gradient */}
      <div
        className="relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${typeConfig.bg} 0%, ${typeConfig.border} 100%)`,
        }}
      >
        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 30% 40%, white 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
          }} />
        </div>

        <div className="max-w-4xl mx-auto px-4 pt-6 pb-20 relative">
          <Link href="/">
            <button
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-white/90 mb-4 transition-all hover:bg-white/25 hover:scale-105"
              style={{
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(8px)",
                border: "1.5px solid rgba(255,255,255,0.3)",
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-sm">Back</span>
            </button>
          </Link>

          <div className="flex flex-col md:flex-row items-center gap-10">
            {/* Pokemon Image with Shiny Toggle */}
            <PokemonImageWithShiny
              pokemon={pokemon}
              typeConfig={typeConfig}
            />

            {/* Info Section */}
            <div className="text-center md:text-left flex-1">
              {/* ID Badge */}
              <div className="inline-block mb-3">
                <span
                  className="px-3 py-1 rounded-lg text-xs font-bold tracking-wider"
                  style={{
                    fontFamily: "'Press Start 2P', cursive",
                    background: "rgba(0,0,0,0.2)",
                    color: "rgba(255,255,255,0.9)",
                    border: "1px solid rgba(255,255,255,0.2)",
                  }}
                >
                  #{String(pokemon.id).padStart(3, "0")}
                </span>
              </div>

              {/* Name */}
              <h1
                className="font-black text-white text-4xl md:text-6xl mb-4 tracking-tight"
                style={{
                  textShadow: "0 4px 12px rgba(0,0,0,0.3)",
                }}
              >
                {cleanPokemonName(pokemon.name)}
              </h1>

              {/* Types */}
              <div className="flex flex-wrap gap-2 justify-center md:justify-start mb-5">
                {pokemon.types.map((t) => {
                  const tc = TYPE_CONFIG[t.type.name as PokemonType] || TYPE_CONFIG.normal;
                  return (
                    <span
                      key={t.type.name}
                      className="px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg"
                      style={{
                        background: `linear-gradient(135deg, ${tc.bg} 0%, ${tc.border} 100%)`,
                        color: tc.text,
                        border: "2px solid rgba(255,255,255,0.3)",
                        boxShadow: `0 4px 12px ${tc.glow || "rgba(0,0,0,0.2)"}`,
                      }}
                    >
                      {t.type.name}
                    </span>
                  );
                })}
              </div>

              {/* Stats Summary Row */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                {/* Overall Rating Badge */}
                <div
                  className="px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                  style={{
                    background: "rgba(0,0,0,0.25)",
                    color: "#FFFFFF",
                    border: "1.5px solid rgba(255,255,255,0.3)",
                  }}
                >
                  <span className="opacity-80">Total:</span>{" "}
                  <span className="ml-1">{totalStats}</span>
                </div>

                {/* Rank Badge */}
                <div
                  className="px-4 py-2 rounded-full text-sm font-bold shadow-lg"
                  style={{
                    background: `linear-gradient(135deg, ${rating.color} 0%, ${rating.color}cc 100%)`,
                    color: "#FFFFFF",
                    border: "1.5px solid rgba(255,255,255,0.4)",
                    boxShadow: `0 4px 12px ${rating.color}66`,
                  }}
                >
                  {rating.tier} Rank
                </div>

                {/* Generation Badge */}
                <div
                  className="px-4 py-2 rounded-full text-sm font-semibold shadow-lg"
                  style={{
                    background: "rgba(255,255,255,0.2)",
                    color: "white",
                    border: "1.5px solid rgba(255,255,255,0.3)",
                  }}
                >
                  Gen {generation}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative bottom curve */}
        <div className="absolute -bottom-1 left-0 right-0">
          <svg viewBox="0 0 1440 80" className="w-full" style={{ fill: "#F1F5F9" }}>
            <path d="M0,64 C360,30 720,30 1080,50 C1260,60 1380,70 1440,80 L1440,80 L0,80 Z" />
          </svg>
        </div>
      </div>

      {/* Content Cards */}
      <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
        <div className="grid gap-4">
          {/* Stats Card */}
          <Card
            title="BASE STATS"
            titleBg={typeConfig.bg}
            border={typeConfig.border}
          >
            <div className="space-y-3">
              {pokemon.stats.map((stat) => (
                <StatBar
                  key={stat.stat.name}
                  label={stat.stat.name.toUpperCase().replace("SPECIAL-", "SP.").replace("ATTACK", "ATK").replace("DEFENSE", "DEF")}
                  value={stat.base_stat}
                  color={STAT_COLORS[stat.stat.name] ?? "#60A5FA"}
                />
              ))}
              <div className="pt-4 mt-2 border-t-2 border-gray-100 flex justify-between items-center">
                <span className="font-bold text-gray-500 text-sm uppercase tracking-wide">Total Stats</span>
                <span
                  className="text-lg font-bold px-3 py-1 rounded-lg"
                  style={{
                    fontFamily: "'Press Start 2P', cursive",
                    background: `${typeConfig.bg}20`,
                    color: typeConfig.border,
                  }}
                >
                  {totalStats}
                </span>
              </div>
            </div>
          </Card>

          {/* Abilities & Physical Row */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Abilities Card */}
            <Card
              title="ABILITIES"
              titleBg="#9333EA"
              border="#7E22CE"
            >
              <div className="space-y-2">
                {mainAbilities.map((ability, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 border-2 border-slate-200"
                  >
                    <div
                      className="p-2 rounded-lg"
                      style={{ background: `${typeConfig.bg}30` }}
                    >
                      <Sparkles className="h-4 w-4" style={{ color: typeConfig.border }} />
                    </div>
                    <span className="font-bold text-sm text-gray-800 uppercase tracking-wide">
                      {ability.name}
                    </span>
                  </div>
                ))}
                {hasHiddenAbility && (
                  <div
                    className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-purple-50 to-purple-100 border-2 border-purple-200"
                  >
                    <div className="p-2 rounded-lg bg-purple-500">
                      <Star className="h-4 w-4 text-white fill-current" />
                    </div>
                    <span className="font-bold text-sm text-purple-800 uppercase tracking-wide">
                      Hidden Ability
                    </span>
                  </div>
                )}
              </div>
            </Card>

            {/* Physical Card */}
            <Card
              title="PHYSICAL INFO"
              titleBg="#10B981"
              border="#059669"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200">
                  <Shield className="h-7 w-7 mx-auto mb-2 text-emerald-600" />
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Height</p>
                  <p
                    className="text-lg font-black"
                    style={{
                      fontFamily: "'Press Start 2P', cursive",
                      color: "#059669",
                    }}
                  >
                    {formatHeight(pokemon.height)}
                  </p>
                </div>
                <div className="text-center p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-slate-200">
                  <Sword className="h-7 w-7 mx-auto mb-2 text-orange-600" />
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Weight</p>
                  <p
                    className="text-lg font-black"
                    style={{
                      fontFamily: "'Press Start 2P', cursive",
                      color: "#EA580C",
                    }}
                  >
                    {formatWeight(pokemon.weight)}
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Evolution Card */}
          <Card
            title="EVOLUTION CHAIN"
            titleBg="#F59E0B"
            border="#D97706"
          >
            <div className="p-2">
              <EvolutionChain
                evolutionChain={evolutionChain}
                currentPokemonId={pokemon.id}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// Reusable Card Component
interface CardProps {
  title: string;
  titleBg: string;
  border: string;
  children: React.ReactNode;
}

function Card({ title, titleBg, border, children }: CardProps) {
  return (
    <div className="rounded-2xl overflow-hidden shadow-xl bg-white border-2" style={{ borderColor: border }}>
      <div
        className="px-5 py-3 relative overflow-hidden"
        style={{ background: `linear-gradient(90deg, ${titleBg} 0%, ${border} 100%)` }}
      >
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: "repeating-linear-gradient(90deg, transparent 0%, transparent 8px, rgba(255,255,255,0.3) 8px, transparent 16px)",
          }} />
        </div>
        <h2
          className="font-black text-white relative z-10 text-sm tracking-wider"
          style={{ fontFamily: "'Press Start 2P', cursive" }}
        >
          {title}
        </h2>
      </div>
      <div className="p-5">
        {children}
      </div>
    </div>
  );
}

export default async function PokemonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100">
          <div className="pokeball-loader" />
          <p
            className="mt-6 text-sm font-semibold"
            style={{
              color: "#64748B",
              fontFamily: "'Press Start 2P', cursive",
              letterSpacing: "1px",
            }}
          >
            LOADING...
          </p>
        </div>
      }
    >
      <PokemonDetailContent id={id} />
    </Suspense>
  );
}
