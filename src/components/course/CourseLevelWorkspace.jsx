"use client";

import { useState, useRef, useEffect } from "react";
import {
  Play,
  Square,
  Mic,
  PenLine,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  RotateCcw,
  Volume2,
  Trophy,
  BookOpen,
} from "lucide-react";
import { getPersonalizedLevelContent } from "@/data/course/curriculum.js";
import {
  startLevelQuiz,
  checkSingleQuizAnswer,
  scoreCompletedQuiz,
  evaluateSpeakWriteInput,
  queuePendingCourseTravel,
} from "@/lib/course/courseEngine.js";
import { speakText, cancelSpeech, isSpeechSynthesisSupported } from "@/lib/voice/tts.js";
import {
  startSpeechRecognition,
  abortSpeechRecognition,
  isSpeechRecognitionSupported,
} from "@/lib/voice/speechRecognition.js";

const WAVEFORM_BARS = [16, 28, 20, 34, 24, 38, 18, 30, 36, 22, 28, 18, 32, 24, 20, 30];

export default function CourseLevelWorkspace({
  levelNumber,
  profile,
  levelProgress,
  onSavePracticeStep,
  onRecordQuizDraw,
  onCompleteQuiz,
  onGoToNextLevel,
  onReturnToMap,
}) {
  const level = getPersonalizedLevelContent(levelNumber, profile);

  const [activeStep, setActiveStep] = useState(1); // 1: Teach, 2: Example, 3: Speak/Write, 4: 5/5 Test
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Step 3 Speak / Write state
  const [practiceMode, setPracticeMode] = useState(
    profile?.focus === "writing" ? "write" : "speak"
  );
  const [practiceText, setPracticeText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [micMessage, setMicMessage] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [practiceFeedback, setPracticeFeedback] = useState(null);
  const recognizerRef = useRef(null);
  const timerRef = useRef(null);

  // Step 4 Quiz state
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState(false);
  const [expectedDisplay, setExpectedDisplay] = useState("");
  const [answersLog, setAnswersLog] = useState([]);
  const [quizSummary, setQuizSummary] = useState(null);
  const [quizValidation, setQuizValidation] = useState("");
  const [autoRedirectPaused, setAutoRedirectPaused] = useState(false);

  const pendingTravelNextLevel =
    quizSummary?.passed && quizSummary?.unlockedNextLevel
      ? quizSummary.unlockedNextLevel
      : null;

  useEffect(() => {
    if (!pendingTravelNextLevel || autoRedirectPaused) return undefined;
    const timer = setTimeout(() => {
      if (typeof onReturnToMap === "function") {
        onReturnToMap();
      } else if (typeof onGoToNextLevel === "function") {
        onGoToNextLevel(pendingTravelNextLevel);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, [pendingTravelNextLevel, autoRedirectPaused, onReturnToMap, onGoToNextLevel]);

  useEffect(() => {
    return () => {
      cancelSpeech();
      abortSpeechRecognition();
      clearInterval(timerRef.current);
    };
  }, []);

  const stopAudioPlayback = () => {
    cancelSpeech();
    setIsPlayingAudio(false);
  };

  const handlePlayExample = (sentenceText) => {
    if (isPlayingAudio) {
      stopAudioPlayback();
      return;
    }
    setIsPlayingAudio(true);
    if (isSpeechSynthesisSupported()) {
      speakText(sentenceText, {
        rate: 0.96,
        lang: "en-US",
        onEnd: () => setIsPlayingAudio(false),
        onError: () => setIsPlayingAudio(false),
      });
    } else {
      setTimeout(() => setIsPlayingAudio(false), 1800);
    }
  };

  const stopVoiceCapture = () => {
    clearInterval(timerRef.current);
    if (recognizerRef.current) {
      recognizerRef.current.stop();
      recognizerRef.current = null;
    }
    setIsRecording(false);
  };

  const handleToggleVoiceRecord = () => {
    if (isRecording) {
      stopVoiceCapture();
      return;
    }

    setMicMessage("");
    setPracticeFeedback(null);

    if (!isSpeechRecognitionSupported()) {
      setMicMessage(
        "Voice transcription isn't supported in this browser — type your spoken sentence below or click 'Type instead'."
      );
      return;
    }

    setIsRecording(true);
    setRecordingSeconds(0);

    timerRef.current = setInterval(() => {
      setRecordingSeconds((prev) => {
        if (prev + 1 >= 30) {
          stopVoiceCapture();
          return 30;
        }
        return prev + 1;
      });
    }, 1000);

    recognizerRef.current = startSpeechRecognition({
      lang: "en-US",
      continuous: true,
      interimResults: true,
      onInterimResult: (_chunk, info) => {
        if (info?.fullText) {
          setPracticeText(info.fullText);
        }
      },
      onFinalResult: (finalText) => {
        if (finalText) {
          setPracticeText(finalText);
        }
      },
      onError: (err) => {
        setMicMessage(err?.message || "Could not access microphone. You can type your sentence below.");
        stopVoiceCapture();
      },
      onEnd: () => {
        clearInterval(timerRef.current);
        setIsRecording(false);
      },
    });
  };

  const handleAnalyzePractice = async () => {
    if (isRecording) stopVoiceCapture();
    setIsEvaluating(true);

    const localEval = evaluateSpeakWriteInput({
      text: practiceText,
      mode: practiceMode,
      levelDef: level,
    });

    if (!localEval.accepted) {
      setPracticeFeedback(localEval);
      setIsEvaluating(false);
      return;
    }

    try {
      const res = await fetch("/api/course/evaluate-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelNumber,
          mode: practiceMode,
          text: practiceText,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPracticeFeedback(data.result || localEval);
      } else {
        setPracticeFeedback(localEval);
      }
    } catch {
      setPracticeFeedback(localEval);
    } finally {
      setIsEvaluating(false);
      onSavePracticeStep({
        levelNumber,
        stepCompleted: 3,
        practiceModeUsed: practiceMode,
        xpEarned: (levelProgress?.xpEarned || 0) + (localEval.xpBonus || 0),
      });
    }
  };

  const launchFreshQuiz = () => {
    stopAudioPlayback();
    if (isRecording) stopVoiceCapture();

    const draw = startLevelQuiz({
      levelNumber,
      profile,
      levelProgress,
    });

    setQuizQuestions(draw.questions);
    setQuizIndex(0);
    setSelectedOption(null);
    setTypedAnswer("");
    setIsSubmitted(false);
    setIsCurrentCorrect(false);
    setExpectedDisplay("");
    setAnswersLog([]);
    setQuizSummary(null);
    setQuizValidation("");
    setActiveStep(4);

    onRecordQuizDraw({
      levelNumber,
      seenQuestionIds: draw.nextSeenQuestionIds,
      lastAttemptIds: draw.nextLastAttemptIds,
    });
  };

  const currentQuestion = quizQuestions[quizIndex];

  const handleCheckQuizQuestion = (pickedOptionOverride = null) => {
    if (!currentQuestion || isSubmitted) return;

    const effectiveSelectedOption =
      typeof pickedOptionOverride === "string"
        ? pickedOptionOverride
        : selectedOption;

    if (currentQuestion.type === "fill_blank") {
      if (!typedAnswer.trim()) {
        setQuizValidation("Please type your answer before checking.");
        return;
      }
    } else if (!effectiveSelectedOption) {
      setQuizValidation("Please choose one option.");
      return;
    }

    setQuizValidation("");
    const check = checkSingleQuizAnswer(currentQuestion, {
      selectedOption: effectiveSelectedOption,
      typedAnswer,
    });

    setIsCurrentCorrect(check.isCorrect);
    setExpectedDisplay(check.expectedDisplay);
    setIsSubmitted(true);
    setAnswersLog((prev) => [
      ...prev,
      {
        question: currentQuestion,
        isCorrect: check.isCorrect,
        expectedDisplay: check.expectedDisplay,
      },
    ]);
  };

  const handleNextQuizQuestion = () => {
    if (quizIndex < quizQuestions.length - 1) {
      setQuizIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTypedAnswer("");
      setIsSubmitted(false);
      setIsCurrentCorrect(false);
      setExpectedDisplay("");
      setQuizValidation("");
    } else {
      const correctCount = answersLog.filter((a) => a.isCorrect).length;
      const summary = scoreCompletedQuiz({
        levelNumber,
        scoreCount: correctCount,
        totalCount: quizQuestions.length || 5,
      });
      setQuizSummary(summary);
      if (summary.passed && summary.unlockedNextLevel) {
        queuePendingCourseTravel({
          fromLevel: levelNumber,
          toLevel: summary.unlockedNextLevel,
        });
        setAutoRedirectPaused(false);
      }
      onCompleteQuiz({
        ...summary,
        practiceModeUsed: practiceMode,
      });
    }
  };

  const formatTimer = (sec) => `00:${String(sec).padStart(2, "0")}`;

  const renderCompactRecapBar = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
      <div className="p-3.5 rounded-xl bg-[#F4F8FE] border border-[#DCE7F5]">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#4A75C5] mb-1">
          Teach Rule
        </div>
        <p className="text-xs text-[#173B67] font-medium leading-relaxed">
          {level.shortRule}
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-[#F4F8FE] border border-[#DCE7F5] flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#4A75C5]">
            {level.personaLabel} Example
          </span>
          <button
            type="button"
            onClick={() => handlePlayExample(level.primaryExample?.sentence)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#173B67] hover:text-[#4A75C5] cursor-pointer focus-accessible"
          >
            {isPlayingAudio ? (
              <>
                <Square className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
                <span>Listen</span>
              </>
            )}
          </button>
        </div>
        <p className="text-xs text-[#173B67] italic leading-relaxed">
          &ldquo;{level.primaryExample?.sentence}&rdquo;
        </p>
      </div>
    </div>
  );

  return (
    <div className="bg-white border border-[#DCE7F5] rounded-2xl p-5 sm:p-7 shadow-[0_18px_40px_-20px_rgba(23,59,103,0.16)]">
      {/* Level Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E6EFFA] pb-4 mb-5">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#4A75C5] border border-[#B7D5F3]/70">
              {level.tier === "easy"
                ? "Tier 1 · Easy"
                : level.tier === "medium"
                ? "Tier 2 · Medium"
                : "Tier 3 · Difficult"}
            </span>
            <span className="text-xs font-medium text-[#7B8EA8]">
              Chapter {level.chapter} · {level.chapterTitle}
            </span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-[26px] text-[#173B67] mt-1.5">
            Level {level.levelNumber} · {level.title}
          </h2>
        </div>

        {levelProgress?.mastered ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#BBF7D0] text-xs font-semibold text-[#15803D]">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>5/5 Mastered</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F8FE] border border-[#DCE7F5] text-xs font-semibold text-[#4F6482]">
            <span>Best: {levelProgress?.bestScore || 0}/5</span>
          </span>
        )}
      </div>

      {/* 4-Step Flow Stepper */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
        {[
          { step: 1, label: "1. Teach Rule" },
          { step: 2, label: "2. Real-Life Example" },
          { step: 3, label: "3. Speak / Write" },
          { step: 4, label: "4. 5/5 Test" },
        ].map((item, idx) => {
          const isActive = activeStep === item.step;
          return (
            <div key={item.step} className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (item.step === 4) {
                    if (quizQuestions.length === 0) {
                      launchFreshQuiz();
                    } else {
                      setActiveStep(4);
                    }
                  } else {
                    setActiveStep(item.step);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer focus-accessible whitespace-nowrap border ${
                  isActive
                    ? "bg-[#173B67] text-white border-[#173B67] shadow-xs"
                    : "bg-[#F4F8FE]/80 text-[#4F6482] border-[#DCE7F5] hover:border-[#4A75C5] hover:text-[#173B67]"
                }`}
              >
                {item.label}
              </button>
              {idx < 3 && (
                <ArrowRight className="w-3.5 h-3.5 text-[#9BB2D1] shrink-0" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      {/* STEP 1: TEACH RULE */}
      {activeStep === 1 && (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-[#F4F8FE] border border-[#B7D5F3]/70 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4A75C5]">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>Core Formula</span>
            </div>
            <p className="font-heading font-bold text-lg sm:text-xl text-[#173B67]">
              {level.shortRule}
            </p>
            <p className="text-sm text-[#4F6482] leading-relaxed">
              {level.explanation}
            </p>
          </div>

          {/* Common Trap Side-by-Side */}
          <div className="rounded-2xl border border-[#DCE7F5] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>Common Trap to Avoid</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#BE123C]">
                  Avoid Saying
                </span>
                <p className="text-sm font-medium text-[#881337] mt-1 line-through">
                  {level.commonTrap?.wrong}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0]">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#15803D]">
                  Say Instead
                </span>
                <p className="text-sm font-semibold text-[#14532D] mt-1">
                  {level.commonTrap?.right}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#4F6482] leading-relaxed">
              <strong>Why:</strong> {level.commonTrap?.why}
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] text-white text-sm font-semibold transition-colors cursor-pointer focus-accessible shadow-sm"
            >
              <span>Next: Real-Life {level.personaLabel} Examples</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: PERSONA REAL-LIFE EXAMPLES */}
      {activeStep === 2 && (
        <div className="space-y-5">
          {/* Primary Persona Audio Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F4F8FE] border border-[#B7D5F3] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4A75C5]">
                {level.personaLabel} Real-Life Example
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white text-[#173B67] border border-[#DCE7F5]">
                {level.personaBadge}
              </span>
            </div>

            <p className="font-heading font-semibold text-xl sm:text-2xl text-[#173B67] leading-snug">
              &ldquo;{level.primaryExample?.sentence}&rdquo;
            </p>

            {/* Audio Player + Waveform */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => handlePlayExample(level.primaryExample?.sentence)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer focus-accessible shadow-sm"
              >
                {isPlayingAudio ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Stop Audio</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Listen to Pronunciation</span>
                  </>
                )}
              </button>

              <div className="flex items-center gap-1 h-7" aria-hidden="true">
                {WAVEFORM_BARS.map((h, i) => (
                  <span
                    key={i}
                    className={`w-1 rounded-full transition-all duration-200 ${
                      isPlayingAudio ? "bg-[#2563EB] animate-pulse" : "bg-[#9BB2D1]"
                    }`}
                    style={{ height: `${Math.max(8, h * 0.65)}px` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4F6482] pt-2 border-t border-[#DCE7F5]">
              <span className="font-semibold text-[#173B67]">
                Key focus: {level.primaryExample?.focus}
              </span>
              <span>— {level.primaryExample?.note}</span>
            </div>
          </div>

          {/* Bonus Cross-Situation Examples */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#7B8EA8]">
              Also Seen in Other Situations
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {level.secondaryExamples.map((ex) => (
                <div
                  key={ex.personaLabel}
                  className="p-4 rounded-xl border border-[#DCE7F5] bg-white space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase text-[#4A75C5]">
                      {ex.personaLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => handlePlayExample(ex.sentence)}
                      className="text-xs text-[#4F6482] hover:text-[#173B67] cursor-pointer"
                      aria-label={`Listen to ${ex.personaLabel} example`}
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm font-medium text-[#173B67]">
                    &ldquo;{ex.sentence}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className="text-xs font-semibold text-[#4F6482] hover:text-[#173B67] cursor-pointer"
            >
              ← Back to Rule
            </button>
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] text-white text-sm font-semibold transition-colors cursor-pointer focus-accessible shadow-sm"
            >
              <span>Next: Speak / Write Practice</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: SPEAK / WRITE PRACTICE WITH MIC RECORDING + TYPE FALLBACK */}
      {activeStep === 3 && (
        <div>
          {renderCompactRecapBar()}

          <div className="rounded-2xl border border-[#DCE7F5] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EAF2FD] text-[#173B67]">
                Step 3 of 4 · {practiceMode === "speak" ? "Voice Practice (+20 XP)" : "Writing Practice (+10 XP)"}
              </span>

              <button
                type="button"
                onClick={() => {
                  if (isRecording) stopVoiceCapture();
                  setPracticeMode((prev) => (prev === "speak" ? "write" : "speak"));
                  setMicMessage("");
                }}
                className="text-xs font-semibold text-[#4A75C5] hover:text-[#173B67] underline cursor-pointer focus-accessible"
              >
                {practiceMode === "speak"
                  ? "Can't talk right now? Type instead"
                  : "Want +10 bonus XP? Speak instead"}
              </button>
            </div>

            <div>
              <h3 className="font-heading font-bold text-base sm:text-lg text-[#173B67]">
                {level.activeSpeakWritePrompt}
              </h3>
              {Array.isArray(level.hintWords) && level.hintWords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] font-medium text-[#7B8EA8]">Helpful cues:</span>
                  {level.hintWords.map((hint) => (
                    <button
                      key={hint}
                      type="button"
                      onClick={() =>
                        setPracticeText((prev) =>
                          prev ? `${prev.trim()} ${hint}` : hint
                        )
                      }
                      className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F4F8FE] border border-[#DCE7F5] text-[#173B67] hover:border-[#4A75C5] cursor-pointer"
                    >
                      {hint}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mic Recording Panel */}
            {practiceMode === "speak" && (
              <div className="p-4 rounded-2xl border-2 border-dashed border-[#9BB2D1] bg-[#F4F8FE]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <button
                    type="button"
                    onClick={handleToggleVoiceRecord}
                    aria-label={isRecording ? "Stop voice recording" : "Click to record voice"}
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0 transition-all cursor-pointer focus-accessible ${
                      isRecording
                        ? "bg-[#DC2626] animate-pulse shadow-[0_0_0_6px_rgba(220,38,38,0.2)]"
                        : "bg-[#2563EB] hover:bg-[#1D4ED8] shadow-[0_8px_20px_-6px_rgba(37,99,235,0.5)]"
                    }`}
                  >
                    {isRecording ? (
                      <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                    ) : (
                      <Mic className="w-5 h-5" aria-hidden="true" />
                    )}
                  </button>
                  <div>
                    <div className="font-heading font-bold text-sm sm:text-base text-[#173B67]">
                      {isRecording ? "Listening... Speak clearly now" : "Click to Record Voice"}
                    </div>
                    <p className="text-xs text-[#4F6482]">
                      Max 30s · Transcribes &amp; checks your sentence against this rule
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="flex items-center gap-1 h-7" aria-hidden="true">
                    {WAVEFORM_BARS.slice(0, 12).map((h, i) => (
                      <span
                        key={i}
                        className={`w-1 rounded-full ${
                          isRecording ? "bg-[#2563EB] animate-pulse" : "bg-[#9BB2D1]"
                        }`}
                        style={{ height: `${Math.max(6, h * 0.55)}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[#173B67]">
                    {formatTimer(recordingSeconds)} / 00:30
                  </span>
                </div>
              </div>
            )}

            {micMessage && (
              <p className="text-xs text-[#B45309] bg-[#FEF3C7] border border-[#FDE68A] px-3 py-2 rounded-xl">
                {micMessage}
              </p>
            )}

            {/* Shared Editable Sentence Transcript / Typing Box */}
            <div className="space-y-1.5">
              <label
                htmlFor="course-practice-sentence"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#7B8EA8]"
              >
                {practiceMode === "speak"
                  ? "Your Spoken Transcript (or edit manually)"
                  : "Type Your Practice Sentence"}
              </label>
              <div className="relative">
                <input
                  id="course-practice-sentence"
                  type="text"
                  value={practiceText}
                  onChange={(e) => setPracticeText(e.target.value)}
                  placeholder={`Example: ${level.primaryExample?.sentence || ""}`}
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE7F5] bg-white text-sm text-[#173B67] focus:outline-none focus:border-[#4A75C5]"
                />
                {practiceMode === "write" && (
                  <PenLine
                    className="w-4 h-4 text-[#9BB2D1] absolute right-3.5 top-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                )}
              </div>
            </div>

            {/* Instant Feedback Result */}
            {practiceFeedback && (
              <div
                className={`p-4 rounded-xl border space-y-1.5 ${
                  !practiceFeedback.accepted
                    ? "bg-[#FFF1F2] border-[#FECDD3] text-[#881337]"
                    : practiceFeedback.hasCaution
                    ? "bg-[#FEF3C7] border-[#FDE68A] text-[#78350F]"
                    : "bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{practiceFeedback.feedback}</span>
                </div>
                {practiceFeedback.aiSuggestion && (
                  <p className="text-xs leading-relaxed opacity-90">
                    {practiceFeedback.aiSuggestion}
                  </p>
                )}
                {practiceFeedback.tip && (
                  <p className="text-[11px] opacity-80">{practiceFeedback.tip}</p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={launchFreshQuiz}
                className="text-xs font-semibold text-[#4F6482] hover:text-[#173B67] cursor-pointer"
              >
                Skip straight to 5/5 Test →
              </button>

              <div className="flex items-center gap-2.5">
                {practiceFeedback?.accepted ? (
                  <button
                    type="button"
                    onClick={launchFreshQuiz}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold cursor-pointer shadow-sm"
                  >
                    <span>Start 5/5 Test</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isEvaluating}
                    onClick={handleAnalyzePractice}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer shadow-sm"
                  >
                    <span>
                      {isEvaluating ? "Checking..." : "Analyze & Continue"}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: RANDOMIZED NON-REPEATING 5/5 TEST */}
      {activeStep === 4 && (
        <div>
          {renderCompactRecapBar()}

          {quizSummary ? (
            <div className="rounded-2xl border border-[#DCE7F5] p-6 space-y-5 bg-[#F4F8FE]/50">
              <div className="text-center space-y-2">
                <div
                  className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center ${
                    quizSummary.passed
                      ? "bg-[#15803D] text-white shadow-[0_14px_30px_-10px_rgba(21,128,61,0.45)]"
                      : "bg-[#FEF3C7] text-[#B45309]"
                  }`}
                >
                  {quizSummary.passed ? (
                    <Trophy className="w-7 h-7" aria-hidden="true" />
                  ) : (
                    <RotateCcw className="w-7 h-7" aria-hidden="true" />
                  )}
                </div>

                <h3 className="font-heading font-bold text-2xl text-[#173B67]">
                  {quizSummary.passed
                    ? `5/5 Mastered! Level ${levelNumber} Cleared`
                    : `You scored ${quizSummary.score} / 5`}
                </h3>
                <p className="text-sm text-[#4F6482]">
                  {quizSummary.passed
                    ? quizSummary.unlockedNextLevel
                      ? `Level ${quizSummary.unlockedNextLevel} is now unlocked on your roadmap! (+${quizSummary.xpAwarded} XP)`
                      : "Incredible — you mastered the entire 55-Level Fluently Course!"
                    : `Score 5/5 to unlock Level ${levelNumber + 1}. Review what tripped you up below, then try 5 fresh non-repeating questions.`}
                </p>
              </div>

              {/* Per-question diagnostic breakdown */}
              <div className="space-y-2">
                {answersLog.map((entry, idx) => (
                  <div
                    key={entry.question.id || idx}
                    className={`p-3 rounded-xl border text-xs ${
                      entry.isCorrect
                        ? "bg-white border-[#BBF7D0]"
                        : "bg-[#FFF1F2] border-[#FECDD3]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 font-semibold text-[#173B67]">
                      <span>
                        {idx + 1}. {entry.question.prompt}
                      </span>
                      {entry.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="w-4 h-4 text-[#BE123C] shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    {!entry.isCorrect && (
                      <p className="mt-1 text-[#881337]">
                        <strong>Correct:</strong> {entry.expectedDisplay} —{" "}
                        {entry.question.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {quizSummary.passed && quizSummary.unlockedNextLevel && (
                <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#173B67]">
                  <div className="flex items-center gap-2 font-semibold">
                    <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                    <span>
                      {autoRedirectPaused
                        ? `Level ${quizSummary.unlockedNextLevel} unlocked on your Roadmap.`
                        : `Returning to Roadmap in 2s to travel from Level ${levelNumber} to Level ${quizSummary.unlockedNextLevel}…`}
                    </span>
                  </div>
                  {!autoRedirectPaused && (
                    <button
                      type="button"
                      onClick={() => setAutoRedirectPaused(true)}
                      className="text-[11px] font-bold text-[#2563EB] hover:text-[#173B67] underline cursor-pointer"
                    >
                      Stay on Summary
                    </button>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="text-xs font-semibold text-[#4F6482] hover:text-[#173B67] cursor-pointer"
                >
                  ← Review Rule
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoRedirectPaused(true);
                      launchFreshQuiz();
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#DCE7F5] bg-white hover:border-[#4A75C5] text-sm font-semibold text-[#173B67] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {quizSummary.passed
                        ? "Practice 5 Fresh Questions"
                        : "Try 5 New Random Questions"}
                    </span>
                  </button>

                  {quizSummary.passed && quizSummary.unlockedNextLevel && (
                    <button
                      type="button"
                      onClick={() => {
                        setAutoRedirectPaused(true);
                        if (typeof onReturnToMap === "function") {
                          onReturnToMap();
                        } else if (typeof onGoToNextLevel === "function") {
                          onGoToNextLevel(quizSummary.unlockedNextLevel);
                        }
                      }}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] text-white text-sm font-semibold cursor-pointer shadow-sm"
                    >
                      <span>
                        {typeof onReturnToMap === "function"
                          ? `Travel to Level ${quizSummary.unlockedNextLevel} on Map`
                          : `Continue to Level ${quizSummary.unlockedNextLevel}`}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : currentQuestion ? (
            <div className="rounded-2xl border border-[#DCE7F5] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#4A75C5] border border-[#DCE7F5]">
                  Question {quizIndex + 1} of {quizQuestions.length} · Non-Repeating Random
                </span>
                <span className="text-[11px] font-semibold text-[#4F6482] bg-[#F4F8FE] px-2.5 py-0.5 rounded-full">
                  5/5 required to unlock Level {Math.min(55, levelNumber + 1)}
                </span>
              </div>

              <h3 className="font-heading font-bold text-lg text-[#173B67] leading-snug">
                {currentQuestion.prompt}
              </h3>

              {currentQuestion.type === "fill_blank" ? (
                <input
                  type="text"
                  disabled={isSubmitted}
                  value={typedAnswer}
                  onChange={(e) => {
                    setTypedAnswer(e.target.value);
                    setQuizValidation("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleCheckQuizQuestion();
                    }
                  }}
                  placeholder="Type your exact answer and press Enter..."
                  className="w-full px-4 py-3 rounded-xl border border-[#DCE7F5] text-sm text-[#173B67] focus:outline-none focus:border-[#4A75C5]"
                />
              ) : (
                <div className="space-y-2.5">
                  {currentQuestion.options?.map((opt, idx) => {
                    const isPicked = selectedOption === opt;
                    const isRightOpt = isSubmitted && opt === currentQuestion.correctAnswer;
                    const isWrongPick = isSubmitted && isPicked && !isCurrentCorrect;

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => {
                          setSelectedOption(opt);
                          handleCheckQuizQuestion(opt);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left text-sm transition-all ${
                          isSubmitted ? "cursor-default" : "cursor-pointer"
                        } focus-accessible ${
                          isRightOpt
                            ? "bg-[#ECFDF5] border-[#15803D] text-[#14532D] font-semibold"
                            : isWrongPick
                            ? "bg-[#FFF1F2] border-[#BE123C] text-[#881337]"
                            : isPicked
                            ? "bg-[#EAF2FD] border-[#2563EB] text-[#173B67] font-semibold"
                            : "bg-white border-[#DCE7F5] text-[#173B67] hover:border-[#4A75C5] hover:bg-[#F4F8FE]/50"
                        }`}
                      >
                        <span
                          className={`font-mono-num text-xs font-bold w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                            isRightOpt
                              ? "bg-[#15803D] border-[#15803D] text-white"
                              : isWrongPick
                              ? "bg-[#BE123C] border-[#BE123C] text-white"
                              : "bg-[#F4F8FE] border-[#DCE7F5]"
                          }`}
                        >
                          {isRightOpt ? (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : isWrongPick ? (
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            String.fromCharCode(65 + idx)
                          )}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {quizValidation && (
                <p className="text-xs text-[#BE123C] font-medium">{quizValidation}</p>
              )}

              {isSubmitted && (
                <div
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                    isCurrentCorrect
                      ? "bg-[#ECFDF5] border-[#BBF7D0] text-[#14532D]"
                      : "bg-[#FFF1F2] border-[#FECDD3] text-[#881337]"
                  }`}
                >
                  <strong>
                    {isCurrentCorrect
                      ? "Correct!"
                      : `Not quite — correct answer: "${expectedDisplay}".`}
                  </strong>{" "}
                  {currentQuestion.explanation}
                </div>
              )}

              <div className="flex justify-end pt-2">
                {!isSubmitted ? (
                  currentQuestion.type === "fill_blank" ? (
                    <button
                      type="button"
                      onClick={() => handleCheckQuizQuestion()}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#173B67] hover:bg-[#1E4A7D] text-white text-sm font-semibold cursor-pointer shadow-sm"
                    >
                      <span>Check Answer</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : null
                ) : (
                  <button
                    type="button"
                    onClick={handleNextQuizQuestion}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold cursor-pointer shadow-sm"
                  >
                    <span>
                      {quizIndex < quizQuestions.length - 1
                        ? "Next Question"
                        : "Finish & See Score"}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
