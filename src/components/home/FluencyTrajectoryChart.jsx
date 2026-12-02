"use client";

import { useEffect, useRef, useState } from "react";

const MILESTONES = [
  {
    id: "w1",
    label: "Week 1",
    title: "65% Accuracy",
    detail: "Baseline spoken clarity & sentence pacing",
    x: 16,
    y: 98,
  },
  {
    id: "w4",
    label: "Week 4",
    title: "82% Rhythm",
    detail: "Natural word linking & calmer pauses",
    x: 400,
    y: 66,
  },
  {
    id: "w8",
    label: "Week 8",
    title: "95% Fluency",
    detail: "Confident spontaneous English conversation",
    x: 784,
    y: 18,
  },
];

const CURVE_PATH = "M 16 98 C 170 92, 270 74, 400 66 C 530 58, 635 34, 784 18";
const AREA_PATH = `${CURVE_PATH} L 784 114 L 16 114 Z`;

export default function FluencyTrajectoryChart() {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [activeId, setActiveId] = useState("w8");

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setInView(true), 100);
      return () => clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeMilestone =
    MILESTONES.find((m) => m.id === activeId) || MILESTONES[2];

  return (
    <div ref={containerRef} className="space-y-5">
      {/* Active Milestone Live Readout */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="inline-flex items-center gap-2 text-[#173B67]">
          <span className="w-2 h-2 rounded-full bg-[#4A75C5] animate-pulse" />
          <span className="font-semibold">{activeMilestone.label}:</span>
          <span className="font-mono-num font-bold text-[#4A75C5]">
            {activeMilestone.title}
          </span>
          <span className="text-[#4F6482] hidden sm:inline">
            — {activeMilestone.detail}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {MILESTONES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveId(m.id)}
              onMouseEnter={() => setActiveId(m.id)}
              className={`font-mono-num px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                activeId === m.id
                  ? "bg-[#173B67] text-white"
                  : "text-[#4F6482] hover:text-[#173B67] hover:bg-[#EAF2FC]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animated SVG Spline Graph */}
      <svg
        viewBox="0 0 800 124"
        className="w-full h-32 sm:h-36 overflow-visible"
        role="img"
        aria-label="Animated English fluency trajectory from 65% accuracy to 95% fluency"
      >
        <defs>
          <linearGradient id="homeCurveLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#173B67" />
            <stop offset="55%" stopColor="#4A75C5" />
            <stop offset="100%" stopColor="#8BB8EB" />
          </linearGradient>
          <linearGradient id="homeCurveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B7D5F3" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#B7D5F3" stopOpacity="0" />
          </linearGradient>
          <filter id="dotGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle Horizontal Guide Hairlines */}
        <line x1="16" y1="18" x2="784" y2="18" stroke="#173B67" strokeOpacity="0.06" strokeDasharray="4 4" />
        <line x1="16" y1="66" x2="784" y2="66" stroke="#173B67" strokeOpacity="0.06" strokeDasharray="4 4" />
        <line x1="16" y1="98" x2="784" y2="98" stroke="#173B67" strokeOpacity="0.06" />

        {/* Area Fill Fades In After Curve Draws */}
        <path
          d={AREA_PATH}
          fill="url(#homeCurveFill)"
          style={{
            opacity: inView ? 1 : 0,
            transition: "opacity 900ms ease-out 500ms",
          }}
        />

        {/* Self-Drawing Animated Trajectory Curve */}
        <path
          d={CURVE_PATH}
          fill="none"
          stroke="url(#homeCurveLine)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="860"
          strokeDashoffset={inView ? 0 : 860}
          style={{
            transition: "stroke-dashoffset 1400ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />

        {/* Traveling Energy Pulse Along the Curve */}
        {inView && (
          <circle r="4" fill="#4A75C5" filter="url(#dotGlow)" opacity="0.85">
            <animateMotion
              dur="4.2s"
              repeatCount="indefinite"
              path={CURVE_PATH}
              keyPoints="0;1"
              keyTimes="0;1"
              calcMode="spline"
              keySplines="0.4 0 0.2 1"
            />
            <animate
              attributeName="opacity"
              values="0;0.95;0.95;0"
              keyTimes="0;0.12;0.88;1"
              dur="4.2s"
              repeatCount="indefinite"
            />
          </circle>
        )}

        {/* Interactive Milestone Dots */}
        {MILESTONES.map((m, idx) => {
          const isSelected = activeId === m.id;
          const isPeak = idx === MILESTONES.length - 1;
          return (
            <g
              key={m.id}
              onClick={() => setActiveId(m.id)}
              onMouseEnter={() => setActiveId(m.id)}
              className="cursor-pointer"
              style={{
                opacity: inView ? 1 : 0,
                transition: `opacity 450ms ease ${250 + idx * 400}ms`,
              }}
            >
              {isPeak && inView && (
                <circle cx={m.x} cy={m.y} r="10" fill="#4A75C5" opacity="0.22">
                  <animate
                    attributeName="r"
                    values="6;16;6"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.35;0;0.35"
                    dur="2.4s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}

              <circle
                cx={m.x}
                cy={m.y}
                r={isSelected ? 6 : 4.5}
                fill={isSelected ? "#4A75C5" : "#FFFFFF"}
                stroke="#173B67"
                strokeWidth="2.5"
              />

              <text
                x={m.x}
                y={m.y - 14}
                textAnchor={idx === 0 ? "start" : idx === 2 ? "end" : "middle"}
                fill={isSelected ? "#173B67" : "#4F6482"}
                fontSize="12"
                fontWeight={isSelected ? "700" : "500"}
              >
                {m.title}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
