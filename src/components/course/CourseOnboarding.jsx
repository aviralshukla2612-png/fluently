"use client";

import { useState } from "react";
import {
  GraduationCap,
  Briefcase,
  Laptop,
  Handshake,
  Globe,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  Zap,
  Compass,
} from "lucide-react";
import {
  COURSE_PERSONAS,
  COURSE_GOALS,
  COURSE_FOCUS_OPTIONS,
  PLACEMENT_QUESTIONS,
  computePlacementStartLevel,
  getPersonaMeta,
} from "@/data/course/personas.js";

const PERSONA_ICONS = {
  student: GraduationCap,
  job_seeker: Briefcase,
  working_pro: Laptop,
  business: Handshake,
  everyday: Globe,
};

function SpeakWaveIcon({ className = "w-7 h-7" }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="11" width="2.4" height="6" rx="1.2" fill="currentColor" opacity="0.65" />
      <rect x="7.5" y="7" width="2.4" height="14" rx="1.2" fill="currentColor" opacity="0.85" />
      <rect x="12" y="4" width="2.4" height="20" rx="1.2" fill="currentColor" />
      <rect x="16.5" y="8" width="2.4" height="12" rx="1.2" fill="currentColor" opacity="0.85" />
      <rect x="21" y="10.5" width="2.4" height="7" rx="1.2" fill="currentColor" opacity="0.65" />
    </svg>
  );
}

function WriteNibIcon({ className = "w-7 h-7" }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M15.8 5.2L22.8 12.2L12.6 22.4L5.2 22.8L5.6 15.4L15.8 5.2Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 7.5L20.5 14.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12.5 23.5H23"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function SpeakAndWriteIcon({ className = "w-7 h-7" }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left voice wave */}
      <rect x="2.5" y="11" width="2.2" height="6" rx="1.1" fill="currentColor" opacity="0.7" />
      <rect x="6.5" y="7.5" width="2.2" height="13" rx="1.1" fill="currentColor" />
      <rect x="10.5" y="10" width="2.2" height="8" rx="1.1" fill="currentColor" opacity="0.8" />
      {/* Right pen stroke */}
      <path
        d="M21.2 6.2L24.2 9.2L16.4 17L13 17.4L13.4 14L21.2 6.2Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 21.5H24"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.75"
      />
    </svg>
  );
}

const FOCUS_ICONS = {
  speaking: SpeakWaveIcon,
  writing: WriteNibIcon,
  both: SpeakAndWriteIcon,
};

