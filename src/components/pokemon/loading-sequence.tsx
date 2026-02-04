"use client";

import { useState, useEffect } from "react";

interface LoadingSequenceProps {
  onComplete: () => void;
  dataReady?: boolean;
}

const LOADING_MESSAGES = [
  "CONNECTING TO PROF. OAK'S DATABASE...",
  "FETCHING POKEMON DATA...",
  "DECRYPTING INFORMATION...",
  "LOADING SPRITES...",
  "DATA RECEIVED!",
];

export function LoadingSequence({ onComplete, dataReady = false }: LoadingSequenceProps) {
  const [stage, setStage] = useState(0);
  const [scrambleText, setScrambleText] = useState("");
  const [dataStreamActive, setDataStreamActive] = useState(false);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    // Stage 1: Fetching data (starts immediately)
    timers.push(
      setTimeout(() => {
        setStage(2);
      }, 100)
    );

    // Stage 2: Decrypting
    timers.push(
      setTimeout(() => {
        setStage(3);
      }, 800)
    );

    // Stage 3: Loading sprites - STAY HERE until dataReady is true
    timers.push(
      setTimeout(() => {
        setStage(4);
      }, 1600)
    );

    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  // When data becomes ready at stage 4 (LOADING SPRITES...), advance to completion
  useEffect(() => {
    if (dataReady && stage === 4) {
      setStage(5);
      setDataStreamActive(false);
      setTimeout(() => {
        onComplete();
      }, 600);
    }
  }, [dataReady, stage, onComplete]);

  // Scramble text effect
  useEffect(() => {
    if (stage > 0 && stage < 5) {
      const chars = "!@#$%^&*()_+-=[]{}|;:,.<>?";
      let iterations = 0;
      const targetText = LOADING_MESSAGES[stage] ?? "";

      const interval = setInterval(() => {
        setScrambleText(
          targetText
            .split("")
            .map((char, index) => {
              if (index < iterations) return char;
              return chars[Math.floor(Math.random() * chars.length)];
            })
            .join("")
        );

        if (iterations >= (targetText?.length ?? 0)) {
          clearInterval(interval);
        }

        iterations += 1 / 2; // Speed of decode
      }, 30);

      return () => clearInterval(interval);
    }
  }, [stage]);

  const displayMessage = stage > 0 ? LOADING_MESSAGES[stage] || scrambleText : "";

  return (
    <div className="flex flex-col items-center justify-center py-12 sm:py-16 lg:py-20 w-full">
      {/* Data Stream Background */}
      {dataStreamActive && (
        <div className="absolute inset-0 data-stream-bg pointer-events-none opacity-50" />
      )}

      {/* Pixel Pokeball Loader */}
      <div className="relative mb-6">
        <div
          className="w-16 h-16 sm:w-20 sm:h-20 relative"
          style={{
            animation: "spin 1.5s linear infinite",
          }}
        >
          {/* Top half - red */}
          <div
            className="absolute top-0 left-0 right-0 h-1/2 rounded-t-full"
            style={{
              background: "linear-gradient(180deg, #DC2626 0%, #991B1B 100%)",
              clipPath: "polygon(0 0, 100% 0, 100% 95%, 50% 100%, 0 95%)",
            }}
          />
          {/* Bottom half - white */}
          <div
            className="absolute bottom-0 left-0 right-0 h-1/2 rounded-b-full"
            style={{
              background: "linear-gradient(180deg, #f5f5f5 0%, #e5e5e5 100%)",
              clipPath: "polygon(0 5%, 50% 0, 100% 5%, 100% 100%, 0 100%)",
            }}
          />
          {/* Center band */}
          <div
            className="absolute top-1/2 left-0 right-0 h-2 -translate-y-1/2"
            style={{ background: "#1a1a1a" }}
          />
          {/* Center button */}
          <div
            className="absolute top-1/2 left-1/2 w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white"
            style={{
              background: "#fff",
              boxShadow: "0 0 10px rgba(255,255,255,0.5)",
            }}
          />
          <div
            className="absolute top-1/2 left-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: "#fff" }}
          />
        </div>

        {/* Loading ring */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            border: "2px solid transparent",
            borderTopColor: "#F7D02C",
            borderRightColor: "#F7D02C",
            animation: "spin 1s linear infinite reverse",
          }}
        />
      </div>

      {/* Loading Message */}
      <div className="loading-stage relative z-10 text-center px-4">
        <p
          className="text-xs sm:text-sm font-bold text-scramble"
          style={{
            fontFamily: '"Press Start 2P", cursive',
            color: "#0f380f",
            minHeight: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {stage === 5 ? (
            <span className="success-flash px-4 py-2 rounded inline-block">
              ✓ {LOADING_MESSAGES[4]}
            </span>
          ) : (
            <span className="blink-cursor">{displayMessage}</span>
          )}
        </p>

        {/* Progress dots */}
        {stage > 0 && stage < 5 && (
          <div className="flex justify-center gap-2 mt-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{
                  background: i <= stage ? "#0f380f" : "rgba(15, 56, 15, 0.2)",
                  transform: i === stage ? "scale(1.3)" : "scale(1)",
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Decorative data bits */}
      {dataStreamActive && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className="absolute font-mono text-[8px]"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                color: "#0f380f",
                animation: `data-stream ${2 + Math.random() * 2}s linear infinite`,
              }}
            >
              {Math.random() > 0.5 ? "1" : "0"}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
