"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Play,
  Square,
  Mic,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { REFERENCE_SENTENCES, DEFAULT_SPEED_OPTIONS } from "@/data/sentences";
import {
  speakText,
  cancelSpeech,
  isSpeechSynthesisSupported,
} from "@/lib/voice/tts";

export default function HeroWaveSection() {
  const [sentenceIdx, setSentenceIdx] = useState(2);
  const [speed, setSpeed] = useState(1.0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef(null);

  const sentence = REFERENCE_SENTENCES[sentenceIdx] || REFERENCE_SENTENCES[0];

  useEffect(() => {
    return () => {
      cancelSpeech();
      clearTimeout(timerRef.current);
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      cancelSpeech();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    if (isSpeechSynthesisSupported()) {
      speakText(sentence.text, {
        rate: speed,
        lang: sentence.language || "en-US",
        onEnd: () => setIsPlaying(false),
        onError: () => setIsPlaying(false),
      });
    } else {
      timerRef.current = setTimeout(() => setIsPlaying(false), 2400);
    }
  };

  const stepSentence = (dir) => {
    cancelSpeech();
    setIsPlaying(false);
    setSentenceIdx(
      (prev) => (prev + dir + REFERENCE_SENTENCES.length) % REFERENCE_SENTENCES.length
    );
  };

  return (
    <section className="w-full bg-white pt-12 sm:pt-20 pb-14 sm:pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center flex flex-col items-center gap-5">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#173B67]/85">
          Speak With Confidence
        </p>

        <h1 className="font-heading font-bold text-4xl sm:text-6xl lg:text-[68px] text-[#173B67] leading-[1.03] tracking-tight">
          Your English. Your{" "}
          <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
            Confidence.
          </span>
        </h1>

        <p className="text-base sm:text-lg text-[#4F6482] max-w-xl leading-relaxed">
          Practice every day. Speak fluently. Grow confidently.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link
            href="/say-it"
            className="px-7 py-3.5 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-sm font-semibold shadow-[0_10px_28px_-10px_rgba(74,117,197,0.55)] transition-all focus-accessible"
          >
            Start Learning
          </Link>
          <Link
            href="/conversation"
            className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-[#173B67]/15 text-[#173B67] hover:bg-[#F4F8FE] text-sm font-semibold transition-colors focus-accessible"
          >
            <span>Try AI Conversation</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Edge-to-Edge Continuous Flowing Liquid Water Wave */}
      <div
        className={`w-full mt-10 sm:mt-12 relative h-32 sm:h-44 overflow-hidden transition-transform duration-700 ${
          isPlaying ? "water-playing scale-y-115" : "scale-y-100"
        }`}
        aria-hidden="true"
      >
        {/* Layer 1: Primary Deep Navy-Cobalt Water Ribbon (1440px period x 2 = 2880px) */}
        <svg
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          className="water-flow-slow absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <defs>
            <linearGradient id="waterGradA" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B7D5F3" stopOpacity="0.28" />
              <stop offset="18%" stopColor="#4A75C5" stopOpacity="0.44" />
              <stop offset="34%" stopColor="#173B67" stopOpacity="0.54" />
              <stop offset="50%" stopColor="#B7D5F3" stopOpacity="0.28" />
              <stop offset="68%" stopColor="#4A75C5" stopOpacity="0.44" />
              <stop offset="84%" stopColor="#173B67" stopOpacity="0.54" />
              <stop offset="100%" stopColor="#B7D5F3" stopOpacity="0.28" />
            </linearGradient>
          </defs>
          <path
            d="M0,100 C240,42 480,42 720,100 C960,158 1200,158 1440,100 C1680,42 1920,42 2160,100 C2400,158 2640,158 2880,100 L2880,122 C2640,80 2400,80 2160,122 C1920,164 1680,164 1440,122 C1200,80 960,80 720,122 C480,164 240,164 0,122 Z"
            fill="url(#waterGradA)"
          />
        </svg>

        {/* Layer 2: Cross-Current Soft Sky & Cobalt Water Ribbon (720px period x 4 = 2880px) */}
        <svg
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          className="water-flow-mid absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <defs>
            <linearGradient id="waterGradB" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4A75C5" stopOpacity="0.18" />
              <stop offset="25%" stopColor="#B7D5F3" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#4A75C5" stopOpacity="0.18" />
              <stop offset="75%" stopColor="#B7D5F3" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#4A75C5" stopOpacity="0.18" />
            </linearGradient>
          </defs>
          <path
            d="M0,105 C120,65 240,65 360,105 C480,145 600,145 720,105 C840,65 960,65 1080,105 C1200,145 1320,145 1440,105 C1560,65 1680,65 1800,105 C1920,145 2040,145 2160,105 C2280,65 2400,65 2520,105 C2640,145 2760,145 2880,105 L2880,118 C2760,88 2640,88 2520,118 C2400,148 2280,148 2160,118 C2040,88 1920,88 1800,118 C1680,148 1560,148 1440,118 C1320,88 1200,88 1080,118 C960,148 840,148 720,118 C600,88 480,88 360,118 C240,148 120,148 0,118 Z"
            fill="url(#waterGradB)"
          />
        </svg>

        {/* Layer 3: Crisp Navy Water Crest Line */}
        <svg
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          className="water-flow-line-a absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <path
            d="M0,108 C240,162 480,162 720,108 C960,54 1200,54 1440,108 C1680,162 1920,162 2160,108 C2400,54 2640,54 2880,108"
            fill="none"
            stroke="#173B67"
            strokeOpacity="0.62"
            strokeWidth="2"
          />
        </svg>

        {/* Layer 4: Luminous Sky Blue Water Shimmer Line (90deg phase-shifted 720px period x 4 = 2880px) */}
        <svg
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          className="water-flow-line-b absolute inset-y-0 left-0 w-[200%] h-full"
        >
          <path
            d="M0,72 C120,72 240,128 360,128 C480,128 600,72 720,72 C840,72 960,128 1080,128 C1200,128 1320,72 1440,72 C1560,72 1680,128 1800,128 C1920,128 2040,72 2160,72 C2280,72 2400,128 2520,128 C2640,128 2760,72 2880,72"
            fill="none"
            stroke="#B7D5F3"
            strokeOpacity="0.92"
            strokeWidth="2.4"
          />
        </svg>
      </div>

      {/* Unboxed Live Shadowing Micro-Controls Floating Directly on White */}
      <div className="max-w-3xl mx-auto px-4 sm:px-8 mt-4 flex flex-col items-center text-center gap-3.5">
        <p className="font-heading font-semibold text-lg sm:text-2xl text-[#173B67]">
          “{sentence.text}”
        </p>
        {sentence.phonetic && (
          <p className="font-mono-num text-xs text-[#4F6482]">
            {sentence.phonetic}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="w-11 h-11 rounded-full bg-[#173B67] hover:bg-[#102B4D] text-white flex items-center justify-center shadow-md transition-transform active:scale-95 focus-accessible cursor-pointer"
            aria-label={isPlaying ? "Stop reference audio" : "Play reference audio"}
          >
            {isPlaying ? (
              <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/say-it"
            className="w-11 h-11 rounded-full bg-[#F4F8FE] hover:bg-[#EAF2FC] text-[#173B67] flex items-center justify-center transition-colors focus-accessible"
            aria-label="Record speaking attempt in Say It studio"
            title="Speak aloud in Say It studio"
          >
            <Mic className="w-4 h-4" aria-hidden="true" />
          </Link>

          <span className="text-[#173B67]/20 px-1" aria-hidden="true">|</span>

          <div className="flex items-center gap-1">
            {DEFAULT_SPEED_OPTIONS.filter((s) => s !== 0.75 && s !== 1.25).map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => setSpeed(spd)}
                className={`font-mono-num px-2 py-1 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  speed === spd
                    ? "text-[#173B67] border-[#4A75C5]"
                    : "text-[#7B8EA8] border-transparent hover:text-[#173B67]"
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepSentence(-1)}
              className="p-1.5 text-[#4F6482] hover:text-[#173B67] cursor-pointer focus-accessible rounded-full"
              aria-label="Previous sample sentence"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => stepSentence(1)}
              className="p-1.5 text-[#4F6482] hover:text-[#173B67] cursor-pointer focus-accessible rounded-full"
              aria-label="Next sample sentence"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
