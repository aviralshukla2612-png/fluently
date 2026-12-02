"use client";

import { useState, useMemo } from "react";
import {
  Trophy,
  Flame,
  Zap,
  ShieldCheck,
  Crown,
  Award,
  Medal,
  Sparkles,
  BookMarked,
  BookOpen,
  Layers,
  CheckCheck,
  Mic,
  MessageSquare,
  MessagesSquare,
  TrendingUp,
  Footprints,
  Lock,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/achievements/achievementCatalog.js";

const ICON_MAP = {
  Footprints,
  Flame,
  Zap,
  ShieldCheck,
  Crown,
  Award,
  Medal,
  Sparkles,
  BookMarked,
  BookOpen,
  Layers,
  CheckCheck,
  Languages: Mic,
  Mic,
  MessageSquare,
  MessagesSquare,
  TrendingUp,
};

const TIER_STYLES = {
  bronze: {
    badge: "bg-[#8D5B4C]/10 text-[#8D5B4C] border-[#8D5B4C]/25",
    border: "border-[#8D5B4C]/30",
    bg: "bg-[#FAF7F5]",
  },
  silver: {
    badge: "bg-[#64748B]/10 text-[#475569] border-[#64748B]/25",
    border: "border-[#94A3B8]/40",
    bg: "bg-[#F8FAFC]",
  },
  gold: {
    badge: "bg-[#B45309]/10 text-[#B45309] border-[#B45309]/25",
    border: "border-[#F59E0B]/40",
    bg: "bg-[#FFFDF7]",
  },
  platinum: {
    badge: "bg-[#4338CA]/10 text-[#4338CA] border-[#4338CA]/25",
    border: "border-[#818CF8]/40",
    bg: "bg-[#F5F7FF]",
  },
};

export default function AchievementsGrid({
  achievements = [],
  totalPoints = 0,
  unlockedCount = 0,
  totalCount = 0,
}) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const categories = [
    { id: "all", label: "All Badges" },
    { id: ACHIEVEMENT_CATEGORIES.CONSISTENCY, label: "Consistency" },
    { id: ACHIEVEMENT_CATEGORIES.ACTIVITY, label: "Activity" },
    { id: ACHIEVEMENT_CATEGORIES.VOCABULARY, label: "Vocabulary" },
    { id: ACHIEVEMENT_CATEGORIES.GRAMMAR, label: "Grammar" },
    { id: ACHIEVEMENT_CATEGORIES.SPEAKING, label: "Speaking" },
    { id: ACHIEVEMENT_CATEGORIES.IMPROVEMENT, label: "Improvement" },
  ];

  const filteredAchievements = useMemo(() => {
    return achievements.filter((item) => {
      // Category filter
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      // Status filter
      if (statusFilter === "unlocked" && !item.isUnlocked) {
        return false;
      }
      if (statusFilter === "locked" && item.isUnlocked) {
        return false;
      }
      if (
        statusFilter === "in_progress" &&
        (item.isUnlocked || (item.progress || 0) === 0)
      ) {
        return false;
      }
      return true;
    });
  }, [achievements, selectedCategory, statusFilter]);

  const completionPercentage = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-[#F4F8FE]/70 rounded-2xl p-6 sm:p-8  flex flex-col gap-6">
      {/* Top Banner / Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6EFFA] pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
            Milestones & Honors
          </span>
          <h3 className="font-heading font-semibold text-lg sm:text-xl text-[#173B67] mt-0.5">
            Verified Achievements
          </h3>
          <p className="text-xs text-[#4F6482] mt-1 max-w-xl">
            Deterministic awards earned through genuine practice. Never fabricated or bought.
          </p>
        </div>

        {/* Stats Pill */}
        <div className="flex items-center gap-4 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl p-3 px-4 self-start sm:self-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#B7D5F3] flex items-center justify-center text-[#173B67]">
              <Trophy className="w-4 h-4 text-[#FDD835]" />
            </div>
            <div>
              <div className="font-heading font-bold text-base text-[#173B67]">
                {totalPoints} <span className="text-xs font-normal text-[#4F6482]">pts</span>
              </div>
              <div className="text-[10px] text-[#7B8EA8] uppercase font-semibold">
                Total Score
              </div>
            </div>
          </div>

          <div className="h-8 w-px bg-[#DCE7F5]" />

          <div>
            <div className="font-heading font-bold text-base text-[#173B67]">
              {unlockedCount} / {totalCount}
            </div>
            <div className="text-[10px] text-[#7B8EA8] uppercase font-semibold">
              {completionPercentage}% Unlocked
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors focus-accessible ${
                  active
                    ? "bg-[#173B67] text-white shadow-xs"
                    : "bg-[#F4F8FE] text-[#4F6482] border border-[#173B67]/12 hover:bg-white hover:text-[#173B67]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Status Dropdown */}
        <div className="flex items-center gap-2 text-xs shrink-0">
          <Filter className="w-3.5 h-3.5 text-[#4F6482]" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 bg-[#F4F8FE] border border-[#173B67]/12 rounded-lg text-xs text-[#173B67] focus-accessible"
          >
            <option value="all">All States</option>
            <option value="unlocked">Unlocked Only</option>
            <option value="in_progress">In Progress</option>
            <option value="locked">Locked Only</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {filteredAchievements.length === 0 ? (
        <div className="py-12 text-center text-xs text-[#4F6482] bg-[#F4F8FE] border border-dashed border-[#DCE7F5] rounded-xl">
          No achievements match the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAchievements.map((item) => {
            const Icon = ICON_MAP[item.icon] || Award;
            const isUnlocked = item.isUnlocked;
            const isHidden = item.hidden && !isUnlocked;
            const tierStyle = TIER_STYLES[item.tier] || TIER_STYLES.bronze;
            const progress = item.progress || 0;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                  isUnlocked
                    ? `${tierStyle.bg} ${tierStyle.border} shadow-xs`
                    : "bg-[#F4F8FE]/70 border-[#DCE7F5] opacity-85"
                }`}
              >
                {/* Header */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        isUnlocked
                          ? "bg-white border-[#B7D5F3] text-[#173B67] shadow-xs"
                          : "bg-white/80 border-[#DCE7F5] text-[#7B8EA8]"
                      }`}
                    >
                      {isUnlocked ? (
                        <Icon className="w-5 h-5 text-[#15803D]" />
                      ) : (
                        <Lock className="w-4 h-4 text-[#7B8EA8]" />
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${tierStyle.badge}`}
                      >
                        {item.tier}
                      </span>
                      <span className="text-[10px] font-semibold text-[#4F6482] bg-[#F4F8FE]/70 px-2 py-0.5 rounded-full">
                        +{item.points} pts
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h4
                    className={`font-heading font-semibold text-sm ${
                      isUnlocked ? "text-[#173B67]" : "text-[#4F6482]"
                    }`}
                  >
                    {isHidden ? "Secret Milestone" : item.name}
                  </h4>
                  <p className="text-xs text-[#4F6482] mt-1 leading-relaxed">
                    {isHidden
                      ? "Keep practicing to uncover this hidden milestone."
                      : item.description}
                  </p>
                </div>

                {/* Footer / Progress */}
                <div className="border-t border-[#DCE7F5]/70 pt-3 flex flex-col gap-2">
                  {isUnlocked ? (
                    <div className="flex items-center justify-between text-[11px] text-[#15803D] font-medium">
                      <span className="flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Unlocked</span>
                      </span>
                      {item.unlockedAt && (
                        <span suppressHydrationWarning className="text-[10px] text-[#7B8EA8]">
                          {new Date(item.unlockedAt).toLocaleDateString([], {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[10px] text-[#4F6482]">
                        <span>
                          Progress: {item.current || 0} / {item.target || 1} {item.unit || ""}
                        </span>
                        <span className="font-semibold text-[#173B67]">{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#F4F8FE]/70 rounded-full overflow-hidden">
                        <div
                          style={{ width: `${progress}%` }}
                          className="h-full bg-[#4A75C5] rounded-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
