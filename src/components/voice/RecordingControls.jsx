import { Mic, Square, Loader2 } from "lucide-react";
import { VOICE_STATES } from "@/lib/voice/useVoiceEngine";

const WAVE_BAR_HEIGHTS = [
  28, 52, 38, 76, 48, 92, 62, 84, 44, 88, 58, 72, 36, 66, 46, 30,
];

function formatSeconds(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function RecordingControls({
  state,
  duration,
  onStart,
  onStop,
  disabled = false,
}) {
  const isRecording = state === VOICE_STATES.RECORDING;
  const isPlayingRef = state === VOICE_STATES.PLAYING_REFERENCE;
  const isProcessing = state === VOICE_STATES.PROCESSING;
  const canRecord = !disabled && !isPlayingRef && !isProcessing;

  const isWaveActive = isRecording || isPlayingRef;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#173B67] text-white p-6 sm:p-8 shadow-[0_24px_48px_-24px_rgba(23,59,103,0.45)]">
      {/* Subtle Ambient Cobalt Highlight */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#4A75C5]/25 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Mic Trigger + Status Copy */}
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="relative flex items-center justify-center shrink-0">
            {isRecording && (
              <>
                <span
                  className="absolute w-24 h-24 rounded-full bg-[#D94A64]/25 animate-ping"
                  aria-hidden="true"
                />
                <span
                  className="absolute w-28 h-28 rounded-full bg-[#D94A64]/10 animate-pulse"
                  aria-hidden="true"
                />
              </>
            )}

            {isRecording ? (
              <button
                type="button"
                onClick={onStop}
                className="relative z-10 w-20 h-20 rounded-full bg-[#D94A64] hover:bg-[#C23952] text-white flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-105 focus-accessible cursor-pointer"
                aria-label="Stop recording audio"
              >
                <Square className="w-6 h-6 fill-current mb-0.5" aria-hidden="true" />
                <span className="text-[10px] uppercase font-bold tracking-wider">
                  Stop
                </span>
              </button>
            ) : isProcessing ? (
              <div
                className="w-20 h-20 rounded-full bg-white/10 border border-white/20 text-[#B7D5F3] flex items-center justify-center"
                aria-label="Processing audio recording"
              >
                <Loader2 className="w-7 h-7 animate-spin" aria-hidden="true" />
              </div>
            ) : (
              <button
                type="button"
                onClick={onStart}
                disabled={!canRecord}
                className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 focus-accessible cursor-pointer ${
                  canRecord
                    ? "bg-[#4A75C5] hover:bg-[#5A85D6] hover:scale-105 text-white shadow-[0_12px_32px_-8px_rgba(74,117,197,0.65)] ring-8 ring-white/10"
                    : "bg-white/10 text-white/40 cursor-not-allowed"
                }`}
                aria-label="Start recording your voice"
              >
                <Mic className="w-7 h-7 mb-0.5" aria-hidden="true" />
                <span className="text-[10px] uppercase font-bold tracking-wider">
                  Record
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-center sm:justify-start gap-2.5">
              {isRecording && (
                <span className="font-mono-num text-sm font-semibold px-2.5 py-0.5 rounded-full bg-[#D94A64]/20 text-[#FFD6DD]">
                  {formatSeconds(duration)}
                </span>
              )}
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B7D5F3]">
                {isRecording
                  ? "Live Capture"
                  : isPlayingRef
                  ? "Model Audio"
                  : isProcessing
                  ? "Analyzing Take"
                  : "Voice Studio"}
              </span>
            </div>

            <h3 className="font-heading font-semibold text-xl sm:text-2xl text-white leading-snug">
              {isRecording
                ? "Speak naturally as you shadow…"
                : isPlayingRef
                ? "Listening to native cadence"
                : isProcessing
                ? "Finalizing recording & transcript"
                : state === VOICE_STATES.READY_TO_RECORD
                ? "Your turn — tap Record to echo"
                : "Tap microphone to record your take"}
            </h3>

            <p className="text-xs text-[#B7D5F3]/80 max-w-sm">
              {isRecording
                ? "Match sentence rhythm and stressed syllables at a relaxed pace."
                : isPlayingRef
                ? "Capture unlocks automatically as soon as playback finishes."
                : "Audio stays local in browser memory for instant side-by-side playback."}
            </p>
          </div>
        </div>

        {/* Minimal Acoustic Equalizer Bars */}
        <div
          className={`flex items-center justify-center gap-1.5 h-14 px-2 shrink-0 ${
            isWaveActive ? "wave-active" : ""
          }`}
          aria-hidden="true"
        >
          {WAVE_BAR_HEIGHTS.map((pct, i) => (
            <span
              key={i}
              style={{
                height: `${pct}%`,
                animationDelay: `${(i % 6) * 110}ms`,
              }}
              className={`wave-bar w-1 rounded-full transition-colors ${
                isRecording
                  ? "bg-[#B7D5F3]"
                  : isPlayingRef
                  ? "bg-[#4A75C5]"
                  : "bg-white/20"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
