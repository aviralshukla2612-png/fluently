import { MessageSquare, AlertCircle } from "lucide-react";
import { VOICE_STATES } from "@/lib/voice/useVoiceEngine";

export default function TranscriptPanel({
  interimTranscript,
  finalTranscript,
  recognitionSupported,
  recognitionError,
  state,
}) {
  const hasContent = !!(finalTranscript || interimTranscript);
  const isRecording = state === VOICE_STATES.RECORDING;

  return (
    <div className="bg-[#F4F8FE] rounded-3xl p-6 sm:p-7 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3 border-b border-[#173B67]/10 pb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquare className="w-4 h-4 text-[#4A75C5] shrink-0" aria-hidden="true" />
          <h3 className="font-heading font-semibold text-base text-[#173B67] truncate">
            Live Transcript
          </h3>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full whitespace-nowrap shrink-0 ${
            !recognitionSupported
              ? "bg-white/80 text-[#7B8EA8]"
              : isRecording
              ? "bg-[#173B67] text-white"
              : "bg-white text-[#4A75C5]"
          }`}
        >
          {isRecording && recognitionSupported && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#B7D5F3] animate-ping" aria-hidden="true" />
          )}
          <span>
            {!recognitionSupported
              ? "Audio Only"
              : isRecording
              ? "en-US Live"
              : "en-US Ready"}
          </span>
        </span>
      </div>

      {/* Open Canvas Transcript Stream (Zero Nested Borders) */}
      <div className="min-h-[108px] flex flex-col justify-center" aria-live="polite">
        {!recognitionSupported ? (
          <div className="flex items-start gap-2.5 text-xs text-[#4F6482]">
            <AlertCircle className="w-4 h-4 text-[#93621B] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#173B67]">Speech Recognition Unavailable</p>
              <p className="mt-1 leading-relaxed">
                This browser doesn&apos;t support live speech transcription. You can still record and replay your pronunciation cleanly below.
              </p>
            </div>
          </div>
        ) : hasContent ? (
          <div className="flex flex-col gap-1.5 text-base sm:text-lg leading-relaxed">
            {finalTranscript && (
              <p className="text-[#173B67] font-medium">
                “{finalTranscript}”
              </p>
            )}
            {interimTranscript && (
              <p className="text-[#4A75C5] italic animate-pulse">
                {interimTranscript}
              </p>
            )}
          </div>
        ) : isRecording ? (
          <div className="flex items-center gap-2.5 text-sm text-[#4A75C5] font-medium">
            <span className="w-2 h-2 rounded-full bg-[#4A75C5] animate-ping" aria-hidden="true" />
            <span>Listening for your spoken English…</span>
          </div>
        ) : (
          <p className="text-sm text-[#4F6482] leading-relaxed">
            Tap Record and speak at a comfortable pace—your spoken words will stream here live.
          </p>
        )}
      </div>

      {recognitionError && (
        <p className="text-xs text-[#93621B] border-l-2 border-[#93621B] pl-3 py-0.5">
          {recognitionError}
        </p>
      )}
    </div>
  );
}
