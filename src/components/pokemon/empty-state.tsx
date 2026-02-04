"use client";

import { useState, useEffect } from "react";

interface EmptyStateProps {
  searchQuery?: string;
  onRetry?: () => void;
}

const EMPTY_MESSAGES = [
  "NO POKEMON FOUND. EVEN ZUBAT IS CONFUSED.",
  "THE POKEMON YOU SEEK IS IN ANOTHER CASTLE.",
  "PROF. OAK HAS NO DATA ON THIS CREATURE.",
  "LIKE MAGICARP'S SPLASH, NOTHING APPEARED.",
  "THIS ISN'T THE POKEMON YOU'RE LOOKING FOR.",
  "EVEN A RATTATA COULDN'T FIND THIS.",
  "SEARCH FAILED. IT'S NOT VERY EFFECTIVE...",
];

export function EmptyState({ searchQuery = "", onRetry }: EmptyStateProps) {
  const [messageIndex, setMessageIndex] = useState(0);
  const [showDetective, setShowDetective] = useState(false);
  const [shakeIntensity, setShakeIntensity] = useState(0);

  // Special case for MissingNo
  const isMissingNo = searchQuery.toLowerCase().includes("missingno") ||
                      searchQuery.toLowerCase().includes("missing no");

  // Special case for empty search (shouldn't happen but handling it)
  const isEmptySearch = !searchQuery || searchQuery.trim() === "";

  useEffect(() => {
    if (!isMissingNo && !isEmptySearch) {
      const interval = setInterval(() => {
        setMessageIndex((prev) => (prev + 1) % EMPTY_MESSAGES.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isMissingNo, isEmptySearch]);

  const handleShake = () => {
    setShakeIntensity((prev) => prev + 1);
    if (onRetry) onRetry();
    setTimeout(() => setShakeIntensity(0), 500);
  };

  if (isMissingNo) {
    return (
      <div className="flex flex-col items-center justify-center py-12 sm:py-16 lg:py-20 text-center px-4">
        {/* Glitchy MissingNo Card */}
        <div
          className="glitch-effect mb-6 relative"
          style={{
            width: "120px",
            height: "120px",
            background: "linear-gradient(135deg, #333 0%, #666 50%, #333 100%)",
            borderRadius: "12px",
            border: "4px solid #999",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div className="text-center">
            <p
              className="font-bold glitch-effect"
              style={{
                fontFamily: '"Press Start 2P", cursive',
                fontSize: "12px",
                color: "#fff",
                textShadow: "2px 0 #f00, -2px 0 #0ff",
              }}
            >
              ???
            </p>
            <p
              className="mt-2 font-mono text-xs glitch-effect"
              style={{ color: "#f0f" }}
            >
              #{String(0).padStart(3, "0")}
            </p>
          </div>
        </div>

        <p
          className="font-bold mb-4 glitch-effect px-4"
          style={{
            fontFamily: '"Press Start 2P", cursive',
            fontSize: "10px",
            color: "#0f380f",
            lineHeight: "1.6",
          }}
        >
          MISSINGNO DETECTED
          <br />
          <span style={{ fontSize: "8px", opacity: 0.7 }}>
            SYSTEM UNSTABLE...
          </span>
        </p>

        <div
          className="grid grid-cols-4 gap-1 mt-4 opacity-50"
          style={{ fontFamily: '"Press Start 2P", cursive', fontSize: "8px" }}
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="glitch-effect"
              style={{ color: i % 2 === 0 ? "#f00" : "#0ff" }}
            >
              {Math.random() > 0.5 ? "1" : "0"}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center py-12 sm:py-16 lg:py-20 text-center px-4 ${
        shakeIntensity > 0 ? "glitch-effect" : ""
      }`}
      style={{
        animation: shakeIntensity > 0 ? "glitch-skew 0.3s ease-in-out" : "none",
      }}
    >
      {/* Pixel Art Magnemite */}
      {true && (
        <div className="magnemite-float mb-6 relative">
          {/* Magnemite body - pixel art style using CSS */}
          <div
            className="relative"
            style={{
              width: "80px",
              height: "100px",
            }}
          >
            {/* Top screw */}
            <div
              className="absolute left-1/2 -translate-x-1/2 top-0"
              style={{
                width: "24px",
                height: "24px",
                background: "linear-gradient(135deg, #9CA3AF 0%, #6B7280 100%)",
                borderRadius: "50%",
                border: "3px solid #4B5563",
              }}
            >
              {/* Screw slot */}
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: "8px",
                  height: "2px",
                  background: "#374151",
                }}
              />
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{
                  width: "2px",
                  height: "8px",
                  background: "#374151",
                }}
              />
            </div>

            {/* Main body */}
            <div
              className="absolute top-8 left-1/2 -translate-x-1/2"
              style={{
                width: "60px",
                height: "50px",
                background: "linear-gradient(135deg, #9CA3AF 0%, #6B7280 50%, #4B5563 100%)",
                borderRadius: "8px",
                border: "3px solid #374151",
              }}
            >
              {/* Eye */}
              <div
                className="absolute top-3 left-1/2 -translate-x-1/2"
                style={{
                  width: "28px",
                  height: "20px",
                  background: "#FEF3C7",
                  borderRadius: "4px",
                  border: "2px solid #374151",
                }}
              >
                <div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    width: "12px",
                    height: "12px",
                    background: "#DC2626",
                    borderRadius: "50%",
                  }}
                />
              </div>

              {/* Red dots on body */}
              <div className="absolute bottom-2 left-3 w-2 h-2 rounded-full bg-red-500" />
              <div className="absolute bottom-2 right-3 w-2 h-2 rounded-full bg-red-500" />
            </div>

            {/* Side magnets */}
            <div
              className="absolute top-12 -left-4"
              style={{
                width: "12px",
                height: "28px",
                background: "linear-gradient(180deg, #9CA3AF 0%, #6B7280 100%)",
                borderRadius: "4px",
                border: "2px solid #4B5563",
              }}
            >
              {/* Magnet lines */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />
              <div className="absolute top-5 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
              <div className="absolute top-8 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />
            </div>
            <div
              className="absolute top-12 -right-4"
              style={{
                width: "12px",
                height: "28px",
                background: "linear-gradient(180deg, #9CA3AF 0%, #6B7280 100%)",
                borderRadius: "4px",
                border: "2px solid #4B5563",
              }}
            >
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />
              <div className="absolute top-5 left-1/2 -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
              <div className="absolute top-8 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />
            </div>
          </div>
        </div>
      )}

      {/* Detective Pikachu (when searching) */}
      {!isEmptySearch && showDetective && (
        <div className="detective-search mb-4 text-4xl">
          🐭🔍
        </div>
      )}

      {/* Message */}
      <p
        className="font-bold mb-4 px-4 loading-stage"
        style={{
          fontFamily: '"Press Start 2P", cursive',
          fontSize: "10px",
          color: "#0f380f",
          lineHeight: "1.6",
        }}
      >
        {isEmptySearch
          ? "THE POKEMON DATA APPEARS TO BE EMPTY..."
          : EMPTY_MESSAGES[messageIndex]}
      </p>

      {/* Search hint */}
      {searchQuery && (
        <p
          className="text-xs mb-6 opacity-70"
          style={{ fontFamily: '"Press Start 2P", cursive', color: "#0f380f" }}
        >
          SEARCHED: &quot;{searchQuery}&quot;
        </p>
      )}

      {/* Retry button with shake interaction */}
      {onRetry && (
        <button
          onClick={handleShake}
          className="px-6 py-3 rounded-lg font-bold transition-all hover:scale-105 active:scale-95"
          style={{
            fontFamily: '"Press Start 2P", cursive',
            fontSize: "9px",
            background: "#DC2626",
            color: "#fff",
            boxShadow: "0 4px 0 #991B1B, 0 6px 12px rgba(0,0,0,0.3)",
          }}
        >
          {shakeIntensity > 0 ? "SHAKE IT OFF!" : "CLEAR SEARCH"}
        </button>
      )}

      {/* Fun little animation dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-2 h-2 rounded-full boot-pulse"
            style={{
              background: "#0f380f",
              animationDelay: `${i * 0.15}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
