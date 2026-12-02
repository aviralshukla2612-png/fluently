"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Volume2 } from "lucide-react";
import { speakText, isSpeechSynthesisSupported } from "@/lib/voice/tts";

const TUTOR_EXAMPLES = [
  {
    context: "Workplace Conversation",
    spoken: "I am looking forward to meet your team.",
    upgrade: "I’m looking forward to meeting your team.",
    note: "Pair 'look forward to' with the gerund ('meeting') for natural professional fluency.",
  },
  {
    context: "Daily Reflection",
    spoken: "I try to practice speaking every morning to be better.",
    upgrade: "I make time to practice every morning so speaking feels effortless.",
    note: "Idiomatic phrasing like 'make time' and 'feels effortless' elevates conversational flow.",
  },
];

export default function HomeTutorBand() {
  const [idx, setIdx] = useState(0);
  const example = TUTOR_EXAMPLES[idx];

  const handleListenUpgrade = () => {
    if (isSpeechSynthesisSupported()) {
      speakText(example.upgrade, { rate: 1.0, lang: "en-US" });
    }
  };

  return (
    <section className="w-full bg-[#F4F8FE] py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Borderless Lifestyle Photo */}
        <div className="lg:col-span-6 relative h-[320px] sm:h-[420px] overflow-hidden rounded-2xl">
          <Image
            src="/images/studio-speaker.jpg"
            alt="Learner wearing wireless headphones practicing English conversation in a bright studio"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
            className="object-cover"
          />
        </div>

        {/* Unboxed Conversational AI Feedback */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
              AI Tutor • Live Feedback
            </span>
            <button
              type="button"
              onClick={() => setIdx((prev) => (prev + 1) % TUTOR_EXAMPLES.length)}
              className="text-xs font-semibold text-[#173B67] hover:text-[#4A75C5] cursor-pointer transition-colors"
            >
              Switch example →
            </button>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] leading-[1.12] tracking-tight">
              Speak with natural{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                precision
              </span>{" "}
              in every conversation.
            </h2>
            <p className="text-sm sm:text-base text-[#4F6482] leading-relaxed">
              Get gentle, real-time phrasing upgrades while you talk—helping your spoken English sound confident and idiomatic.
            </p>
          </div>

          {/* Thin Vertical Cobalt Accent Rule (Zero Box Frame) */}
          <div className="border-l-[3px] border-[#4A75C5] pl-5 py-1 space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
                {example.context} • Natural Phrasing
              </span>
              <button
                type="button"
                onClick={handleListenUpgrade}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#173B67] hover:text-[#4A75C5] cursor-pointer shrink-0"
                aria-label="Listen to natural phrasing"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Listen</span>
              </button>
            </div>
            <p className="font-heading font-semibold text-lg sm:text-xl text-[#173B67] leading-snug">
              “{example.upgrade}”
            </p>
            <p className="text-xs sm:text-sm text-[#4F6482] leading-relaxed">
              <span className="font-medium text-[#173B67]/75">Refined from:</span>{" "}
              <span className="line-through decoration-[#4A75C5]/40">“{example.spoken}”</span>
              {" — "}
              {example.note}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <Link
              href="/conversation"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#173B67] hover:text-[#4A75C5] transition-colors focus-accessible"
            >
              <span>Open AI Conversation</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              href="/coach"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible"
            >
              <span>Ask AI Coach →</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
