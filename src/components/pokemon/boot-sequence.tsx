"use client";

import { useEffect, useState } from "react";

interface BootSequenceProps {
  onComplete: () => void;
}

export function BootSequence({ onComplete }: BootSequenceProps) {
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState(1); // Start at stage 1 so everything is visible
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const startSequence = () => {
    setStarted(true);
    setStage(2);
  };

  useEffect(() => {
    if (!started) return;

    // Boot sequence timeline
    const timers: NodeJS.Timeout[] = [];

    // Stage 2: LCD screen appears (after 700ms)
    timers.push(setTimeout(() => setStage(3), 700));

    // Stage 3: Start loading animation (after 1400ms)
    timers.push(
      setTimeout(() => {
        setStage(4);
        // Animate progress bar
        let p = 0;
        const progressInterval = setInterval(() => {
          p += 2;
          setProgress(p);
          if (p >= 100) {
            clearInterval(progressInterval);
            setStage(5);
          }
        }, 35);
        timers.push(progressInterval as unknown as NodeJS.Timeout);
      }, 1400)
    );

    // Stage 4: Show press start (after progress completes)
    timers.push(
      setTimeout(() => {
        setStage(6);
      }, 3800)
    );

    // Stage 5: Exit sequence (after 5500ms total)
    timers.push(
      setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => {
          onComplete();
        }, 400);
      }, 5500)
    );

    // Clean up all timers
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [started, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center ${isExiting ? "boot-exit" : ""
        }`}
      style={{
        background: "linear-gradient(135deg, #DC2626 0%, #991B1B 50%, #7F1D1D 100%)",
      }}
    >
      <div className="relative z-10 text-center w-full max-w-lg px-8">
        {/* Main Pokedex Frame */}
        <div
          className="rounded-3xl p-6"
          style={{
            background: "linear-gradient(180deg, #1a1a1a 0%, #0d0d0d 100%)",
            border: "4px solid #333",
            boxShadow: `
              0 20px 60px rgba(0,0,0,0.5),
              inset 0 2px 4px rgba(255,255,255,0.1)
            `,
          }}
        >
          {/* Sensor / Camera */}
          <div className="flex justify-center mb-6">
            <div
              className={`w-24 h-24 rounded-full flex items-center justify-center ${stage >= 1 ? "boot-sensor" : ""
                }`}
              style={{
                background: "linear-gradient(145deg, #4ade80 0%, #22c55e 50%, #16a34a 100%)",
                boxShadow: `
                  0 0 20px rgba(74, 222, 128, 0.5),
                  inset 0 2px 8px rgba(255,255,255,0.3),
                  inset 0 -2px 8px rgba(0,0,0,0.3)
                `,
                border: "5px solid #15803d",
                opacity: 1,
                transform: "scale(1)",
                transition: "opacity 0.4s ease-out, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)",
              }}
            >
              <div className="w-14 h-14 rounded-full bg-blue-500/40" />
            </div>
          </div>

          {/* Title */}
          <div
            className="mb-6"
            style={{
              opacity: 1,
              transform: "translateY(0)",
              transition: "opacity 0.4s ease-out 0.1s, transform 0.4s ease-out 0.1s",
            }}
          >
            <h1
              className="text-3xl font-bold text-white"
              style={{
                fontFamily: '"Press Start 2P", cursive',
                textShadow: "2px 2px 0px #B71C1C",
              }}
            >
              POKÉDEX
            </h1>
          </div>

          {/* LCD Screen */}
          <div
            className="rounded-lg p-4 mx-auto cursor-pointer"
            style={{
              width: "280px",
              background: "linear-gradient(180deg, #9BBC0F 0%, #8bac0f 50%, #306230 100%)",
              border: "4px solid #444",
              boxShadow: "inset 0 4px 12px rgba(0,0,0,0.4)",
              opacity: 1,
              transform: "scale(1)",
              transition: "opacity 0.3s ease-out, transform 0.3s ease-out",
            }}
            onClick={!started ? startSequence : undefined}
          >
            {/* Scanline effect */}
            <div
              className="absolute inset-0 pointer-events-none rounded-lg"
              style={{
                background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
              }}
            />

            {/* Stage 0: Press Start (before clicking) */}
            {!started && (
              <div className="flex flex-col items-center justify-center h-24">
                <p
                  className="text-[10px] sm:text-xs font-bold boot-pulse text-center"
                  style={{ fontFamily: '"Press Start 2P", cursive', color: "#0f380f" }}
                >
                  CLICK TO START
                </p>
              </div>
            )}

            {/* Stage 3: Dots animation */}
            {started && stage === 3 && (
              <div className="flex justify-center items-center h-16 gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-gray-800 boot-pulse"
                  style={{ animationDelay: "0s" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-gray-800 boot-pulse"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-gray-800 boot-pulse"
                  style={{ animationDelay: "0.3s" }}
                />
              </div>
            )}

            {/* Stage 4-5: Progress Bar */}
            {started && (stage === 4 || stage === 5) && (
              <div className="py-4">
                {/* Progress bar container */}
                <div
                  className="w-full h-4 rounded-full mb-2"
                  style={{ background: "#0f380f", border: "2px solid #0f380f" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${progress}%`,
                      background: "linear-gradient(90deg, #9BBC0F, #8bac0f)",
                      transition: "width 0.1s linear",
                    }}
                  />
                </div>
                {/* Percentage */}
                <p
                  className="text-xs font-bold text-center"
                  style={{ fontFamily: '"Press Start 2P", cursive', color: "#0f380f" }}
                >
                  {progress}%
                </p>
              </div>
            )}

            {/* Stage 6: READY */}
            {started && stage === 6 && (
              <div className="py-4">
                <p
                  className="text-sm font-bold text-center boot-pulse"
                  style={{ fontFamily: '"Press Start 2P", cursive', color: "#0f380f" }}
                >
                  ▼ READY ▼
                </p>
              </div>
            )}
          </div>

          {/* Decorative LED indicators */}
          <div className="flex justify-center gap-3 mt-6">
            <div
              className="w-4 h-4 rounded-full"
              style={{
                background: stage >= 3 ? "#ef4444" : "#333",
                boxShadow: stage >= 3 ? "0 0 10px rgba(239, 68, 68, 0.6)" : "none",
                transition: "all 0.3s ease-out",
              }}
            />
            <div
              className="w-4 h-4 rounded-full"
              style={{
                background: stage >= 4 ? "#22c55e" : "#333",
                boxShadow: stage >= 4 ? "0 0 10px rgba(34, 197, 94, 0.6)" : "none",
                transition: "all 0.3s ease-out",
              }}
            />
            <div
              className="w-4 h-4 rounded-full"
              style={{
                background: stage >= 6 ? "#3b82f6" : "#333",
                boxShadow: stage >= 6 ? "0 0 10px rgba(59, 130, 246, 0.6)" : "none",
                transition: "all 0.3s ease-out",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
