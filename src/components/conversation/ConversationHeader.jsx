"use client";

import { useState } from "react";
import Link from "next/link";
import ScenarioSelectorModal from "./ScenarioSelectorModal";
import {
  ArrowLeft,
  Compass,
  RotateCcw,
  Award,
  SlidersHorizontal,
  Volume2,
  CheckCircle2,
  Globe,
  Info,
} from "lucide-react";
import { getLanguageConfig } from "@/lib/languages.js";

export default function ConversationHeader({
  scenario = {},
  scenarioId = "free",
  onSelectScenario = () => {},
  level = "intermediate",
  onChangeLevel = () => {},
  correctionMode = "gentle",
  onChangeCorrectionMode = () => {},
  // Language props
  language = "en",
  languageConfig = null,
  onChangeLanguage = () => {},
  hasVoiceForLanguage = true,
  voiceFallbackStatus = "exact",
  selectedVoice = null,
  onPreviewVoice = () => {},
  isPreviewPlaying = false,
  // Session actions
  onNewSession = () => {},
  onResetSession,
  onRequestSummary = () => {},
  messagesCount = 0,
  messageCount = 0,
  onOpenScenarioSelector,
}) {
  const [isScenarioModalOpen, setIsScenarioModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const effectiveCount = messageCount || messagesCount;
  const canRequestSummary = effectiveCount >= 3;
  const currentLang = languageConfig || getLanguageConfig(language);
  const handleReset = onNewSession || onResetSession || (() => {});
  const handleOpenScenario = onOpenScenarioSelector || (() => setIsScenarioModalOpen(true));

  return (
    <div className="flex flex-col gap-3 border-b border-[#DCE7F5] pb-4">
      {/* Top Row: Title, Scenario, Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center flex-wrap gap-2 sm:gap-3">
          {/* Go Back to Home */}
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F8FE]/70 text-[#4F6482] hover:text-[#173B67] hover:border-[#B7D5F3] hover:bg-[#F4F8FE] text-xs font-semibold transition-colors focus-accessible shadow-xs shrink-0"
            title="Go back to Home"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back</span>
          </Link>

          {/* Scenario Selector */}
          <button
            type="button"
            onClick={handleOpenScenario}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F4F8FE] border border-[#173B67]/12 text-[#173B67] hover:border-[#B7D5F3] hover:bg-white text-xs font-semibold transition-colors focus-accessible shadow-xs"
            title="Click to switch conversation scenario"
          >
            <Compass className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
            <span className="truncate max-w-[140px] sm:max-w-none">{scenario.name || "Free Conversation"}</span>
            <span className="text-[10px] text-[#4F6482] bg-[#F4F8FE]/70 px-1.5 py-0.5 rounded">
              Change
            </span>
          </button>

          {/* English Focus Badge */}
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F8FE] border border-[#B7D5F3]/70 text-[#173B67] text-xs font-semibold">
            <Globe className="w-3.5 h-3.5 text-[#4A75C5]" aria-hidden="true" />
            <span>English</span>
          </span>

          <span className="text-xs font-medium text-[#4F6482] capitalize hidden md:inline">
            • {level} Level
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Options / Settings Toggle */}
          <button
            type="button"
            onClick={() => setIsSettingsOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors focus-accessible ${
              isSettingsOpen
                ? "bg-[#173B67] text-white border-[#173B67]"
                : "bg-white border-[#DCE7F5] text-[#4F6482] hover:text-[#173B67]"
            }`}
            title="Level, voice, and feedback options"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Options</span>
          </button>

          {/* Request Summary Button */}
          {canRequestSummary && (
            <button
              type="button"
              onClick={onRequestSummary}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#B7D5F3] text-[#173B67] hover:bg-[#F4F8FE] text-xs font-semibold transition-colors focus-accessible shadow-xs"
              title="Generate educational session summary"
            >
              <Award className="w-3.5 h-3.5 text-[#15803D]" aria-hidden="true" />
              <span className="hidden sm:inline">Summary</span>
            </button>
          )}

          {/* New Session Button */}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#F4F8FE]/70 text-[#4F6482] hover:text-[#173B67] hover:bg-[#F4F8FE] text-xs font-medium transition-colors focus-accessible shadow-xs"
            title="Start new conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Expandable Options Tray (Voice, Level & Feedback) */}
      {isSettingsOpen && (
        <div className="p-4 bg-[#F4F8FE] border border-[#173B67]/12 rounded-2xl flex flex-col gap-4 text-xs animate-in fade-in duration-200">
          {/* Row 1: English Spoken Voice Check */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[#DCE7F5]">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-[#173B67]" aria-hidden="true" />
                <span className="font-semibold text-[#173B67]">Spoken English Voice:</span>
              </div>
              <div className="text-[11px] text-[#4F6482]">
                {voiceFallbackStatus === "exact" || voiceFallbackStatus === "subtag" || voiceFallbackStatus === "regional-fallback" ? (
                  <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Active Voice: <strong>{selectedVoice?.name || "System English"}</strong>
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[#4F6482]">
                    <Info className="w-3.5 h-3.5 shrink-0 text-[#4A75C5]" />
                    <span>Browser default English voice active.</span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPreviewVoice?.(currentLang.sampleText)}
              disabled={isPreviewPlaying}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors shrink-0 self-start sm:self-auto focus-accessible ${
                isPreviewPlaying
                  ? "bg-[#173B67] text-white border-[#173B67]"
                  : "bg-white border-[#B7D5F3] text-[#173B67] hover:bg-[#F4F8FE]"
              }`}
              title="Hear how the AI tutor speaks English"
            >
              <Volume2 className={`w-3.5 h-3.5 ${isPreviewPlaying ? "text-white animate-pulse" : "text-[#4A75C5]"}`} />
              <span>{isPreviewPlaying ? "Speaking..." : "Test Voice"}</span>
            </button>
          </div>

          {/* Row 3: Level & Feedback Mode */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Proficiency Level */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#173B67]">Tutor Level:</span>
              <div className="flex items-center gap-1 bg-[#F4F8FE]/70 p-0.5 rounded-lg">
                {["beginner", "intermediate", "advanced"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => onChangeLevel(lvl)}
                    className={`px-2.5 py-1 rounded text-xs capitalize transition-colors focus-accessible ${
                      level === lvl
                        ? "bg-[#173B67] text-white font-semibold"
                        : "text-[#4F6482] hover:text-[#173B67]"
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Correction Mode */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-[#173B67]">Feedback:</span>
              <div className="flex items-center gap-1 bg-[#F4F8FE]/70 p-0.5 rounded-lg">
                {[
                  { id: "natural", label: "Natural Flow" },
                  { id: "gentle", label: "Gentle" },
                  { id: "tutor", label: "Full Tutor" },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => onChangeCorrectionMode(mode.id)}
                    className={`px-2.5 py-1 rounded text-xs transition-colors focus-accessible ${
                      correctionMode === mode.id
                        ? "bg-[#173B67] text-white font-semibold"
                        : "text-[#4F6482] hover:text-[#173B67]"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scenario Selector Modal */}
      <ScenarioSelectorModal
        isOpen={isScenarioModalOpen}
        currentScenarioId={scenarioId}
        onSelectScenario={onSelectScenario}
        onClose={() => setIsScenarioModalOpen(false)}
      />
    </div>
  );
}
