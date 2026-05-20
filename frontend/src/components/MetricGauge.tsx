import React from "react";

interface MetricGaugeProps {
  score: number;
  label: string;
  size?: number;
}

export default function MetricGauge({ score, label, size = 120 }: MetricGaugeProps) {
  const radius = size * 0.4;
  const strokeWidth = size * 0.08;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(Math.max(score, 0), 100) / 100) * circumference;

  // Resolve risk colors
  let color = "#10b981"; // Emerald
  let glowColor = "rgba(16, 185, 129, 0.4)";
  let tier = "LOW";
  
  if (score >= 70) {
    color = "#ef4444"; // Crimson
    glowColor = "rgba(239, 68, 68, 0.4)";
    tier = "HIGH";
  } else if (score >= 35) {
    color = "#f59e0b"; // Amber
    glowColor = "rgba(245, 158, 11, 0.4)";
    tier = "MEDIUM";
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
          <defs>
            <filter id={`glow-${label}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={color} floodOpacity="0.6" />
            </filter>
          </defs>
          
          {/* Base track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.04)"
            strokeWidth={strokeWidth}
          />
          
          {/* Glowing risk ring */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter={`url(#glow-${label})`}
            style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)" }}
          />
        </svg>
        
        {/* Core center label */}
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center"
        }}>
          <span style={{
            display: "block",
            fontSize: size * 0.18,
            fontWeight: 700,
            color: "#f8fafc",
            fontFamily: "var(--font-sans)",
            lineHeight: 1
          }}>
            {score.toFixed(1)}
          </span>
          <span style={{
            display: "block",
            fontSize: size * 0.08,
            fontWeight: 600,
            color: color,
            letterSpacing: "0.08em",
            marginTop: 2
          }}>
            {tier}
          </span>
        </div>
      </div>
      
      <span style={{
        marginTop: 10,
        fontSize: "0.85rem",
        fontWeight: 500,
        color: "#94a3b8",
        letterSpacing: "0.02em"
      }}>
        {label}
      </span>
    </div>
  );
}
