"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth/useAuth";
import {
  normalizeCourseProfile,
  mergeCourseProgressMap,
  computeCourseSummary,
  loadLocalCourseState,
  saveLocalCourseProfile,
  saveLocalCourseLevelUpdate,
  resetLocalCourseProgress,
} from "./courseEngine.js";
import { recordActivity } from "@/lib/learning/progressService.js";

export function useCourseState() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [courseState, setCourseState] = useState(() => loadLocalCourseState());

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
      } catch {
        // Keep local state if cloud sync fails
      }
    };

    loadCloudCourse();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated]);

  const completeOnboarding = useCallback(
    async (nextProfile, options = {}) => {
      const resetProgress = Boolean(options?.resetProgress || nextProfile?.resetProgress);
      const savedLocal = saveLocalCourseProfile(nextProfile, { resetProgress });
      setCourseState(savedLocal);

      if (isAuthenticated) {
        const req = fetch("/api/course/state", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...savedLocal.profile, resetProgress }),
        }).catch(() => {});
        if (resetProgress) {
          await req;
        }
      }

      return savedLocal;
    },
    [isAuthenticated]
  );

  const restartCourse = useCallback(async () => {
    const resetState = resetLocalCourseProgress(courseState.profile);
    setCourseState(resetState);

    if (isAuthenticated) {
      await fetch("/api/course/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...resetState.profile, resetProgress: true }),
      }).catch(() => {});
    }

    return resetState;
  }, [courseState.profile, isAuthenticated]);

  const persistLevelUpdate = useCallback(
    (payload, extraActivity = null) => {
      const nextState = saveLocalCourseLevelUpdate(payload);
      setCourseState(nextState);

      if (extraActivity) {
        try {
          recordActivity(extraActivity);
        } catch {
          // Ignore storage fallback issues
        }
      }

      if (isAuthenticated) {
        fetch("/api/course/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }).catch(() => {});
      }

      return nextState;
    },
    [isAuthenticated]
  );

  const savePracticeStep = useCallback(
    ({ levelNumber, stepCompleted, practiceModeUsed, xpEarned }) => {
      persistLevelUpdate({
        levelNumber,
        stepCompleted,
        practiceModeUsed,
        xpEarned,
      });
    },
    [persistLevelUpdate]
  );

  const recordQuizDraw = useCallback(
    ({ levelNumber, seenQuestionIds, lastAttemptIds }) => {
      persistLevelUpdate({
        levelNumber,
        seenQuestionIds,
        lastAttemptIds,
      });
    },
    [persistLevelUpdate]
  );

  const completeQuiz = useCallback(
    ({ levelNumber, tier, score, passed, stars, xpAwarded, practiceModeUsed }) => {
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
    },
    [courseState.levels, persistLevelUpdate]
  );

  const summary = computeCourseSummary(courseState.levels);

  return {
    courseState,
    summary,
    completeOnboarding,
    restartCourse,
    savePracticeStep,
    recordQuizDraw,
    completeQuiz,
  };
}
