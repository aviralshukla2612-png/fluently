"use client";

import { useState } from "react";
import { REFERENCE_SENTENCES } from "@/data/sentences";
import { useVoiceEngine } from "@/lib/voice/useVoiceEngine";
import { useAIFeedback } from "@/lib/ai/useAIFeedback.js";
import ReferenceAudioPlayer from "./ReferenceAudioPlayer";
import RecordingControls from "./RecordingControls";
import TranscriptPanel from "./TranscriptPanel";
import RecordedAudioPlayer from "./RecordedAudioPlayer";
import VoiceStatus from "./VoiceStatus";
import ScoreSummary from "./ScoreSummary";
import WordComparison from "./WordComparison";
import AttemptHistory from "./AttemptHistory";
import AIFeedbackPanel from "./AIFeedbackPanel";
import { ChevronRight, RotateCcw } from "lucide-react";

const SHADOWING_STEPS = [
  {
    num: "01",
    title: "Absorb the melody",
    desc: "Play once at 1x speed and notice where native speakers link words.",
  },
  {
    num: "02",
    title: "Shadow aloud smoothly",
    desc: "Press Record and match natural rhythm instead of isolated sounds.",
  },
  {
    num: "03",
    title: "Compare & refine",
    desc: "Replay your take alongside word alignment and AI coaching cues.",
  },
];

export default function VoicePractice() {
  const [activeSentenceIndex, setActiveSentenceIndex] = useState(0);
  const sentence = REFERENCE_SENTENCES[activeSentenceIndex] || REFERENCE_SENTENCES[0];

  const {
    state,
    playbackSpeed,
    setPlaybackSpeed,
    voices,
    selectedVoice,
    setSelectedVoice,
    playReference,
    stopReference,
    startRecording,
    stopRecording,
    resetSession,
    clearAttemptHistory,
    recordingDuration,
    recordedAudio,
    currentScore,
    attempts,
    interimTranscript,
    finalTranscript,
    recognitionError,
    errorMessage,
    capabilities,
    setSentence,
  } = useVoiceEngine({ initialSentence: sentence });

  const {
    status: aiStatus,
    feedback: aiFeedback,
    error: aiError,
    requestFeedback,
    retryFeedback,
    resetFeedback,
  } = useAIFeedback();

  const handleSelectSentence = (idx) => {
    resetFeedback();
    setActiveSentenceIndex(idx);
    setSentence(REFERENCE_SENTENCES[idx]);
  };

  const handleNextSentence = () => {
    const nextIdx = (activeSentenceIndex + 1) % REFERENCE_SENTENCES.length;
    handleSelectSentence(nextIdx);
  };

  const handleResetSession = () => {
    resetFeedback();
    resetSession();
  };

  const handleRequestAIFeedback = () => {
    if (!currentScore || currentScore.status === "unscorable") return;
    const latestAttempt = attempts[attempts.length - 1];
    requestFeedback({
      referenceText: sentence.text,
      transcriptText: finalTranscript,
      attemptId: latestAttempt?.id || `attempt-${Date.now()}`,
      difficulty: sentence.difficulty,
      contextNote: sentence.contextNote,
    });
  };

  return (
    <div className="flex flex-col gap-7 pb-12">
      {/* Clean Studio Drill Bar & Integrated Live Status */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#173B67]/10 pb-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono-num text-sm font-semibold text-[#4A75C5]">
              {String(activeSentenceIndex + 1).padStart(2, "0")}/
              {String(REFERENCE_SENTENCES.length).padStart(2, "0")}
            </span>
            <h2 className="font-heading font-semibold text-lg text-[#173B67]">
              Sentence {activeSentenceIndex + 1} of {REFERENCE_SENTENCES.length}
            </h2>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#4A75C5] bg-[#F4F8FE] px-2.5 py-0.5 rounded-full">
              Unit 1
            </span>
          </div>

          <span className="hidden sm:inline text-[#B7D5F3]" aria-hidden="true">
            |
          </span>

          <VoiceStatus
            state={state}
            errorMessage={errorMessage}
            recognitionError={recognitionError}
          />
        </div>

        {/* Drill Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 shrink-0">
          {REFERENCE_SENTENCES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectSentence(idx)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors focus-accessible cursor-pointer ${
                activeSentenceIndex === idx
                  ? "bg-[#173B67] text-white"
                  : "bg-[#F4F8FE] text-[#4F6482] hover:text-[#173B67] hover:bg-[#EAF2FC]"
              }`}
            >
              Drill {idx + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={handleNextSentence}
            className="p-1.5 rounded-full bg-[#F4F8FE] text-[#4F6482] hover:text-[#173B67] hover:bg-[#EAF2FC] transition-colors focus-accessible ml-1 cursor-pointer"
            title="Next sentence"
            aria-label="Next sentence"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Asymmetric Open Two-Column Acoustic Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Primary Practice Stage */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <ReferenceAudioPlayer
            sentence={sentence}
            state={state}
            playbackSpeed={playbackSpeed}
            onSpeedChange={setPlaybackSpeed}
            onPlay={playReference}
            onStop={stopReference}
            voices={voices}
            selectedVoice={selectedVoice}
            onVoiceChange={setSelectedVoice}
            disabled={!capabilities.ttsSupported}
          />

          <RecordingControls
            state={state}
            duration={recordingDuration}
            onStart={() => {
              resetFeedback();
              startRecording();
            }}
            onStop={stopRecording}
            disabled={!capabilities.recordingSupported}
          />

          <RecordedAudioPlayer
            key={recordedAudio?.audioUrl || "empty"}
            recordedAudio={recordedAudio}
            onRetry={handleResetSession}
          />

          {currentScore && (
            <div className="flex flex-col gap-6 pt-2">
              <ScoreSummary result={currentScore} />
              <WordComparison alignment={currentScore.alignment} />
              <AIFeedbackPanel
                status={aiStatus}
                feedback={aiFeedback}
                error={aiError}
                onRequest={handleRequestAIFeedback}
                onRetry={retryFeedback}
              />
            </div>
          )}
        </div>

        {/* Right Companion Stream & Editorial Guide */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <TranscriptPanel
            interimTranscript={interimTranscript}
            finalTranscript={finalTranscript}
            recognitionSupported={capabilities.recognitionSupported}
            recognitionError={recognitionError}
            state={state}
          />

          <AttemptHistory
            attempts={attempts}
            currentSentenceId={sentence.id}
            onClearHistory={clearAttemptHistory}
          />

          {/* Clean Numbered Shadowing Guide + Integrated Reset */}
          <div className="bg-[#F4F8FE]/70 rounded-3xl p-6 sm:p-7 flex flex-col gap-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
                Technique
              </p>
              <h3 className="font-heading font-semibold text-lg text-[#173B67] mt-1">
                The Shadowing Method
              </h3>
            </div>

            <div className="divide-y divide-[#173B67]/10">
              {SHADOWING_STEPS.map((step) => (
                <div key={step.num} className="py-3.5 first:pt-0 last:pb-0 flex items-baseline gap-4">
                  <span className="font-mono-num text-xs font-semibold text-[#4A75C5] shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#173B67]">{step.title}</p>
                    <p className="text-xs text-[#4F6482] mt-0.5 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#173B67]/10 flex items-center justify-between text-xs text-[#4F6482]">
              <span>Ready for a clean slate?</span>
              <button
                type="button"
                onClick={handleResetSession}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-xs font-semibold text-[#173B67] hover:bg-[#EAF2FC] transition-colors focus-accessible cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Reset Exercise</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
