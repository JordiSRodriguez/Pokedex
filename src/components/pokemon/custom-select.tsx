"use client";

import { useState, useRef, useEffect } from "react";

interface CustomSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  className?: string;
  style?: React.CSSProperties;
}

export function CustomSelect({
  value,
  onChange,
  options,
  className = "",
  style = {},
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);
  const displayValue = selectedOption?.label || value;

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`} style={style}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-2 py-2 rounded text-xs font-bold text-left pokedex-select"
        style={{
          fontFamily: '"Press Start 2P", cursive',
          fontSize: "8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span>{displayValue}</span>
        <span
          style={{
            fontSize: "10px",
            transition: "transform 0.2s",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        >
          ▼
        </span>
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <div
          className="absolute z-[100] w-full mt-1 rounded overflow-hidden"
          style={{
            background: "#0a0a0a",
            border: "2px solid #F7D02C",
            boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
          }}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className="w-full px-2 py-2 text-left text-xs font-bold"
              style={{
                fontFamily: '"Press Start 2P", cursive',
                fontSize: "8px",
                color: option.value === value ? "#F7D02C" : "#9BBC0F",
                background: option.value === value ? "rgba(247, 208, 44, 0.2)" : "transparent",
                transition: "all 0.15s ease-out",
              }}
              onMouseEnter={(e) => {
                if (option.value !== value) {
                  e.currentTarget.style.background = "rgba(247, 208, 44, 0.15)";
                  e.currentTarget.style.color = "#F7D02C";
                }
              }}
              onMouseLeave={(e) => {
                if (option.value !== value) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "#9BBC0F";
                }
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
