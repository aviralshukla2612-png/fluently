"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  generateAdaptiveDailyPlan,
  evaluateAdaptivePlan,
  ALLOWED_TIME_BUDGETS,
  DEFAULT_TIME_BUDGET,
} from "@/lib/learning/dailyLearningPlan.js";
import { detectWeaknesses } from "@/lib/learning/weaknessDetector.js";
import { useProgress } from "@/lib/learning/useProgress.js";
import { useGoals } from "@/lib/goals/useGoals.js";
import { useIsMounted } from "@/lib/learning/useIsMounted.js";
import {
  Calendar,
  CheckCircle2,
  Circle,
  ArrowRight,
  Languages,
  Headphones,
  BookOpen,
  BookMarked,
  MessageSquare,
  Sparkles,
  Clock,
} from "lucide-react";

const MODULE_ICONS = {
  speaking: Languages,
  dictation: Headphones,
  grammar: BookOpen,
  vocabulary: BookMarked,
  conversation: MessageSquare,
};

export default function DailyPlanCard() {
  const { activities } = useProgress();
  const { goals } = useGoals();
  const mounted = useIsMounted();
  const [selectedBudget, setSelectedBudget] = useState(DEFAULT_TIME_BUDGET);

  const activeGoals = useMemo(
    () => goals.filter((g) => g.status === "active"),
    [goals]
  );

  const weaknesses = useMemo(() => {
    return mounted ? detectWeaknesses(activities) : [];
  }, [mounted, activities]);

  const plan = useMemo(() => {
    if (!mounted) {
      return generateAdaptiveDailyPlan({
        activities: [],
        weaknesses: [],
        targetMinutes: selectedBudget,
        referenceDate: "2026-01-01",
      });
    }
    return generateAdaptiveDailyPlan({
      activities,
      weaknesses,
      targetMinutes: selectedBudget,
      goals: activeGoals,
    });
  }, [mounted, activities, weaknesses, selectedBudget, activeGoals]);

  const evaluation = useMemo(() => {
    return mounted
      ? evaluateAdaptivePlan(plan, activities)
      : evaluateAdaptivePlan(plan, []);
  }, [mounted, plan, activities]);

  const circumference = 138.23;
  const ringOffset =
    circumference - (evaluation.percentage / 100) * circumference;

  return (
    <div className="flex flex-col gap-7">
      {/* Unboxed Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#173B67]/10 pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
              Today&apos;s Adaptive Plan
            </span>
            <span className="text-xs text-[#4F6482] inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="font-mono-num">{plan.date}</span>
            </span>
            {plan.isStarterPlan && (
              <span className="text-[11px] font-semibold text-[#4A75C5] bg-[#F4F8FE] px-2.5 py-0.5 rounded-full">
                Starter Flow
              </span>
            )}
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#173B67] mt-1.5">
            {plan.estimatedMinutes}-Minute Focused Practice
          </h2>
          <p className="text-xs text-[#4F6482] mt-1">
            {evaluation.completedCount} of {evaluation.totalCount} completed ·{" "}
            {evaluation.completedMinutes}m done · {evaluation.remainingMinutes}m left
          </p>
        </div>

        {/* Budget Underline Switcher + Animated SVG Radial Ring */}
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#7B8EA8]" aria-hidden="true" />
            {ALLOWED_TIME_BUDGETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setSelectedBudget(mins)}
                className={`font-mono-num px-2.5 py-1 text-xs font-semibold border-b-2 transition-colors focus-accessible cursor-pointer ${
                  selectedBudget === mins
                    ? "text-[#173B67] border-[#4A75C5]"
                    : "text-[#7B8EA8] border-transparent hover:text-[#173B67]"
                }`}
              >
                {mins}m
              </button>
            ))}
          </div>

          <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
            <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56">
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                strokeWidth="4.5"
                stroke="#EAF2FC"
              />
              <circle
                cx="28"
                cy="28"
                r="22"
                fill="none"
                strokeWidth="4.5"
                strokeLinecap="round"
                className="ring-progress"
                strokeDasharray={circumference}
                strokeDashoffset={ringOffset}
                stroke="#4A75C5"
              />
            </svg>
            <span className="font-mono-num absolute text-xs font-bold text-[#173B67]">
              {evaluation.percentage}%
            </span>
          </div>
        </div>
      </div>

      {/* Hairline-Separated Task Rows (Zero Boxed Cards!) */}
      <div className="divide-y divide-[#173B67]/10">
        {evaluation.tasksWithStatus.map((task) => {
          const Icon = MODULE_ICONS[task.module] || Sparkles;

          return (
            <Link
              key={task.id}
              href={task.href}
              className="group py-4 flex items-center justify-between gap-4 hover:opacity-80 transition-opacity focus-accessible"
            >
              <div className="flex items-start gap-4 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    task.isCompleted
                      ? "bg-[#ECFDF5] text-[#15803D]"
                      : "bg-[#F4F8FE] text-[#4A75C5]"
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm sm:text-base font-semibold truncate ${
                        task.isCompleted
                          ? "line-through text-[#7B8EA8]"
                          : "text-[#173B67] group-hover:text-[#4A75C5] transition-colors"
                      }`}
                    >
                      {task.title}
                    </span>
                    {task.priority === "high" && !task.isCompleted && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#4A75C5] bg-[#F4F8FE] px-2 py-0.5 rounded-full">
                        Focus
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#4F6482]">
                    {task.subtitle} — {task.reason}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-num text-xs text-[#7B8EA8]">
                  {task.estimatedMinutes}m
                </span>

                {task.isCompleted ? (
                  <CheckCircle2
                    className="w-5 h-5 text-[#15803D]"
                    aria-label="Completed"
                  />
                ) : (
                  <Circle
                    className="w-5 h-5 text-[#B7D5F3] group-hover:text-[#4A75C5] transition-colors"
                    aria-label="Not completed"
                  />
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Clean Footer Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#4F6482] border-t border-[#173B67]/10 pt-4">
        <span>
          {evaluation.completedCount === evaluation.totalCount &&
          evaluation.totalCount > 0
            ? "All daily drills complete—steady consistency builds lasting confidence."
            : "Drills adapt automatically from your recent accuracy and daily time budget."}
        </span>
        <Link
          href="/progress"
          className="text-[#4A75C5] hover:text-[#173B67] font-semibold inline-flex items-center gap-1 group shrink-0"
        >
          <span>View Detailed Analytics</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
