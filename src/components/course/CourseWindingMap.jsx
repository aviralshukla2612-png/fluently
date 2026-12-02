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
 * S-curve horizontal positions (%) matched cleanly to circle centers
 */
const WINDING_X_PATTERN = [30, 70, 30, 70, 30, 70, 30, 70];

/**
 * Produces crisp, untruncated stepping-stone labels without trailing "..."
 */
function formatStoneTitle(title = "") {
  const withoutParens = title.replace(/\s*\([^)]*\)/g, "").trim();
  const compact = withoutParens
    .replace(/^Articles Part 1:\s*/i, "Articles: ")
    .replace(/^Articles Part 2:\s*/i, "Articles: ")
    .replace(/^Checkpoint 1:\s*/i, "Checkpoint: ")
    .replace(/\s*·\s*Tier 1 Milestone/i, "")
    .replace(/^Tier 2 Milestone:\s*/i, "Medium Boss: ")
    .replace(/^Level 55 Capstone:\s*/i, "Capstone: ");
  return compact || title;
}

function renderChapterPath({
  levels,
  levelsProgress,
  selectedLevelNumber,
  currentTargetLevel,
  onSelectLevel,
}) {
  const stepHeight = 114;
  const topOffset = 74;
  const bottomPad = 88;
  const totalHeight = topOffset + Math.max(0, levels.length - 1) * stepHeight + bottomPad;

  const coords = levels.map((lvl, idx) => ({
    xPct: WINDING_X_PATTERN[idx % WINDING_X_PATTERN.length],
    y: topOffset + idx * stepHeight,
    level: lvl,
    progress: levelsProgress[lvl.levelNumber] || {},
  }));

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-b from-[#DCEBFF] via-[#EAF3FE] to-[#F4F8FE] border border-[#B7D5F3]/90"
      style={{ height: `${totalHeight}px` }}
    >
      {/* Subtle layered hills / waves matching Fluently sky canvas */}
      <svg
        viewBox={`0 0 400 ${totalHeight}`}
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d={`M0 ${totalHeight * 0.25} Q 140 ${totalHeight * 0.18} 400 ${totalHeight * 0.28} L400 ${totalHeight} L0 ${totalHeight} Z`}
          fill="#FFFFFF"
          fillOpacity="0.22"
        />
        <path
          d={`M0 ${totalHeight * 0.68} Q 240 ${totalHeight * 0.58} 400 ${totalHeight * 0.72} L400 ${totalHeight} L0 ${totalHeight} Z`}
          fill="#FFFFFF"
          fillOpacity="0.32"
        />

        {/* Winding path connecting exact geometric centers of every stepping stone */}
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
              stroke={pathUnlocked ? "#2F5EB8" : "#9DB3CF"}
              strokeWidth={pathUnlocked ? "5" : "3.5"}
              strokeDasharray={pathUnlocked ? "none" : "7 7"}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Stepping Stones anchored strictly on the stone circle center */}
      {coords.map((node, idx) => {
        const { level, progress, xPct, y } = node;
        const num = level.levelNumber;
        const isMastered = Boolean(progress.mastered);
        const isUnlocked = Boolean(progress.unlocked);
        const isCurrentPlay = num === currentTargetLevel;
        const isSelected = num === selectedLevelNumber;
        const isMilestone = idx === coords.length - 1 || num % 6 === 0;
        const stars = Number(progress.stars) || 0;
        const stoneLabel = formatStoneTitle(level.title);

        return (
          <div
            key={num}
            style={{
              left: `${xPct}%`,
              top: `${y}px`,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center justify-center"
          >
            {/* Floating active badge anchored ABOVE the stone circle */}
            {isCurrentPlay && (
              <span className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider shadow-[0_6px_14px_rgba(37,99,235,0.4)] whitespace-nowrap pointer-events-none">
                <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                <span>Current · Play Now</span>
              </span>
            )}

            {/* 3D Stepping-Stone Circle */}
            <button
              type="button"
              onClick={() => onSelectLevel(num, isUnlocked)}
              aria-label={`Level ${num}: ${level.title}${isMastered ? " (Mastered)" : isUnlocked ? " (Unlocked)" : " (Locked)"}`}
              className={`relative w-14 h-12 rounded-full flex items-center justify-center font-heading font-bold text-lg transition-transform focus-accessible ${
                isUnlocked ? "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5" : "cursor-not-allowed opacity-95"
              } ${
                isMastered
                  ? "bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-[0_6px_0_#14532D,0_12px_20px_rgba(21,128,61,0.3)]"
                  : isUnlocked
                  ? "bg-gradient-to-b from-[#2E62C4] to-[#173B67] text-white shadow-[0_6px_0_#0D2442,0_0_0_6px_rgba(74,117,197,0.26),0_14px_24px_rgba(23,59,103,0.36)]"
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

            {/* Stars + Full Wrapping Caption Pill anchored BELOW the stone circle */}
            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 flex flex-col items-center w-40 sm:w-52 pointer-events-none">
              {isUnlocked && (stars > 0 || progress.bestScore > 0) && (
                <div className="flex items-center gap-0.5 mb-1" aria-hidden="true">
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

              <div
                className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold text-center leading-tight shadow-xs whitespace-normal break-words ${
                  isCurrentPlay || isSelected
                    ? "bg-[#173B67] text-white"
                    : isUnlocked
                    ? "bg-white/95 text-[#173B67] border border-[#B7D5F3]"
                    : "bg-white/88 text-[#4F6482] border border-[#CBD5E1]"
                }`}
              >
                {num}. {stoneLabel}
              </div>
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

  const [manualTierState, setManualTierState] = useState({
    forSelectedLevel: selectedLevelNumber,
    tier: selectedLevel.tier || "easy",
  });
  const [manualChapterState, setManualChapterState] = useState({
    forSelectedLevel: selectedLevelNumber,
    chapter: selectedLevel.chapter || 1,
  });
  const [lockedNotice, setLockedNotice] = useState("");

  const activeTier =
    manualTierState.forSelectedLevel === selectedLevelNumber
      ? manualTierState.tier
      : selectedLevel.tier || "easy";

  const expandedChapter =
    manualChapterState.forSelectedLevel === selectedLevelNumber
      ? manualChapterState.chapter
      : selectedLevel.chapter || 1;

  const handleSelectTier = (tierId) => {
    const firstChapterInTier = COURSE_CHAPTERS.find((c) => c.tier === tierId)?.chapter || 1;
    setManualTierState({ forSelectedLevel: selectedLevelNumber, tier: tierId });
    setManualChapterState({ forSelectedLevel: selectedLevelNumber, chapter: firstChapterInTier });
  };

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
    <div className="flex flex-col gap-3.5">
      {lockedNotice && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl bg-[#FEF9C3] border border-[#FACC15] text-xs font-medium text-[#854D0E] flex items-center justify-between gap-2"
        >
          <span>{lockedNotice}</span>
          <button
            type="button"
            onClick={() => setLockedNotice("")}
            className="text-[11px] font-bold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Compact Tier Bar — keeps all 55 levels organized without endless scrolling */}
      <div className="grid grid-cols-3 gap-2">
        {COURSE_TIERS.map((t) => {
          const isTierActive = activeTier === t.id;
          const tierLevels = COURSE_LEVELS.filter((l) => l.tier === t.id);
          const masteredCount = tierLevels.filter(
            (l) => levelsProgress[l.levelNumber]?.mastered
          ).length;
          const isTierUnlocked = tierLevels.some(
            (l) => levelsProgress[l.levelNumber]?.unlocked
          );

          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTier(t.id)}
              className={`px-3 py-2.5 rounded-xl border text-left transition-all cursor-pointer focus-accessible ${
                isTierActive
                  ? "bg-[#173B67] text-white border-[#173B67] shadow-sm"
                  : isTierUnlocked
                  ? "bg-white text-[#173B67] border-[#DCE7F5] hover:border-[#4A75C5]"
                  : "bg-[#F4F8FE]/80 text-[#4F6482] border-[#DCE7F5] hover:border-[#9BB2D1]"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {t.id}
                </span>
                {!isTierUnlocked && <Lock className="w-3 h-3 opacity-75" aria-hidden="true" />}
              </div>
              <div
                className={`text-[11px] mt-0.5 font-medium ${
                  isTierActive ? "text-[#B7D5F3]" : "text-[#7B8EA8]"
                }`}
              >
                L{t.levelRange[0]}–{t.levelRange[1]} · {masteredCount}/{tierLevels.length}
              </div>
            </button>
          );
        })}
      </div>

      {/* Chapters inside Active Tier */}
      <div className="flex flex-col gap-3">
        {COURSE_CHAPTERS.filter((c) => c.tier === activeTier).map((chap) => {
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
                  : "bg-[#F4F8FE]/85 border-[#DCE7F5] hover:border-[#9BB2D1]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setManualChapterState({
                    forSelectedLevel: selectedLevelNumber,
                    chapter: isExpanded ? null : chap.chapter,
                  })
                }
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer focus-accessible rounded-2xl"
                aria-expanded={isExpanded}
              >
                <div className="min-w-0 space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#4A75C5]">
                    Chapter {chap.chapter} · Levels {chap.levelRange[0]}–{chap.levelRange[1]}
                  </div>
                  <div className="font-heading font-bold text-base text-[#173B67] leading-snug">
                    {chapterTitle}
                  </div>
                  {!isExpanded && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {chapterLevels.slice(0, 4).map((l) => (
                        <span
                          key={l.levelNumber}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F4F8FE] text-[#4F6482] border border-[#DCE7F5]"
                        >
                          {formatStoneTitle(l.title)}
                        </span>
                      ))}
                      {chapterLevels.length > 4 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-[#4A75C5]">
                          +{chapterLevels.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start mt-1">
                  {masteredInChap === chapterLevels.length ? (
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D] border border-[#BBF7D0]">
                      {masteredInChap}/{chapterLevels.length} ★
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
                <div className="px-3 pb-3 pt-0.5">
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

        {/* Compact Summary Cards for the other Tiers so all 55 levels are 1 click away */}
        {COURSE_TIERS.filter((t) => t.id !== activeTier).map((tier) => {
          const tierLevels = COURSE_LEVELS.filter((l) => l.tier === tier.id);
          const masteredCount = tierLevels.filter(
            (l) => levelsProgress[l.levelNumber]?.mastered
          ).length;
          const isTierUnlocked = tierLevels.some(
            (l) => levelsProgress[l.levelNumber]?.unlocked
          );

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => handleSelectTier(tier.id)}
              className="w-full px-4 py-3 rounded-2xl border border-[#DCE7F5] bg-[#F4F8FE]/75 hover:border-[#4A75C5]/60 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer focus-accessible"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#173B67]">
                    {tier.label}
                  </span>
                  <span className="text-[11px] font-medium text-[#7B8EA8]">
                    Levels {tier.levelRange[0]}–{tier.levelRange[1]}
                  </span>
                </div>
                <p className="text-xs text-[#4F6482] mt-0.5">{tier.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {isTierUnlocked ? (
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#EAF2FD] text-[#173B67]">
                    {masteredCount}/{tierLevels.length}
                  </span>
                ) : (
                  <Lock className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
