"use client";

import { useState } from "react";
import {
  Check,
  Lock,
  Star,
  Trophy,
  ChevronDown,
  ChevronUp,
  Play,
} from "lucide-react";
import {
  COURSE_TIERS,
  COURSE_CHAPTERS,
  COURSE_LEVELS,
  getChapterTitleForPersona,
} from "@/data/course/curriculum.js";

/**
 * Generates smooth horizontal S-curve x-positions (percentages) for stepping stones
 */
const WINDING_X_PATTERN = [26, 72, 24, 70, 28, 72, 26, 70];

function renderChapterPath({
  levels,
  levelsProgress,
  selectedLevelNumber,
  currentTargetLevel,
  onSelectLevel,
}) {
  const stepHeight = 104;
  const topOffset = 52;
  const totalHeight = Math.max(220, levels.length * stepHeight + 34);

  const coords = levels.map((lvl, idx) => ({
    xPct: WINDING_X_PATTERN[idx % WINDING_X_PATTERN.length],
    y: topOffset + idx * stepHeight,
    level: lvl,
    progress: levelsProgress[lvl.levelNumber] || {},
  }));

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#DCEBFF] via-[#EAF3FE] to-[#F4F8FE] border border-[#B7D5F3]/80 px-3 py-4"
      style={{ height: `${totalHeight}px` }}
    >
      {/* Subtle decorative contour waves */}
      <svg
        viewBox={`0 0 400 ${totalHeight}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {coords.slice(0, -1).map((curr, idx) => {
          const next = coords[idx + 1];
          const x1 = (curr.xPct / 100) * 400;
          const y1 = curr.y;
          const x2 = (next.xPct / 100) * 400;
          const y2 = next.y;
          const midY = (y1 + y2) / 2;
          const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
          const pathUnlocked = Boolean(next.progress?.unlocked);

          return (
            <path
              key={curr.level.levelNumber}
              d={d}
              fill="none"
              stroke={pathUnlocked ? "#2F5EB8" : "#9BB2D1"}
              strokeWidth={pathUnlocked ? "5" : "3.5"}
              strokeDasharray={pathUnlocked ? "none" : "7 7"}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Tactile 3D Stepping Stones */}
      {coords.map((node, idx) => {
        const { level, progress, xPct, y } = node;
        const num = level.levelNumber;
        const isMastered = Boolean(progress.mastered);
        const isUnlocked = Boolean(progress.unlocked);
        const isCurrentPlay = num === currentTargetLevel;
        const isSelected = num === selectedLevelNumber;
        const isMilestone = idx === coords.length - 1 || num % 6 === 0;
        const stars = Number(progress.stars) || 0;

        return (
          <div
            key={num}
            style={{
              left: `${xPct}%`,
              top: `${y}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 w-40"
          >
            {/* Floating badge for active target */}
            {isCurrentPlay && (
              <span className="mb-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider shadow-[0_6px_14px_rgba(37,99,235,0.4)] whitespace-nowrap">
                <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                <span>Current · Play Now</span>
              </span>
            )}

            {/* 3D Stepping-Stone Button */}
            <button
              type="button"
              onClick={() => onSelectLevel(num, isUnlocked)}
              aria-label={`Level ${num}: ${level.title}${isMastered ? " (Mastered)" : isUnlocked ? " (Unlocked)" : " (Locked)"}`}
              className={`relative w-14 h-12 rounded-full flex items-center justify-center font-heading font-bold text-lg transition-transform focus-accessible ${
                isUnlocked ? "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5" : "cursor-not-allowed opacity-90"
              } ${
                isMastered
                  ? "bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-[0_6px_0_#14532D,0_12px_20px_rgba(21,128,61,0.3)]"
                  : isUnlocked
                  ? "bg-gradient-to-b from-[#2E62C4] to-[#173B67] text-white shadow-[0_6px_0_#0D2442,0_0_0_6px_rgba(74,117,197,0.28),0_14px_24px_rgba(23,59,103,0.38)]"
                  : "bg-gradient-to-b from-[#CBD5E1] to-[#94A3B8] text-[#475569] shadow-[0_5px_0_#64748B]"
              } ${isSelected ? "ring-4 ring-white" : ""}`}
            >
              {isUnlocked ? (
                <span>{num}</span>
              ) : (
                <Lock className="w-4 h-4" aria-hidden="true" />
              )}

              {isMastered && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white border border-[#15803D] text-[#15803D] flex items-center justify-center shadow-xs">
                  <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                </span>
              )}

              {isMilestone && !isMastered && (
                <span className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#FEF9C3] border border-[#EAB308] text-[#CA8A04] flex items-center justify-center shadow-xs">
                  <Trophy className="w-3 h-3" aria-hidden="true" />
                </span>
              )}
            </button>

            {/* Stars row under mastered/attempted node */}
            {isUnlocked && (stars > 0 || progress.bestScore > 0) && (
              <div className="flex items-center gap-0.5 mt-1" aria-hidden="true">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-3 h-3 ${
                      s <= stars
                        ? "text-[#EAB308] fill-[#EAB308]"
                        : "text-[#CBD5E1] fill-[#E2E8F0]"
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Node Caption Pill */}
            <div
              className={`mt-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-center leading-tight max-w-[164px] truncate shadow-xs ${
                isCurrentPlay || isSelected
                  ? "bg-[#173B67] text-white"
                  : isUnlocked
                  ? "bg-white/95 text-[#173B67] border border-[#B7D5F3]"
                  : "bg-white/80 text-[#64748B] border border-[#CBD5E1]"
              }`}
              title={`Level ${num}: ${level.title}`}
            >
              {num}. {level.title}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CourseWindingMap({
  profile,
  levelsProgress,
  selectedLevelNumber,
  currentTargetLevel,
  onSelectLevel,
}) {
  const selectedLevel =
    COURSE_LEVELS.find((l) => l.levelNumber === selectedLevelNumber) || COURSE_LEVELS[0];
  const [manualChapterState, setManualChapterState] = useState({
    forSelectedLevel: selectedLevelNumber,
    chapter: selectedLevel.chapter || 1,
  });
  const [lockedNotice, setLockedNotice] = useState("");

  const expandedChapter =
    manualChapterState.forSelectedLevel === selectedLevelNumber
      ? manualChapterState.chapter
      : selectedLevel.chapter || 1;

  const handleNodeClick = (levelNum, isUnlocked) => {
    if (!isUnlocked) {
      setLockedNotice(
        `Score 5/5 on Level ${levelNum - 1} to unlock Level ${levelNum}.`
      );
      return;
    }
    setLockedNotice("");
    onSelectLevel(levelNum);
  };

  return (
    <div className="flex flex-col gap-5">
      {lockedNotice && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl bg-[#FEF9C3] border border-[#FACC15] text-xs font-medium text-[#854D0E] flex items-center justify-between gap-2"
        >
          <span>{lockedNotice}</span>
          <button
            type="button"
            onClick={() => setLockedNotice("")}
            className="text-[11px] font-bold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {COURSE_TIERS.map((tier) => {
        const tierChapters = COURSE_CHAPTERS.filter((c) => c.tier === tier.id);
        return (
          <div key={tier.id} className="space-y-3">
            <div className="flex items-baseline justify-between gap-2 px-1">
              <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A75C5]">
                {tier.label} · Levels {tier.levelRange[0]}–{tier.levelRange[1]}
              </h2>
              <span className="text-[11px] text-[#7B8EA8] hidden sm:inline">
                {tier.subtitle}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {tierChapters.map((chap) => {
                const chapterLevels = COURSE_LEVELS.filter(
                  (l) => l.chapter === chap.chapter
                );
                const masteredInChap = chapterLevels.filter(
                  (l) => levelsProgress[l.levelNumber]?.mastered
                ).length;
                const hasUnlockedInChap = chapterLevels.some(
                  (l) => levelsProgress[l.levelNumber]?.unlocked
                );
                const isExpanded = expandedChapter === chap.chapter;
                const chapterTitle = getChapterTitleForPersona(
                  chap.chapter,
                  profile?.persona
                );

                return (
                  <div
                    key={chap.chapter}
                    className={`rounded-2xl border transition-all ${
                      isExpanded
                        ? "bg-white border-[#4A75C5]/40 shadow-[0_14px_34px_-18px_rgba(23,59,103,0.22)]"
                        : hasUnlockedInChap
                        ? "bg-white border-[#DCE7F5] hover:border-[#4A75C5]/50"
                        : "bg-[#F4F8FE]/75 border-[#DCE7F5]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setManualChapterState({
                          forSelectedLevel: selectedLevelNumber,
                          chapter: expandedChapter === chap.chapter ? null : chap.chapter,
                        })
                      }
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer focus-accessible rounded-2xl"
                      aria-expanded={isExpanded}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-heading font-bold text-sm sm:text-base text-[#173B67]">
                            Chapter {chap.chapter} · {chapterTitle}
                          </span>
                          <span className="text-[11px] font-medium text-[#7B8EA8]">
                            (Levels {chap.levelRange[0]}–{chap.levelRange[1]})
                          </span>
                        </div>
                        {!isExpanded && (
                          <p className="text-xs text-[#4F6482] truncate mt-0.5">
                            {chapterLevels.map((l) => l.title).slice(0, 3).join(", ")}...
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {masteredInChap === chapterLevels.length ? (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]">
                            {masteredInChap}/{chapterLevels.length} Mastered ★
                          </span>
                        ) : hasUnlockedInChap ? (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EAF2FD] text-[#173B67]">
                            {masteredInChap}/{chapterLevels.length}
                          </span>
                        ) : (
                          <Lock className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                        )}

                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#4F6482]" aria-hidden="true" />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1">
                        {renderChapterPath({
                          levels: chapterLevels,
                          levelsProgress,
                          selectedLevelNumber,
                          currentTargetLevel,
                          onSelectLevel: handleNodeClick,
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
