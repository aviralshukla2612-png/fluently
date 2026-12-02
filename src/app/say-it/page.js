import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import VoicePractice from "@/components/voice/VoicePractice";

export const metadata = {
  title: "Voice Shadowing Studio",
  description:
    "Build spoken English confidence through targeted sentence shadowing, native voice playback, and live speech recording.",
};

export default function SayItPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Unboxed Editorial Studio Header */}
      <section className="flex flex-col gap-4 border-b border-[#173B67]/10 pb-7">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>

          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A75C5]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4A75C5]" aria-hidden="true" />
            <span>Speaking Studio</span>
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5] mb-2">
              Practice • Rhythm • Natural Flow
            </p>
            <h1 className="font-heading font-bold text-3xl sm:text-5xl text-[#173B67] tracking-tight leading-[1.06]">
              Voice{" "}
              <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
                Shadowing
              </span>
            </h1>
          </div>

          <p className="text-sm sm:text-base text-[#4F6482] max-w-md leading-relaxed">
            Listen to native sentence cadence, shadow aloud in real time, and refine every spoken syllable.
          </p>
        </div>
      </section>

      <VoicePractice />
    </div>
  );
}
