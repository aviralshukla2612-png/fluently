import Link from "next/link";
import { ArrowLeft, ArrowRight, Mic, MessageSquare, Sparkles } from "lucide-react";

export const metadata = {
  title: "IELTS — Coming Soon",
  description:
    "IELTS mock tests are coming soon to Fluently. Practice spoken English with live shadowing and AI conversation today.",
};

export default function MockTestsComingSoonPage() {
  return (
    <section className="py-16 sm:py-24 max-w-3xl mx-auto text-center flex flex-col items-center gap-6">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F4F8FE] border border-[#B7D5F3]/70 text-[#4A75C5] text-xs font-semibold uppercase tracking-[0.18em]">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Coming Soon</span>
      </div>

      <h1 className="font-heading font-bold text-4xl sm:text-6xl text-[#173B67] leading-[1.06] tracking-tight">
        IELTS Mock Tests are{" "}
        <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
          coming soon.
        </span>
      </h1>

      <p className="text-base sm:text-lg text-[#4F6482] max-w-xl leading-relaxed">
        We&apos;re putting the finishing touches on IELTS practice tests. Meanwhile, focus on building effortless spoken English fluency with live shadowing and AI conversation.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          href="/say-it"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-sm font-semibold shadow-[0_10px_28px_-10px_rgba(74,117,197,0.55)] transition-all focus-accessible"
        >
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span>Practice English Shadowing</span>
        </Link>

        <Link
          href="/conversation"
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-[#173B67]/15 text-[#173B67] hover:bg-[#F4F8FE] text-sm font-semibold transition-colors focus-accessible"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span>Start AI Conversation</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>

      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B8EA8] hover:text-[#173B67] pt-4 transition-colors focus-accessible"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Back to Overview</span>
      </Link>
    </section>
  );
}
