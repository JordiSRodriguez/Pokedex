"use client";

import { useEffect, useRef, useState } from "react";

// Konami code: Up, Up, Down, Down, Left, Right, Left, Right, B, A
const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "KeyB",
  "KeyA",
];

export function useEasterEggs(searchQuery: string, onTriggerEffect?: (effect: string) => void) {
  const [konamiPosition, setKonamiPosition] = useState(0);
  const [sensorClickCount, setSensorClickCount] = useState(0);
  const [shinyMode, setShinyMode] = useState(false);
  const [triggeredEffects, setTriggeredEffects] = useState<Set<string>>(new Set());
  const sensorClickTimeout = useRef<NodeJS.Timeout | undefined>(undefined);
  const lastSearchQuery = useRef("");

  // Check for special search queries
  useEffect(() => {
    if (searchQuery !== lastSearchQuery.current) {
      const query = searchQuery.toLowerCase().trim();

      // MissingNo Easter Egg
      if (query.includes("missingno") || query.includes("missing no")) {
        if (!triggeredEffects.has("missingno")) {
          onTriggerEffect?.("missingno");
          setTriggeredEffects((prev) => new Set(prev).add("missingno"));
        }
      }

      // Pikachu Easter Egg
      else if (query.includes("pikachu")) {
        if (!triggeredEffects.has("pikachu")) {
          onTriggerEffect?.("thunder");
          setTriggeredEffects((prev) => new Set(prev).add("pikachu"));
          // Reset after delay to allow re-triggering
          setTimeout(() => {
            setTriggeredEffects((prev) => {
              const next = new Set(prev);
              next.delete("pikachu");
              return next;
            });
          }, 5000);
        }
      }

      // Mew Easter Egg
      else if (query.includes("mew")) {
        if (!triggeredEffects.has("mew")) {
          onTriggerEffect?.("sparkles");
          setTriggeredEffects((prev) => new Set(prev).add("mew"));
        }
      }

      // Mewtwo Easter Egg
      else if (query.includes("mewtwo")) {
        if (!triggeredEffects.has("mewtwo")) {
          onTriggerEffect?.("psychic");
          setTriggeredEffects((prev) => new Set(prev).add("mewtwo"));
        }
      }

      // Ditto Easter Egg
      else if (query.includes("ditto")) {
        if (!triggeredEffects.has("ditto")) {
          onTriggerEffect?.("transform");
          setTriggeredEffects((prev) => new Set(prev).add("ditto"));
        }
      }

      lastSearchQuery.current = searchQuery;
    }
  }, [searchQuery, onTriggerEffect, triggeredEffects]);

  // Konami Code Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === KONAMI_CODE[konamiPosition]) {
        const newPosition = konamiPosition + 1;
        setKonamiPosition(newPosition);

        if (newPosition === KONAMI_CODE.length) {
          // Konami code complete!
          setShinyMode(true);
          onTriggerEffect?.("konami");
          setKonamiPosition(0);

          // Turn off shiny mode after 10 seconds
          setTimeout(() => setShinyMode(false), 10000);
        }
      } else {
        setKonamiPosition(0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [konamiPosition, onTriggerEffect]);

  // Sensor click handler (for triple-click easter egg)
  const handleSensorClick = () => {
    setSensorClickCount((prev) => prev + 1);

    // Clear previous timeout
    if (sensorClickTimeout.current) {
      clearTimeout(sensorClickTimeout.current);
    }

    // Check for triple click within 1 second
    sensorClickTimeout.current = setTimeout(() => {
      if (sensorClickCount >= 2) {
        // Triple click detected!
        onTriggerEffect?.("sensor-triple");
        setSensorClickCount(0);
      } else {
        setSensorClickCount(0);
      }
    }, 1000);
  };

  return {
    shinyMode,
    handleSensorClick,
    triggeredEffects,
    isMissingNo: searchQuery.toLowerCase().includes("missingno") ||
                searchQuery.toLowerCase().includes("missing no"),
    isPikachu: searchQuery.toLowerCase().includes("pikachu"),
  };
}

// Easter Egg Visual Effects Component
interface EasterEggEffectsProps {
  activeEffect: string | null;
  onComplete?: () => void;
}

export function EasterEggEffects({ activeEffect, onComplete }: EasterEggEffectsProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    if (activeEffect === "konami" || activeEffect === "sparkles") {
      // Generate sparkle particles
      const newParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: i * 50,
      }));
      setParticles(newParticles);

      // Clear after animation
      const timer = setTimeout(() => {
        setParticles([]);
        onComplete?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [activeEffect, onComplete]);

  if (!activeEffect) return null;

  // Shiny Sparkles Effect (Konami code / Mew)
  if (activeEffect === "konami" || activeEffect === "sparkles") {
    return (
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="shiny-sparkle"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}ms`,
            }}
          />
        ))}
        <div className="sparkles-burst" />
        <div
          className="fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg"
          style={{
            fontFamily: '"Press Start 2P", cursive',
            fontSize: "10px",
            background: "rgba(255, 215, 0, 0.9)",
            color: "#000",
            boxShadow: "0 0 20px rgba(255, 215, 0, 0.5)",
            animation: "stage-fade-in 0.5s ease-out",
          }}
        >
          {activeEffect === "konami" ? "🌟 SHINY MODE ACTIVATED! 🌟" : "✨ MEW APPEARS! ✨"}
        </div>
      </div>
    );
  }

  // Thunder Flash (Pikachu)
  if (activeEffect === "thunder") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-50 thunder-flash"
        onAnimationEnd={() => onComplete?.()}
      >
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 text-6xl"
          style={{ animation: "sprite-bounce 0.5s ease-in-out 3" }}
        >
          ⚡
        </div>
      </div>
    );
  }

  // MissingNo Glitch
  if (activeEffect === "missingno") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
        style={{
          background: "rgba(0, 0, 0, 0.1)",
          animation: "glitch-skew 0.3s ease-in-out infinite",
        }}
      />
    );
  }

  // Psychic Effect (Mewtwo)
  if (activeEffect === "psychic") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-50"
        style={{
          background: "radial-gradient(circle at center, rgba(249, 85, 135, 0.2) 0%, transparent 70%)",
          animation: "type-global-glow 1s ease-in-out",
        }}
        onAnimationEnd={() => onComplete?.()}
      >
        <div
          className="absolute top-1/4 left-1/2 -translate-x-1/2 text-6xl"
          style={{ animation: "magnemite-float 2s ease-in-out infinite" }}
        >
          🔮
        </div>
      </div>
    );
  }

  // Transform Effect (Ditto)
  if (activeEffect === "transform") {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
        onAnimationEnd={() => onComplete?.()}
      >
        <div
          className="text-8xl"
          style={{
            animation: "sprite-bounce-elastic 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          🟣→✨
        </div>
      </div>
    );
  }

  return null;
}
