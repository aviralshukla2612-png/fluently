"use client";

import { useState, useRef } from "react";
import { Play, Pause, RotateCcw, Headphones } from "lucide-react";

export default function RecordedAudioPlayer({ recordedAudio, onRetry }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (!audioRef.current || !recordedAudio?.audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch((err) => {
        console.warn("[Player] Playback error:", err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || recordedAudio?.duration || 0);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const formatTime = (timeInSeconds) => {
    const mins = Math.floor(timeInSeconds / 60);
    const secs = Math.floor(timeInSeconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  if (!recordedAudio?.audioUrl) {
    return (
      <div className="flex items-center gap-2.5 px-2 py-1 text-xs text-[#7B8EA8]">
        <Headphones className="w-3.5 h-3.5 text-[#4A75C5]/70 shrink-0" aria-hidden="true" />
        <span>Instant side-by-side playback unlocks right after your first recorded take.</span>
      </div>
    );
  }

  const totalDur = duration || recordedAudio.duration || 0;
  const pct = totalDur > 0 ? Math.min(100, (currentTime / totalDur) * 100) : 0;

  return (
    <div className="bg-[#F4F8FE] rounded-3xl p-6 sm:p-7 flex flex-col gap-5">
      <audio
        ref={audioRef}
        src={recordedAudio.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <div className="flex items-center justify-between border-b border-[#173B67]/10 pb-3 text-xs">
        <span className="font-heading font-semibold text-sm text-[#173B67]">
          Your Recorded Take
        </span>
        <span className="font-mono-num text-[11px] font-medium text-[#4A75C5] bg-white px-2.5 py-0.5 rounded-full">
          Ready to Compare
        </span>
      </div>

      {/* Playback Controls & Track */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={togglePlay}
          className="w-12 h-12 rounded-full bg-[#173B67] hover:bg-[#102B4D] text-white flex items-center justify-center shrink-0 transition-colors focus-accessible cursor-pointer"
          aria-label={isPlaying ? "Pause recorded audio" : "Play recorded audio"}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-5 h-5 ml-0.5 fill-current" aria-hidden="true" />
          )}
        </button>

        <div className="flex-1 flex flex-col gap-1.5">
          <div className="w-full bg-white h-2 rounded-full overflow-hidden">
            <div
              style={{ width: `${pct}%` }}
              className="bg-[#4A75C5] h-full rounded-full transition-all duration-150"
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono-num text-[#4F6482]">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(totalDur)}</span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#173B67]/10 flex items-center justify-between gap-3">
        <span className="text-xs text-[#4F6482]">
          Compare rhythm and word linking with the model above.
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-xs font-semibold text-[#173B67] hover:bg-[#EAF2FC] transition-colors shrink-0 focus-accessible cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>Record Again</span>
        </button>
      </div>
    </div>
  );
}
