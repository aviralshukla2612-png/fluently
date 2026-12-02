import { Mic, Square, Loader2 } from "lucide-react";
import { VOICE_STATES } from "@/lib/voice/useVoiceEngine";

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

  return (
    <div className="flex flex-col items-center justify-center py-8 px-6 bg-[#F4F8FE] rounded-3xl gap-5 text-center">
      {/* Visual Ring Container */}
      <div className="relative flex items-center justify-center">
        {isRecording && (
          <>
            <span
              className="absolute w-24 h-24 rounded-full bg-[#DC2626]/20 animate-ping"
              aria-hidden="true"
            />
            <span
              className="absolute w-28 h-28 rounded-full bg-[#DC2626]/10 animate-pulse"
              aria-hidden="true"
            />
          </>
        )}

        {isRecording ? (
          <button
            type="button"
            onClick={onStop}
            className="relative z-10 w-20 h-20 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white flex flex-col items-center justify-center shadow-lg transition-transform hover:scale-105 focus-accessible cursor-pointer"
            aria-label="Stop recording audio"
          >
            <Square className="w-7 h-7 fill-current mb-0.5" aria-hidden="true" />
            <span className="text-[10px] uppercase font-bold tracking-wider">
              Stop
            </span>
          </button>
        ) : isProcessing ? (
          <div
            className="w-20 h-20 rounded-full bg-white text-[#4A75C5] flex flex-col items-center justify-center shadow-sm"
            aria-label="Processing audio recording"
          >
            <Loader2 className="w-7 h-7 animate-spin text-[#4A75C5]" aria-hidden="true" />
          </div>
        ) : (
          <button
            type="button"
            onClick={onStart}
            disabled={!canRecord}
            className={`relative z-10 w-20 h-20 rounded-full flex flex-col items-center justify-center transition-all duration-200 focus-accessible cursor-pointer ${
              canRecord
                ? "bg-[#173B67] hover:bg-[#102B4D] hover:scale-105 text-white shadow-[0_10px_30px_-8px_rgba(23,59,103,0.45)] ring-8 ring-[#B7D5F3]/50"
                : "bg-[#EAF2FC] text-[#7B8EA8] cursor-not-allowed"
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

      {/* Status & Live Waveform Bars */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-2">
          {isRecording && (
            <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-pulse" aria-hidden="true" />
          )}
          <span className="font-heading font-semibold text-lg text-[#173B67]">
            {isRecording
              ? `Recording ${formatSeconds(duration)}`
              : isPlayingRef
              ? "Listening to reference..."
              : isProcessing
              ? "Analyzing audio..."
              : state === VOICE_STATES.READY_TO_RECORD
              ? "Ready—tap microphone to speak"
              : "Tap microphone to record your attempt"}
          </span>
        </div>

        <p className="text-xs text-[#4F6482] max-w-sm">
          {isRecording
            ? "Speak naturally at a calm pace."
            : isPlayingRef
            ? "Recording resumes automatically once reference playback stops."
            : "Your audio stays locally in browser memory for instant replay."}
        </p>
      </div>
    </div>
  );
}
