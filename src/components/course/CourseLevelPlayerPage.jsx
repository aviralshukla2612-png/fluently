"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, Sparkles, ArrowRight } from "lucide-react";
import { getPersonaMeta } from "@/data/course/personas.js";
import { useCourseState } from "@/lib/course/useCourseState.js";
import CourseLevelWorkspace from "./CourseLevelWorkspace";

const FOCUS_LABELS = {
  speaking: "Speaking Focus",
  writing: "Writing Focus",
  both: "Speaking & Writing",
};

export default function CourseLevelPlayerPage({ levelNumber }) {
  const router = useRouter();
  const safeLevelNumber = Math.max(1, Math.min(55, Number(levelNumber) || 1));

  const {
    courseState,
    summary,
    savePracticeStep,
    recordQuizDraw,
    completeQuiz,
  } = useCourseState();

  const levelProgress = courseState.levels[safeLevelNumber];
  const isUnlocked = Boolean(levelProgress?.unlocked);
  const personaMeta = getPersonaMeta(courseState.profile?.persona);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Top Back-to-Roadmap & Progress Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE7F5]">
        <Link
          href="/course"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#DCE7F5] hover:border-[#4A75C5] text-xs font-semibold text-[#173B67] transition-colors focus-accessible"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
          <span>Back to 55-Level Roadmap</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F6482]">
            <Sparkles className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
            <span>
              {personaMeta.label} · {FOCUS_LABELS[courseState.profile?.focus] || "Speaking & Writing"}
            </span>
          </span>
          <span className="text-xs font-bold text-[#173B67] px-3 py-1 rounded-full bg-[#F4F8FE] border border-[#DCE7F5]">
            Level {safeLevelNumber} of 55 · {summary.totalXp} XP
          </span>
        </div>
      </div>

      {/* Lock Guard if user visits a locked URL directly */}
      {!isUnlocked ? (
        <div className="bg-white border border-[#DCE7F5] rounded-2xl p-8 text-center space-y-4 shadow-[0_18px_40px_-20px_rgba(23,59,103,0.16)]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F4F8FE] border border-[#B7D5F3] text-[#4A75C5] flex items-center justify-center">
            <Lock className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="font-heading font-bold text-2xl text-[#173B67]">
            Level {safeLevelNumber} is currently locked
          </h1>
          <p className="text-sm text-[#4F6482] max-w-md mx-auto">
            Score <strong>5/5</strong> on Level {Math.max(1, safeLevelNumber - 1)} first to unlock this lesson and advance your path.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href={`/course/level/${summary.currentLevel}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] text-white text-sm font-semibold transition-colors"
            >
              <span>Go to Current Level {summary.currentLevel}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/course"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#DCE7F5] bg-white hover:border-[#4A75C5] text-sm font-semibold text-[#173B67] transition-colors"
            >
              <span>View Full Roadmap</span>
            </Link>
          </div>
        </div>
      ) : (
        <CourseLevelWorkspace
          key={`${safeLevelNumber}-${courseState.profile?.persona}-${courseState.profile?.focus}`}
          levelNumber={safeLevelNumber}
          profile={courseState.profile}
          levelProgress={levelProgress}
          onSavePracticeStep={savePracticeStep}
          onRecordQuizDraw={recordQuizDraw}
          onCompleteQuiz={completeQuiz}
          onGoToNextLevel={(nextLvl) => router.push(`/course/level/${nextLvl}`)}
          onReturnToMap={() => router.push("/course")}
        />
      )}
    </div>
  );
}
