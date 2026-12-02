import {
  Volume2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { VOICE_STATES } from "@/lib/voice/useVoiceEngine";

export default function VoiceStatus({ state, errorMessage, recognitionError }) {
  if (state === VOICE_STATES.ERROR || errorMessage) {
    return (
      <div
        role="alert"
        aria-live="assertive"
        className="flex items-start gap-2.5 px-4 py-3 bg-[#F8E8E5] border border-[#A5413B]/25 rounded-2xl text-xs text-[#A5413B]"
      >
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          {errorMessage || "An unexpected error occurred during audio capture."}
        </p>
      </div>
    );
  }

  if (state === VOICE_STATES.PLAYING_REFERENCE) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#4A75C5]"
      >
        <Volume2 className="w-3.5 h-3.5 animate-pulse shrink-0" aria-hidden="true" />
        <span>Playing native reference…</span>
      </div>
    );
  }

  if (state === VOICE_STATES.READY_TO_RECORD) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#15803D]"
      >
        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Ready — press record to shadow</span>
      </div>
    );
  }

  if (state === VOICE_STATES.RECORDING) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-semibold text-[#D94A64]"
      >
        <span className="w-2 h-2 rounded-full bg-[#D94A64] animate-ping shrink-0" aria-hidden="true" />
        <span>Listening live — speak clearly</span>
      </div>
    );
  }

  if (state === VOICE_STATES.PROCESSING) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#4F6482]"
      >
        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4A75C5] shrink-0" aria-hidden="true" />
        <span>Finalizing take &amp; transcript…</span>
      </div>
    );
  }

  if (state === VOICE_STATES.COMPLETED) {
    return (
      <div role="status" aria-live="polite" className="inline-flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-[#15803D]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Take captured</span>
        </span>
        {recognitionError && (
          <span className="text-[11px] text-[#7B8EA8]">({recognitionError})</span>
        )}
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 text-xs text-[#7B8EA8]"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-[#B7D5F3]" aria-hidden="true" />
      <span>Listen to the reference or press record</span>
    </div>
  );
}
