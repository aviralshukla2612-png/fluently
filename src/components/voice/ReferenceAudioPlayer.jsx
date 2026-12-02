import { Volume2, Square, Globe, ChevronDown } from "lucide-react";
import { VOICE_STATES } from "@/lib/voice/useVoiceEngine";
import { DEFAULT_SPEED_OPTIONS } from "@/data/sentences";

export default function ReferenceAudioPlayer({
  sentence,
  state,
  playbackSpeed,
  onSpeedChange,
  onPlay,
  onStop,
  voices = [],
  selectedVoice = null,
  onVoiceChange,
  disabled = false,
}) {
  const isPlaying = state === VOICE_STATES.PLAYING_REFERENCE;
  const isRecording = state === VOICE_STATES.RECORDING;

  return (
    <div className="flex flex-col gap-5 pb-2">
      {/* Subtle Metadata Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5 text-[#4F6482]">
          <span className="font-semibold uppercase tracking-[0.16em] text-[#4A75C5]">
            {sentence?.category || "Target Sentence"}
          </span>
          <span className="text-[#B7D5F3]" aria-hidden="true">•</span>
          <span className="inline-flex items-center gap-1 text-[#7B8EA8] font-medium">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{sentence?.language || "en-US"}</span>
          </span>
        </div>

        {sentence?.difficulty && (
          <span className="text-[11px] font-semibold text-[#173B67] bg-[#F4F8FE] px-3 py-1 rounded-full">
            {sentence.difficulty}
          </span>
        )}
      </div>

      {/* Monumental Open Target Phrase */}
      <div className="flex flex-col gap-3">
        <p className="font-heading font-semibold text-2xl sm:text-[34px] text-[#173B67] leading-[1.18] tracking-tight">
          “{sentence?.text || "…"}”
        </p>

        {sentence?.phonetic && (
          <p className="text-xs sm:text-sm font-mono-num text-[#4A75C5] tracking-wide">
            {sentence.phonetic}
          </p>
        )}

        {sentence?.contextNote && (
          <p className="text-xs sm:text-sm text-[#4F6482] border-l-[3px] border-[#4A75C5]/35 pl-3.5 py-0.5 leading-relaxed">
            {sentence.contextNote}
          </p>
        )}
      </div>

      {/* Flowing Acoustic Liquid Wave Ribbon */}
      <div
        className={`relative w-full h-9 overflow-hidden transition-opacity duration-500 ${
          isPlaying || isRecording ? "water-playing opacity-100" : "opacity-80"
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 2880 64"
          preserveAspectRatio="none"
          className="water-flow-line-a absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <path
            d="M0,32 C240,10 480,10 720,32 C960,54 1200,54 1440,32 C1680,10 1920,10 2160,32 C2400,54 2640,54 2880,32"
            fill="none"
            stroke="#4A75C5"
            strokeOpacity={isPlaying || isRecording ? "0.6" : "0.28"}
            strokeWidth="2"
          />
        </svg>
        <svg
          viewBox="0 0 2880 64"
          preserveAspectRatio="none"
          className="water-flow-line-b absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <path
            d="M0,32 C120,14 240,14 360,32 C480,50 600,50 720,32 C840,14 960,14 1080,32 C1200,50 1320,50 1440,32 C1560,14 1680,14 1800,32 C1920,50 2040,50 2160,32 C2280,14 2400,14 2520,32 C2640,50 2760,50 2880,32"
            fill="none"
            stroke="#B7D5F3"
            strokeOpacity={isPlaying || isRecording ? "0.95" : "0.65"}
            strokeWidth="1.75"
          />
        </svg>
      </div>

      {/* Unified Open Reference Audio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex flex-wrap items-center gap-4">
          {isPlaying ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#173B67] text-white text-xs sm:text-sm font-semibold hover:bg-[#102B4D] transition-colors focus-accessible cursor-pointer"
              aria-label="Stop reference sentence audio"
            >
              <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>Stop Playback</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPlay}
              disabled={disabled || isRecording}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] text-white text-xs sm:text-sm font-semibold hover:bg-[#3D65B3] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_10px_24px_-8px_rgba(74,117,197,0.55)] focus-accessible cursor-pointer"
              aria-label="Play reference sentence audio"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Listen to Reference</span>
            </button>
          )}

          {/* Speed Underline Tabs */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-semibold text-[11px] uppercase tracking-wider text-[#7B8EA8] mr-1">
              Speed
            </span>
            {DEFAULT_SPEED_OPTIONS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => onSpeedChange(spd)}
                disabled={isRecording}
                className={`font-mono-num px-2 py-1 text-xs font-semibold border-b-2 transition-colors focus-accessible cursor-pointer ${
                  playbackSpeed === spd
                    ? "text-[#173B67] border-[#4A75C5]"
                    : "text-[#7B8EA8] border-transparent hover:text-[#173B67]"
                } disabled:opacity-40 disabled:cursor-not-allowed`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Sleek Voice Model Selector */}
        {voices.length > 1 && (
          <div className="relative inline-flex items-center">
            <label htmlFor="voice-select" className="sr-only">
              Select reference voice
            </label>
            <select
              id="voice-select"
              value={selectedVoice?.name || ""}
              onChange={(e) => {
                const found = voices.find((v) => v.name === e.target.value);
                if (found && onVoiceChange) onVoiceChange(found);
              }}
              disabled={isRecording}
              className="appearance-none bg-[#F4F8FE] hover:bg-[#EAF2FC] rounded-full pl-3.5 pr-8 py-1.5 text-xs font-medium text-[#173B67] focus-accessible max-w-[210px] truncate cursor-pointer transition-colors disabled:opacity-50"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 text-[#4F6482] pointer-events-none absolute right-3"
              aria-hidden="true"
            />
          </div>
        )}
      </div>
    </div>
  );
}
