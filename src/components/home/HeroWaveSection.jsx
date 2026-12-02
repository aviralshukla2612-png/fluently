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
            href="/mock-tests"
            className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-full border border-[#173B67]/15 text-[#173B67] hover:bg-[#F4F8FE] text-sm font-semibold transition-colors focus-accessible"
          >
            <span>Try IELTS Diagnostic</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Edge-to-Edge Fluid Acoustic Wave Ribbon */}
      <div className="w-full mt-10 sm:mt-12 overflow-hidden">
        <svg
          viewBox="0 0 1440 200"
          preserveAspectRatio="none"
          className={`w-full h-32 sm:h-44 transition-transform duration-700 ${
            isPlaying ? "scale-y-110" : "scale-y-100"
          }`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="homeWaveGradA" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#B7D5F3" stopOpacity="0.25" />
              <stop offset="35%" stopColor="#4A75C5" stopOpacity="0.45" />
              <stop offset="68%" stopColor="#173B67" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#B7D5F3" stopOpacity="0.25" />
            </linearGradient>
            <linearGradient id="homeWaveGradB" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4A75C5" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#B7D5F3" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#4A75C5" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <path
            d="M0,104 C180,24 320,180 520,100 C720,20 880,184 1080,100 C1240,38 1350,144 1440,98 L1440,136 C1280,172 1120,62 920,122 C720,184 540,52 340,122 C180,178 80,142 0,116 Z"
            fill="url(#homeWaveGradA)"
          />
          <path
            d="M0,110 C220,174 400,42 620,114 C840,186 1020,38 1240,110 C1340,142 1400,122 1440,106"
            fill="none"
            stroke="#173B67"
            strokeOpacity="0.68"
            strokeWidth="2.2"
          />
          <path
            d="M0,98 C200,48 380,160 600,94 C820,28 1010,160 1230,92 C1340,58 1400,84 1440,100"
            fill="none"
            stroke="url(#homeWaveGradB)"
            strokeWidth="3"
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
