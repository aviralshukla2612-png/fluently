"use client";

import { useEffect, useRef, useState } from "react";

const WEEKLY_BARS = [
  { id: "w1", label: "Wk 1", score: 65, metric: "65% Accuracy", detail: "Baseline spoken clarity & sentence pacing" },
  { id: "w2", label: "Wk 2", score: 70, metric: "70% Clarity", detail: "Cleaner vowel distinction & stress timing" },
  { id: "w3", label: "Wk 3", score: 75, metric: "75% Pacing", detail: "Steadier breath & fewer mid-phrase pauses" },
  { id: "w4", label: "Wk 4", score: 80, metric: "80% Rhythm", detail: "Natural word linking in everyday speech" },
  { id: "w5", label: "Wk 5", score: 84, metric: "84% Recall", detail: "Faster active vocabulary retrieval" },
  { id: "w6", label: "Wk 6", score: 88, metric: "88% Syntax", detail: "Natural tense switching in dialogue" },
  { id: "w7", label: "Wk 7", score: 92, metric: "92% Flow", detail: "Confident multi-turn AI conversations" },
  { id: "w8", label: "Wk 8", score: 95, metric: "95% Fluency", detail: "Effortless spoken English confidence" },
];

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
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const activeBar =
    WEEKLY_BARS.find((b) => b.id === activeId) || WEEKLY_BARS[WEEKLY_BARS.length - 1];

  return (
    <div ref={containerRef} className="space-y-6">
      {/* Live Milestone Readout & Quick Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="inline-flex items-center gap-2 text-[#173B67]">
          <span className="w-2 h-2 rounded-full bg-[#4A75C5] animate-pulse" />
          <span className="font-semibold">{activeBar.label}:</span>
          <span className="font-mono-num font-bold text-[#4A75C5]">
            {activeBar.metric}
          </span>
          <span className="text-[#4F6482] hidden sm:inline">
            — {activeBar.detail}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {["w1", "w4", "w8"].map((id) => {
            const item = WEEKLY_BARS.find((b) => b.id === id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveId(id)}
                onMouseEnter={() => setActiveId(id)}
                className={`font-mono-num px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer ${
                  activeId === id
                    ? "bg-[#173B67] text-white"
                    : "text-[#4F6482] hover:text-[#173B67] hover:bg-[#EAF2FC]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated Vertical Bar Chart */}
      <div
        className="relative h-52 flex items-end justify-between gap-2.5 sm:gap-5 pt-8 pb-1 border-b border-[#173B67]/12"
        role="img"
        aria-label="Animated English fluency bar progression from 65% in Week 1 to 95% in Week 8"
      >
        {WEEKLY_BARS.map((bar, idx) => {
          const isSelected = activeId === bar.id;
          const isPeak = idx === WEEKLY_BARS.length - 1;
          const targetHeight = `${bar.score}%`;

          return (
            <button
              key={bar.id}
              type="button"
              onClick={() => setActiveId(bar.id)}
              onMouseEnter={() => setActiveId(bar.id)}
              className="group flex-1 h-full flex flex-col items-center justify-end gap-2 cursor-pointer focus-accessible"
              aria-label={`${bar.label}: ${bar.metric}`}
            >
              {/* Value label above bar */}
              <span
                style={{
                  opacity: inView ? 1 : 0,
                  transition: `opacity 400ms ease ${350 + idx * 80}ms`,
                }}
                className={`font-mono-num text-[11px] sm:text-xs font-semibold transition-colors ${
                  isSelected
                    ? "text-[#173B67]"
                    : "text-[#4F6482] group-hover:text-[#173B67]"
                }`}
              >
                {bar.score}%
              </span>

              {/* Bar Track + Animated Rising Bar */}
              <div className="w-full max-w-[44px] h-36 bg-[#EAF2FC]/70 rounded-t-2xl flex items-end overflow-hidden relative">
                <div
                  style={{
                    height: inView ? targetHeight : "0%",
                    transition: `height 900ms cubic-bezier(0.22, 1, 0.36, 1) ${idx * 85}ms`,
                  }}
                  className={`w-full rounded-t-2xl relative overflow-hidden transition-opacity ${
                    isSelected || isPeak
                      ? "bg-gradient-to-t from-[#173B67] via-[#4A75C5] to-[#7AA5EA]"
                      : "bg-gradient-to-t from-[#173B67]/80 via-[#4A75C5]/80 to-[#B7D5F3]"
                  }`}
                >
                  {/* Subtle animated shimmer rising through active/peak bar */}
                  {(isSelected || isPeak) && inView && (
                    <span
                      className="absolute inset-0 bg-gradient-to-t from-transparent via-white/30 to-transparent animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>

              {/* Week label */}
              <span
                className={`text-[11px] sm:text-xs font-medium pb-1 transition-colors ${
                  isSelected
                    ? "text-[#173B67] font-semibold"
                    : "text-[#7B8EA8] group-hover:text-[#173B67]"
                }`}
              >
                {bar.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