export default function CourseOnboarding({
  initialProfile = null,
  onComplete,
  onCancel = null,
}) {
  const [step, setStep] = useState(1); // 1: persona, 2: goal, 3: focus, 4: starting point / placement
  const [persona, setPersona] = useState(initialProfile?.persona || "");
  const [goal, setGoal] = useState(initialProfile?.goal || "");
  const [focus, setFocus] = useState(initialProfile?.focus || "");

  // Optional 4-question placement check state
  const [inPlacementQuiz, setInPlacementQuiz] = useState(false);
  const [placementIdx, setPlacementIdx] = useState(0);
  const [placementScore, setPlacementScore] = useState(0);
  const [buildingPath, setBuildingPath] = useState(false);

  const selectedPersonaMeta = getPersonaMeta(persona || "job_seeker");

  const finalizeOnboarding = (finalStartLevel, finalFocus = focus, options = {}) => {
    setBuildingPath(true);
    setTimeout(() => {
      onComplete(
        {
          persona: persona || "job_seeker",
          goal: goal || "speaking_hesitation",
          focus: finalFocus || "both",
          startLevel: finalStartLevel,
          onboardingDone: true,
        },
        options
      );
    }, 550);
  };

  const handleSelectPersona = (id) => {
    setPersona(id);
    setTimeout(() => setStep(2), 180);
  };

  const handleSelectGoal = (goalObj) => {
    setGoal(goalObj.id);
    if (!focus) {
      setFocus(goalObj.recommendedFocus || "both");
    }
    setTimeout(() => setStep(3), 180);
  };

  const handleSelectFocus = (id) => {
    setFocus(id);
    setTimeout(() => setStep(4), 180);
  };

  const handlePlacementChoice = (selectedOpt) => {
    const q = PLACEMENT_QUESTIONS[placementIdx];
    const earned = selectedOpt === q.correctAnswer ? 1 : 0;
    const nextScore = placementScore + earned;
    setPlacementScore(nextScore);

    if (placementIdx < PLACEMENT_QUESTIONS.length - 1) {
      setTimeout(() => setPlacementIdx((prev) => prev + 1), 160);
    } else {
      const startLevel = computePlacementStartLevel(nextScore);
      finalizeOnboarding(startLevel);
    }
  };

  const progressPct = buildingPath ? 100 : Math.round((step / 4) * 100);

  if (buildingPath) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4 py-12 animate-fadeIn">
        <div className="w-16 h-16 rounded-2xl bg-[#173B67] text-white flex items-center justify-center shadow-[0_18px_40px_-14px_rgba(23,59,103,0.45)] mb-6">
          <Sparkles className="w-8 h-8 animate-pulse" aria-hidden="true" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4A75C5] mb-2">
          Personalizing Your 55-Level Course
        </p>
        <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] max-w-lg leading-tight">
          Building your{" "}
          <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
            {selectedPersonaMeta.label}
          </span>{" "}
          roadmap...
        </h2>
        <p className="text-sm text-[#4F6482] mt-3 max-w-md">
          Adapting chapter themes, real-life audio examples, and non-repeating 5/5 tests across Easy, Medium &amp; Difficult.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-2 sm:px-4 py-4 sm:py-8">
      {/* Top Progress Strip */}
      <div className="flex items-center justify-between gap-4 mb-8 sm:mb-10">
        <div className="w-24">
          {(step > 1 || inPlacementQuiz) ? (
            <button
              type="button"
              onClick={() => {
                if (inPlacementQuiz) {
                  setInPlacementQuiz(false);
                  setPlacementIdx(0);
                  setPlacementScore(0);
                } else {
                  setStep((prev) => Math.max(1, prev - 1));
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keep Current</span>
            </button>
          ) : (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A75C5]">
              Setup
            </span>
          )}
        </div>

        <div className="flex-1 max-w-xs flex flex-col items-center gap-1.5">
          <div className="w-full h-1.5 bg-[#DCE7F5] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#4A75C5] rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-[#4F6482]">
            {inPlacementQuiz
              ? `Skill Check ${placementIdx + 1} of ${PLACEMENT_QUESTIONS.length}`
              : `Step ${step} of 4`}
          </span>
        </div>

        <div className="min-w-24 text-right shrink-0">
          {!initialProfile?.onboardingDone ? (
            <button
              type="button"
              onClick={() => finalizeOnboarding(1, "both")}
              className="text-xs font-medium text-[#7B8EA8] hover:text-[#173B67] transition-colors focus-accessible cursor-pointer"
            >
              Skip setup
            </button>
          ) : (
            <button
              type="button"
              onClick={() =>
                finalizeOnboarding(1, initialProfile?.focus || focus || "both", {
                  resetProgress: true,
                })
              }
              className="text-xs font-semibold text-[#BE123C] hover:text-[#9F1239] transition-colors focus-accessible cursor-pointer whitespace-nowrap"
            >
              Restart from Level 1
            </button>
          )}
        </div>
      </div>

      {/* STEP 1: WHO ARE YOU? */}
      {step === 1 && !inPlacementQuiz && (
        <div className="text-center space-y-8">
          <div className="space-y-3 max-w-2xl mx-auto">
            <h1 className="font-heading font-bold text-3xl sm:text-5xl text-[#173B67] leading-[1.12] tracking-tight">
              Tell me who you are, so every lesson fits{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                your real life.
              </span>
            </h1>
            <p className="text-sm sm:text-base text-[#4F6482]">
              Pick what matches your day right now — zero forms, one quick tap.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {COURSE_PERSONAS.map((item) => {
              const Icon = PERSONA_ICONS[item.id] || Globe;
              const selected = persona === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectPersona(item.id)}
                  className={`relative group flex sm:flex-col items-center sm:justify-center gap-4 sm:gap-3 p-5 sm:py-7 sm:px-4 rounded-2xl text-left sm:text-center transition-all cursor-pointer focus-accessible border-2 ${
                    selected
                      ? "bg-[#EAF2FD] border-[#173B67] shadow-[0_14px_32px_-12px_rgba(23,59,103,0.28)]"
                      : "bg-white border-[#DCE7F5] hover:border-[#4A75C5] hover:bg-[#F4F8FE]/70 shadow-[0_8px_24px_-14px_rgba(23,59,103,0.12)]"
                  }`}
                >
                  {selected && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#173B67] text-white flex items-center justify-center">
                      <Check className="w-3 h-3" aria-hidden="true" />
                    </span>
                  )}
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      selected
                        ? "bg-[#173B67] text-white"
                        : "bg-[#F4F8FE] text-[#4A75C5] group-hover:bg-[#E1ECFC]"
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <div className="font-heading font-bold text-base text-[#173B67]">
                      {item.label}
                    </div>
                    <p className="text-xs text-[#4F6482] leading-snug">
                      {item.subtitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: WHY LEARN ENGLISH? (REACTS TO STEP 1) */}
      {step === 2 && !inPlacementQuiz && (
        <div className="text-center space-y-8">
          <div className="space-y-3 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F4F8FE] border border-[#B7D5F3]/70 text-xs font-medium text-[#173B67]">
              <Sparkles className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
              <span>{selectedPersonaMeta.coachGreeting}</span>
            </div>
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] leading-tight">
              What feels like your{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                biggest hurdle
              </span>{" "}
              right now?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {COURSE_GOALS.map((g) => {
              const selected = goal === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectGoal(g)}
                  className={`flex flex-col justify-between p-5 sm:p-6 rounded-2xl text-left transition-all cursor-pointer focus-accessible border-2 ${
                    selected
                      ? "bg-[#EAF2FD] border-[#173B67] shadow-[0_14px_30px_-14px_rgba(23,59,103,0.25)]"
                      : "bg-white border-[#DCE7F5] hover:border-[#4A75C5] hover:bg-[#F4F8FE]/70"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-heading font-bold text-base sm:text-lg text-[#173B67]">
                      {g.label}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 text-[#4A75C5] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-[#4F6482] mt-2 leading-relaxed">
                    {g.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 3: SPEAKING VS WRITING PRIORITY */}
      {step === 3 && !inPlacementQuiz && (
        <div className="text-center space-y-8">
          <div className="space-y-3 max-w-2xl mx-auto">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] leading-tight">
              What should we train first across your{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                55 levels?
              </span>
            </h2>
            <p className="text-sm text-[#4F6482]">
              Every level teaches rules + real {selectedPersonaMeta.label.toLowerCase()} examples, then lets you practice your way before the 5/5 test.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {COURSE_FOCUS_OPTIONS.map((opt) => {
              const Icon = FOCUS_ICONS[opt.id] || Sparkles;
              const selected = focus === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectFocus(opt.id)}
                  className={`relative flex flex-col items-center text-center p-6 rounded-2xl transition-all cursor-pointer focus-accessible border-2 ${
                    selected
                      ? "bg-[#EAF2FD] border-[#173B67] shadow-[0_14px_30px_-14px_rgba(23,59,103,0.25)]"
                      : "bg-white border-[#DCE7F5] hover:border-[#4A75C5] hover:bg-[#F4F8FE]/70"
                  }`}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#4A75C5] border border-[#B7D5F3]/70 mb-4">
                    {opt.badge}
                  </span>
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3.5 border transition-colors ${
                      selected
                        ? "bg-[#173B67] text-white border-[#173B67] shadow-[0_8px_20px_-6px_rgba(23,59,103,0.45)]"
                        : "bg-[#EAF2FD] text-[#173B67] border-[#B7D5F3]/80"
                    }`}
                  >
                    <Icon className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="font-heading font-bold text-lg text-[#173B67]">
                    {opt.label}
                  </div>
                  <p className="text-xs text-[#4F6482] mt-1.5 leading-relaxed">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 4: STARTING PATH CHOICE OR 60-SECOND PLACEMENT CHECK */}
      {step === 4 && !inPlacementQuiz && (
        <div className="text-center space-y-8">
          <div className="space-y-3 max-w-2xl mx-auto">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] leading-tight">
              Where would you like to{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                start climbing?
              </span>
            </h2>
            <p className="text-sm text-[#4F6482]">
              Start fresh from Level 1 (Sentence Basics, Articles &amp; Verbs) or take 4 fast questions to jump ahead.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() =>
                finalizeOnboarding(1, focus, {
                  resetProgress: Boolean(initialProfile?.onboardingDone),
                })
              }
              className="group flex flex-col justify-between p-6 rounded-2xl bg-white border-2 border-[#DCE7F5] hover:border-[#173B67] hover:bg-[#F4F8FE]/70 text-left transition-all cursor-pointer focus-accessible shadow-[0_12px_28px_-16px_rgba(23,59,103,0.16)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#15803D]">
                    Fresh Foundation
                  </span>
                  <Compass className="w-5 h-5 text-[#4A75C5]" aria-hidden="true" />
                </div>
                <h3 className="font-heading font-bold text-xl text-[#173B67]">
                  Start from Level 1 (Easy)
                </h3>
                <p className="text-xs sm:text-sm text-[#4F6482] mt-2 leading-relaxed">
                  Build rock-solid confidence from Sentence Basics, Articles (a/an/the), Verbs, and Prepositions up to Level 55.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4A75C5] group-hover:text-[#173B67]">
                <span>Reveal my roadmap</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlacementIdx(0);
                setPlacementScore(0);
                setInPlacementQuiz(true);
              }}
              className="group flex flex-col justify-between p-6 rounded-2xl bg-[#173B67] text-white text-left transition-all cursor-pointer focus-accessible shadow-[0_18px_40px_-14px_rgba(23,59,103,0.45)] hover:bg-[#1E4A7D]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-[#B7D5F3]">
                    Smart Placement · 60 sec
                  </span>
                  <Zap className="w-5 h-5 text-[#FACC15]" aria-hidden="true" />
                </div>
                <h3 className="font-heading font-bold text-xl text-white">
                  Quick 4-Question Skill Check
                </h3>
                <p className="text-xs sm:text-sm text-[#DCE7F5] mt-2 leading-relaxed">
                  Already know basic articles &amp; verbs? Answer 4 rapid questions to unlock up to Tier 2 Medium automatically.
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B7D5F3] group-hover:text-white">
                <span>Check my level</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </button>
          </div>
        </div>
      )}

      {/* OPTIONAL 4-QUESTION MINI PLACEMENT */}
      {inPlacementQuiz && (
        <div className="max-w-xl mx-auto bg-white border border-[#DCE7F5] rounded-2xl p-6 sm:p-8 shadow-[0_18px_40px_-18px_rgba(23,59,103,0.16)] space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
              Skill Check · Question {placementIdx + 1} / {PLACEMENT_QUESTIONS.length}
            </span>
            <span className="text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#173B67] capitalize">
              {PLACEMENT_QUESTIONS[placementIdx].tier}
            </span>
          </div>

          <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#173B67] leading-snug">
            {PLACEMENT_QUESTIONS[placementIdx].prompt}
          </h3>

          <div className="grid grid-cols-1 gap-2.5">
            {PLACEMENT_QUESTIONS[placementIdx].options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handlePlacementChoice(opt)}
                className="flex items-center gap-3 w-full px-4 py-3.5 rounded-xl border border-[#DCE7F5] bg-[#F4F8FE]/50 hover:bg-[#EAF2FD] hover:border-[#4A75C5] text-left text-sm font-medium text-[#173B67] transition-all cursor-pointer focus-accessible"
              >
                <span className="w-6 h-6 rounded-full bg-white border border-[#B7D5F3] text-xs font-bold text-[#4A75C5] flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
