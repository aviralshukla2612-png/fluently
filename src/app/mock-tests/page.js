"use client";

import Link from "next/link";
import ModulePage from "@/components/ModulePage.jsx";
import {
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Mic,
  MessageSquare,
} from "lucide-react";

const UPCOMING_SECTIONS = [
  {
    name: "Listening",
    format: "4 Parts • 40 Questions",
    duration: "35 Minutes",
    method: "Audio simulation & deterministic scoring",
  },
  {
    name: "Reading",
    format: "3 Academic Passages • 40 Questions",
    duration: "60 Minutes",
    method: "Timed reading comprehension & answer review",
  },
  {
    name: "Writing",
    format: "Task 1 (150 words) + Task 2 (250 words)",
    duration: "60 Minutes",
    method: "AI essay feedback & band estimation",
  },
  {
    name: "Speaking",
    format: "Part 1, Part 2 Cue Card & Part 3",
    duration: "11–15 Minutes",
    method: "Interactive spoken evaluation",
  },
];

export default function MockTestsLandingPage() {
  return (
    <ModulePage
      eyebrow="IELTS Academic Simulations"
      title="IELTS Mock Examinations"
      description="Full-length IELTS practice exams are currently in final calibration. Meanwhile, train your everyday spoken English with live shadowing, AI conversation, dictation, and vocabulary."
      badge="Coming Soon"
    >
      <div className="flex flex-col gap-12 pb-12">
        {/* Clean Coming Soon Hero Banner */}
        <section className="rounded-3xl bg-[#173B67] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#B7D5F3] text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Coming Soon</span>
            </div>

            <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white leading-tight">
              Full IELTS Mock Tests are{" "}
              <span className="font-serif-editorial italic font-normal text-[#B7D5F3]">
                launching soon.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              We are finalizing authentic timed Listening, Academic Reading, Writing, and Speaking exam simulations. Right now, Fluently is 100% focused on building your daily spoken English confidence.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/say-it"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-xs sm:text-sm font-semibold transition-colors focus-accessible"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>Practice English Shadowing</span>
              </Link>
              <Link
                href="/conversation"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors focus-accessible"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Start AI Conversation</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="w-full lg:w-72 divide-y divide-white/15 border-t border-b border-white/15 shrink-0 text-xs">
            {[
              { label: "Baseline Diagnostic", status: "Coming Soon" },
              { label: "Full Academic Mock", status: "Coming Soon" },
              { label: "AI Band Rubric", status: "In Calibration" },
              { label: "English Studios", status: "Live Now" },
            ].map((item) => (
              <div
                key={item.label}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <span className="text-white/75">{item.label}</span>
                <span className="font-heading font-semibold text-sm text-[#B7D5F3]">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Planned 4-Component Overview (Hairline Divided, Unboxed) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
                Upcoming Format
              </span>
              <h3 className="font-heading font-semibold text-2xl text-[#173B67] mt-1">
                What&apos;s Included When IELTS Launches
              </h3>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A75C5] bg-[#F4F8FE] px-3 py-1.5 rounded-full">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>165 min Full Format</span>
            </span>
          </div>

          <div className="divide-y divide-[#173B67]/10 border-t border-b border-[#173B67]/12">
            {UPCOMING_SECTIONS.map((sec) => (
              <div
                key={sec.name}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#4A75C5] shrink-0" aria-hidden="true" />
                  <div>
                    <h4 className="font-heading font-semibold text-lg text-[#173B67]">
                      {sec.name}
                    </h4>
                    <p className="text-xs text-[#4F6482]">{sec.format}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6 pl-7 sm:pl-0 text-xs">
                  <span className="text-[#4F6482]">{sec.method}</span>
                  <span className="font-mono-num font-semibold text-[#173B67] shrink-0">
                    {sec.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ModulePage>
  );
}
