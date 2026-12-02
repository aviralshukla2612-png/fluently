"use client";

import { useState, useEffect } from "react";
import { SlidersHorizontal, Sparkles, Compass, Play } from "lucide-react";
import { useAuth } from "@/lib/auth/useAuth";
import { getPersonaMeta } from "@/data/course/personas.js";
import {
  DEFAULT_COURSE_PROFILE,
  normalizeCourseProfile,
  mergeCourseProgressMap,
  computeCourseSummary,
  loadLocalCourseState,
  saveLocalCourseProfile,
  saveLocalCourseLevelUpdate,
} from "@/lib/course/courseEngine.js";
import { recordActivity } from "@/lib/learning/progressService.js";
import CourseOnboarding from "./CourseOnboarding";
import CourseWindingMap from "./CourseWindingMap";
import CourseLevelWorkspace from "./CourseLevelWorkspace";

const FOCUS_LABELS = {
  speaking: "Speaking Focus",
  writing: "Writing Focus",
  both: "Speaking & Writing",
};

export default function CourseWorkspace() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  const [courseState, setCourseState] = useState(() => loadLocalCourseState());
  const [selectedLevelNumber, setSelectedLevelNumber] = useState(() => {
    const initial = loadLocalCourseState();
    return computeCourseSummary(initial.levels).currentLevel;
  });
  const [isAdjustingPath, setIsAdjustingPath] = useState(false);
  const [mobileView, setMobileView] = useState("map"); // 'map' | 'lesson' on < lg screens

  // Sync authenticated cloud state gracefully when user signs in
  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    let cancelled = false;

    const loadCloudCourse = async () => {
      try {
        const res = await fetch("/api/course/state", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled || data.guest) return;

        const local = loadLocalCourseState();
        const cloudDone = Boolean(data.profile?.onboardingDone);
        const profile = cloudDone
          ? normalizeCourseProfile(data.profile)
          : local.profile;

        // Merge cloud and local levels (keep higher bestScore / mastery & combined seen IDs)
        const combinedRaw = { ...local.levels };
        for (const [k, v] of Object.entries(data.levels || {})) {
          const prev = combinedRaw[k];
          if (!prev) {
            combinedRaw[k] = v;
          } else {
            combinedRaw[k] = {
              ...prev,
              ...v,
              unlocked: Boolean(prev.unlocked || v.unlocked),
              mastered: Boolean(prev.mastered || v.mastered),
              bestScore: Math.max(prev.bestScore || 0, v.bestScore || 0),
              stars: Math.max(prev.stars || 0, v.stars || 0),
              xpEarned: Math.max(prev.xpEarned || 0, v.xpEarned || 0),
              seenQuestionIds: Array.from(
                new Set([
                  ...(Array.isArray(prev.seenQuestionIds) ? prev.seenQuestionIds : []),
                  ...(Array.isArray(v.seenQuestionIds) ? v.seenQuestionIds : []),
                ])
              ),
            };
          }
        }

        const mergedLevels = mergeCourseProgressMap(combinedRaw, profile.startLevel);
        saveLocalCourseProfile(profile);

        setCourseState({ profile, levels: mergedLevels });
        setSelectedLevelNumber(computeCourseSummary(mergedLevels).currentLevel);
      } catch {
        // Keep localStorage state cleanly if cloud request fails
      }
    };

    loadCloudCourse();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  const summary = computeCourseSummary(courseState.levels);
  const personaMeta = getPersonaMeta(courseState.profile?.persona);

  const handleCompleteOnboarding = async (nextProfile) => {
    const savedLocal = saveLocalCourseProfile(nextProfile);
    setCourseState(savedLocal);
    const nextSummary = computeCourseSummary(savedLocal.levels);
    setSelectedLevelNumber(nextSummary.currentLevel);
    setIsAdjustingPath(false);

    if (isAuthenticated) {
      fetch("/api/course/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(savedLocal.profile),
      }).catch(() => {});
    }
  };

  const persistLevelUpdate = (payload, extraActivity = null) => {
    const nextState = saveLocalCourseLevelUpdate(payload);
    setCourseState(nextState);

    if (extraActivity) {
      try {
        recordActivity(extraActivity);
      } catch {
        // Ignore progress errors in restricted storage environments
      }
    }

    if (isAuthenticated) {
      fetch("/api/course/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
  };

  const handleSavePracticeStep = ({ levelNumber, stepCompleted, practiceModeUsed, xpEarned }) => {
    persistLevelUpdate({
      levelNumber,
      stepCompleted,
      practiceModeUsed,
      xpEarned,
    });
  };

  const handleRecordQuizDraw = ({ levelNumber, seenQuestionIds, lastAttemptIds }) => {
    persistLevelUpdate({
      levelNumber,
      seenQuestionIds,
      lastAttemptIds,
    });
  };

  const handleCompleteQuiz = ({
    levelNumber,
    tier,
    score,
    passed,
    stars,
    xpAwarded,
    practiceModeUsed,
  }) => {
    const existing = courseState.levels[levelNumber] || {};
    persistLevelUpdate(
      {
        levelNumber,
        tier,
        bestScore: Math.max(existing.bestScore || 0, score),
        mastered: Boolean(existing.mastered || passed),
        stars: Math.max(existing.stars || 0, stars),
        attemptsCount: (existing.attemptsCount || 0) + 1,
        xpEarned: (existing.xpEarned || 0) + xpAwarded,
        stepCompleted: 4,
        practiceModeUsed,
        quizScore: score,
      },
      {
        module: practiceModeUsed === "speak" ? "speaking" : "grammar",
        exerciseId: `course-level-${levelNumber}`,
        score: Math.round((score / 5) * 100),
        difficulty: tier,
        duration: 120,
        metadata: { courseLevel: levelNumber, passed },
      }
    );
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
    <div className="space-y-6">
      {/* Context Header Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#DCE7F5]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-sm text-[#173B67]">
            <Sparkles className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
            <span>
              Your Custom Path:{" "}
              <strong className="font-heading font-bold">
                {personaMeta.label} · {FOCUS_LABELS[courseState.profile.focus] || "Speaking & Writing"}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsAdjustingPath(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#DCE7F5] hover:border-[#4A75C5] text-xs font-semibold text-[#173B67] transition-colors cursor-pointer focus-accessible"
          >
            <SlidersHorizontal className="w-3 h-3 text-[#4A75C5]" aria-hidden="true" />
            <span>Adjust Path</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#F4F8FE] border border-[#DCE7F5]">
            <span className="text-xs font-bold text-[#173B67] whitespace-nowrap">
              Level {summary.currentLevel} of {summary.totalLevels} · {summary.totalXp} XP
            </span>
            <div className="w-20 h-2 bg-[#DCE7F5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#2563EB] rounded-full transition-all duration-300"
                style={{ width: `${Math.max(4, summary.percentComplete)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Narrow-Screen Quick View Toggle */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#F4F8FE] border border-[#DCE7F5] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("map")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mobileView === "map"
              ? "bg-[#173B67] text-white shadow-xs"
              : "text-[#4F6482] hover:text-[#173B67]"
          }`}
        >
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>Roadmap Map</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileView("lesson")}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            mobileView === "lesson"
              ? "bg-[#2563EB] text-white shadow-xs"
              : "text-[#4F6482] hover:text-[#173B67]"
          }`}
        >
          <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
          <span>Play Level {selectedLevelNumber}</span>
        </button>
      </div>

      {/* Main 2-Column Interactive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <div className={`lg:col-span-5 ${mobileView === "map" ? "block" : "hidden lg:block"}`}>
          <CourseWindingMap
            profile={courseState.profile}
            levelsProgress={courseState.levels}
            selectedLevelNumber={selectedLevelNumber}
            currentTargetLevel={summary.currentLevel}
            onSelectLevel={(lvl) => {
              setSelectedLevelNumber(lvl);
              setMobileView("lesson");
            }}
          />
        </div>

        <div className={`lg:col-span-7 lg:sticky lg:top-24 ${mobileView === "lesson" ? "block" : "hidden lg:block"}`}>
          <CourseLevelWorkspace
            key={`${selectedLevelNumber}-${courseState.profile.persona}-${courseState.profile.focus}`}
            levelNumber={selectedLevelNumber}
            profile={courseState.profile}
            levelProgress={courseState.levels[selectedLevelNumber]}
            onSavePracticeStep={handleSavePracticeStep}
            onRecordQuizDraw={handleRecordQuizDraw}
            onCompleteQuiz={handleCompleteQuiz}
            onGoToNextLevel={(nextLvl) => setSelectedLevelNumber(nextLvl)}
          />
        </div>
      </div>
    </div>
  );
}
