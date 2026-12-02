import { Volume2, Square, Globe } from "lucide-react";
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
    <div className="pb-6 border-b border-[#173B67]/10 flex flex-col gap-5">
      {/* Metadata Line */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2.5 text-[#4F6482]">
          <span className="font-semibold uppercase tracking-wider text-[#4A75C5]">
            {sentence?.category || "Target Sentence"}
          </span>
          <span className="text-[#B7D5F3]">•</span>
          <span className="inline-flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-[#7B8EA8]" aria-hidden="true" />
            <span>{sentence?.language || "en-US"}</span>
          </span>
        </div>

        {sentence?.difficulty && (
          <span className="text-xs font-medium text-[#173B67] bg-[#F4F8FE] px-2.5 py-0.5 rounded-full">
            {sentence.difficulty}
          </span>
        )}
      </div>

      {/* Open Monumental Reference Sentence */}
      <div className="flex flex-col gap-2">
        <p className="font-heading font-semibold text-2xl sm:text-3xl text-[#173B67] leading-snug tracking-tight">
          “{sentence?.text || "..."}”
        </p>

        {sentence?.phonetic && (
          <p className="text-xs sm:text-sm font-mono-num text-[#4A75C5]">
            {sentence.phonetic}
          </p>
        )}

        {sentence?.contextNote && (
          <p className="text-xs sm:text-sm text-[#4F6482] border-l-2 border-[#B7D5F3] pl-3 mt-1">
            {sentence.contextNote}
          </p>
        )}
      </div>

      {/* Open Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          {isPlaying ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#173B67] text-white text-xs sm:text-sm font-semibold hover:bg-[#102B4D] transition-colors focus-accessible cursor-pointer"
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
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A75C5] text-white text-xs sm:text-sm font-semibold hover:bg-[#3D65B3] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_6px_18px_-6px_rgba(74,117,197,0.5)] focus-accessible cursor-pointer"
              aria-label="Play reference sentence audio"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Listen to Reference</span>
            </button>
          )}
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-[11px] uppercase tracking-wider text-[#7B8EA8]">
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

        {voices.length > 1 && (
          <div className="w-full sm:w-auto flex items-center gap-2 text-xs">
            <label htmlFor="voice-select" className="text-[#7B8EA8] text-[11px] uppercase font-semibold">
              Voice
            </label>
            <select
              id="voice-select"
              value={selectedVoice?.name || ""}
              onChange={(e) => {
                const found = voices.find((v) => v.name === e.target.value);
                if (found && onVoiceChange) onVoiceChange(found);
              }}
              disabled={isRecording}
              className="bg-[#F4F8FE] border border-[#B7D5F3]/60 rounded-full px-3 py-1 text-xs text-[#173B67] focus-accessible max-w-[200px] truncate"
            >
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  );
}
