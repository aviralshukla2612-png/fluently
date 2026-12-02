"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, Sparkles, Play, RotateCcw } from "lucide-react";
import { getPersonaMeta } from "@/data/course/personas.js";
import {
  DEFAULT_COURSE_PROFILE,
  consumePendingCourseTravel,
} from "@/lib/course/courseEngine.js";
import { useCourseState } from "@/lib/course/useCourseState.js";
import CourseOnboarding from "./CourseOnboarding";
import CourseWindingMap from "./CourseWindingMap";

const FOCUS_LABELS = {
  speaking: "Speaking Focus",
  writing: "Writing Focus",
  both: "Speaking & Writing",
};

export default function CourseWorkspace() {
  const router = useRouter();
  const { courseState, summary, completeOnboarding, restartCourse } = useCourseState();
  const [isAdjustingPath, setIsAdjustingPath] = useState(false);
  const [confirmingRestart, setConfirmingRestart] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [justRestarted, setJustRestarted] = useState(false);
  const [activeTravel, setActiveTravel] = useState(null);

  const handleTravelComplete = useCallback(() => {
    setActiveTravel(null);
  }, []);

  useEffect(() => {
    if (!courseState.profile?.onboardingDone) return undefined;
    const rafId = requestAnimationFrame(() => {
      const pending = consumePendingCourseTravel();
      if (pending) {
        setActiveTravel(pending);
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [courseState.profile?.onboardingDone]);

  const personaMeta = getPersonaMeta(courseState.profile?.persona);

  const handleCompleteOnboarding = async (nextProfile, options = {}) => {
    setActiveTravel(null);
    setJustRestarted(false);
    await completeOnboarding(nextProfile, options);
    setIsAdjustingPath(false);
  };

  const handleConfirmRestart = async () => {
    setIsRestarting(true);
    setActiveTravel(null);
    try {
      await restartCourse();
      setJustRestarted(true);
    } finally {
      setIsRestarting(false);
      setConfirmingRestart(false);
    }
  };

  // Show non-form onboarding if not completed yet OR user clicked Adjust Path
  if (!courseState.profile?.onboardingDone || isAdjustingPath) {
    return (
      <CourseOnboarding
        initialProfile={courseState.profile || DEFAULT_COURSE_PROFILE}
        onComplete={handleCompleteOnboarding}
        onCancel={
          courseState.profile?.onboardingDone ? () => setIsAdjustingPath(false) : null
        }
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Centered Path Header Strip + Direct Play CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#DCE7F5]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-sm text-[#173B67]">
              <Sparkles className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
              <span>
                Your Custom Path:{" "}
                <strong className="font-heading font-bold">
                  {personaMeta.label} · {FOCUS_LABELS[courseState.profile.focus] || "Speaking & Writing"}
                </strong>
              </span>
            </span>

            <button
              type="button"
              onClick={() => {
                setJustRestarted(false);
                setIsAdjustingPath(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCE7F5] hover:border-[#4A75C5] text-xs font-semibold text-[#173B67] transition-colors cursor-pointer focus-accessible"
            >
              <SlidersHorizontal className="w-3 h-3 text-[#4A75C5]" aria-hidden="true" />
              <span>Adjust Path</span>
            </button>

            {confirmingRestart ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF1F2] border border-[#FECDD3] text-xs">
                <span className="font-semibold text-[#881337]">
                  Reset progress &amp; start from Level 1?
                </span>
                <button
                  type="button"
                  disabled={isRestarting}
                  onClick={handleConfirmRestart}
                  className="px-2.5 py-0.5 rounded-full bg-[#BE123C] hover:bg-[#9F1239] disabled:opacity-60 text-white font-semibold cursor-pointer"
                >
                  {isRestarting ? "Resetting..." : "Yes, Restart"}
                </button>
                <button
                  type="button"
                  disabled={isRestarting}
                  onClick={() => setConfirmingRestart(false)}
                  className="px-2 py-0.5 rounded-full text-[#4F6482] hover:text-[#173B67] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              (summary.currentLevel > 1 || summary.masteredCount > 0) && (
                <button
                  type="button"
                  onClick={() => setConfirmingRestart(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#FCA5A5]/70 hover:border-[#BE123C] text-xs font-semibold text-[#BE123C] transition-colors cursor-pointer focus-accessible"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Restart from Level 1</span>
                </button>
              )
            )}
          </div>

          {justRestarted && (
            <div
              role="status"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#6EE7B7] text-xs font-semibold text-[#065F46]"
            >
              <span>Course reset! You are ready to start fresh from Level 1.</span>
              <button
                type="button"
                onClick={() => setJustRestarted(false)}
                className="underline font-bold cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          <p className="text-xs text-[#4F6482]">
            Tap any unlocked stone below to open the rule, real-life audio examples, voice/writing practice &amp; 5/5 test.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#F4F8FE] border border-[#DCE7F5]">
            <span className="text-xs font-bold text-[#173B67] whitespace-nowrap">
              Level {summary.currentLevel} / {summary.totalLevels} · {summary.totalXp} XP
            </span>
            <div className="w-16 h-2 bg-[#DCE7F5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, summary.percentComplete)}%` }}
              />
            </div>
          </div>

          <Link
            href={`/course/level/${summary.currentLevel}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(37,99,235,0.5)] transition-all whitespace-nowrap focus-accessible"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Play Level {summary.currentLevel}</span>
          </Link>
        </div>
      </div>

      {/* Full-Width Centered Winding S-Curve Game Map */}
      <CourseWindingMap
        profile={courseState.profile}
        levelsProgress={courseState.levels}
        selectedLevelNumber={summary.currentLevel}
        currentTargetLevel={summary.currentLevel}
        travelAnimation={activeTravel}
        onTravelComplete={handleTravelComplete}
        onSelectLevel={(lvl) => router.push(`/course/level/${lvl}`)}
      />
    </div>
  );
}
