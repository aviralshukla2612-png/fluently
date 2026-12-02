"use client";

import { useMemo } from "react";
import { TrendingUp, TrendingDown, Minus, Calendar } from "lucide-react";

/**
 * Responsive Pure SVG Performance Trajectory Chart (Non-boxy Navy/Cobalt/Sky style)
 */
export default function PerformanceTrendChart({ timeline = [], overallTrend = null }) {
  const safeTimeline = useMemo(() => (Array.isArray(timeline) ? timeline : []), [timeline]);

  const maxCount = useMemo(() => {
    const counts = safeTimeline.map((t) => t.count || 0);
    return Math.max(5, ...counts);
  }, [safeTimeline]);

  const hasAnyData = safeTimeline.some((t) => t.count > 0);

  const getTrendIcon = () => {
    if (!overallTrend || overallTrend.status === "insufficient_data") {
      return <Minus className="w-3.5 h-3.5 text-[#7B8EA8]" aria-hidden="true" />;
    }
    if (overallTrend.direction === "improving") {
      return <TrendingUp className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />;
    }
    if (overallTrend.direction === "declining") {
      return <TrendingDown className="w-3.5 h-3.5 text-[#BE123C]" aria-hidden="true" />;
    }
    return <Minus className="w-3.5 h-3.5 text-[#4F6482]" aria-hidden="true" />;
  };

  return (
    <div className="py-6 border-t border-b border-[#173B67]/10 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
            Improvement Over Time
          </span>
          <h3 className="font-heading font-semibold text-xl text-[#173B67] mt-0.5">
            7-Day Score &amp; Practice Trend
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[#4F6482] flex items-center gap-1.5 bg-[#F4F8FE] px-3 py-1 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
            <span>Past 7 Days</span>
          </span>
          {overallTrend && overallTrend.status !== "insufficient_data" && (
            <span
              className={`text-xs font-semibold flex items-center gap-1 px-3 py-1 rounded-full ${
                overallTrend.direction === "improving"
                  ? "bg-[#ECFDF5] text-[#15803D]"
                  : overallTrend.direction === "declining"
                  ? "bg-[#FFF1F2] text-[#BE123C]"
                  : "bg-[#F4F8FE] text-[#4F6482]"
              }`}
            >
              {getTrendIcon()}
              <span className="font-mono-num">
                {overallTrend.change > 0 ? `+${overallTrend.change}%` : `${overallTrend.change}%`}
              </span>
            </span>
          )}
        </div>
      </div>

      {!hasAnyData ? (
        <div className="py-12 px-4 text-center bg-[#F4F8FE] rounded-2xl flex flex-col items-center justify-center gap-2">
          <span className="text-sm font-semibold text-[#173B67]">
            No practice recorded in the last 7 days
          </span>
          <p className="text-xs text-[#4F6482] max-w-sm">
            Complete daily micro-drills to see your score trajectory, accuracy trend, and time investment charted here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div
            className="h-44 flex items-end justify-between gap-2 sm:gap-5 px-2 pt-6 pb-2"
            role="img"
            aria-label="7-day practice activity and score chart"
          >
            {safeTimeline.map((item, idx) => {
              const heightPercent =
                item.count === 0
                  ? 8
                  : Math.max(16, Math.min(100, Math.round((item.count / maxCount) * 100)));

              return (
                <div
                  key={idx}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative"
                >
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 bg-[#173B67] text-white text-[11px] px-2.5 py-1 rounded-full pointer-events-none whitespace-nowrap shadow-md z-10">
                    <span className="font-semibold">
                      {item.count} drill{item.count === 1 ? "" : "s"}
                    </span>
                    {item.averageScore !== null && <span> • Avg {item.averageScore}%</span>}
                    {item.durationMinutes > 0 && <span> • {item.durationMinutes}m</span>}
                  </div>

                  <span className="font-mono-num text-[11px] font-semibold text-[#4A75C5] min-h-[16px]">
                    {item.averageScore !== null ? `${Math.round(item.averageScore)}%` : ""}
                  </span>

                  <div className="w-full max-w-[30px] bg-[#F4F8FE] rounded-full h-full flex items-end p-0.5">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-full transition-all duration-500 ${
                        item.count > 0
                          ? "bg-gradient-to-t from-[#173B67] via-[#4A75C5] to-[#B7D5F3]"
                          : "bg-[#B7D5F3]/35"
                      }`}
                    />
                  </div>

                  <span className="text-xs text-[#4F6482] font-medium">
                    {item.day}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs text-[#7B8EA8]">
            <span>Columns show drill volume • Labels show average score</span>
            {overallTrend && overallTrend.message && (
              <span className="font-medium text-[#4F6482]">{overallTrend.message}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
