import Link from "next/link";
import { ArrowRight } from "lucide-react";
import HeroWaveSection from "@/components/home/HeroWaveSection";
import HomeTutorBand from "@/components/home/HomeTutorBand";
import FluencyTrajectoryChart from "@/components/home/FluencyTrajectoryChart";
import DailyPlanCard from "@/components/learning/DailyPlanCard";

export const metadata = {
  title: "Home",
  description:
    "Your English. Your Confidence. Practice every day and speak English fluently through voice shadowing, AI conversation coaching, and adaptive daily plans.",
};

const CURRICULUM_ROWS = [
  {
    number: "01",
    title: "Shadowing",
    desc: "Match native English rhythm, syllable stress, and natural intonation.",
    href: "/say-it",
  },
  {
    number: "02",
    title: "Dictation",
    desc: "Sharpen active listening and English sentence spelling precision.",
    href: "/dictation",
  },
  {
    number: "03",
    title: "Grammar",
    desc: "Refine English sentence structures and tenses in real conversational context.",
    href: "/grammar",
  },
  {
    number: "04",
    title: "Vocabulary",
    desc: "Master natural English idioms, collocations, and everyday phrasing.",
    href: "/vocabulary",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* 1. Open Pure White Hero + Flowing Acoustic Wave */}
      <HeroWaveSection />

      {/* 2. Edge-to-Edge Ice Mist (#F4F8FE) Conversational Feedback Band */}
      <HomeTutorBand />

      {/* 3. Full-Bleed Deep Navy (#173B67) English Fluency & IELTS Coming Soon Band */}
      <section className="w-full bg-[#173B67] py-16 sm:py-24 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B7D5F3]">
                English Fluency &amp; Real-Time Coaching
              </p>
              <h2 className="font-heading font-semibold text-3xl sm:text-5xl leading-tight text-white">
                Spoken English mastery without the{" "}
                <span className="font-serif-editorial italic font-normal text-[#B7D5F3]">
                  clutter.
                </span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/conversation"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-xs sm:text-sm font-semibold transition-colors focus-accessible"
              >
                <span>Start AI Conversation</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/mock-tests"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/25 hover:bg-white/10 text-white text-xs sm:text-sm font-semibold transition-colors focus-accessible"
              >
                <span>IELTS Mock Tests</span>
                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/15 text-[#B7D5F3]">
                  Coming Soon
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/15 border-t border-white/15 pt-10">
            <div className="py-5 sm:py-0 sm:pr-8 space-y-1.5">
              <p className="font-mono-num text-4xl sm:text-5xl font-semibold text-white">
                96% Match
              </p>
              <p className="text-xs sm:text-sm text-[#B7D5F3]">
                Deterministic English Speech Scoring
              </p>
            </div>
            <div className="py-5 sm:py-0 sm:px-8 space-y-1.5">
              <p className="font-mono-num text-4xl sm:text-5xl font-semibold text-white">
                10+ Scenes
              </p>
              <p className="text-xs sm:text-sm text-[#B7D5F3]">
                Real-World English AI Roleplay
              </p>
            </div>
            <div className="py-5 sm:py-0 sm:pl-8 space-y-1.5">
              <p className="font-mono-num text-4xl sm:text-5xl font-semibold text-white">
                15 min
              </p>
              <p className="text-xs sm:text-sm text-[#B7D5F3]">
                Adaptive Daily English Habit
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Open Adaptive Daily Plan Section */}
      <section id="daily-plan" className="w-full bg-white py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-8">
          <DailyPlanCard />
        </div>
      </section>

      {/* 5. Open Curriculum Index + Fluency Trajectory Line */}
      <section id="modules" className="w-full bg-[#F4F8FE]/65 py-16 sm:py-24 border-t border-[#173B67]/8">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5] mb-6">
              English Curriculum Index
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 divide-y md:divide-y-0 border-t border-b border-[#173B67]/12">
              {CURRICULUM_ROWS.map((row) => (
                <Link
                  key={row.number}
                  href={row.href}
                  className="group py-6 border-b border-[#173B67]/10 md:last:border-b-0 md:[&:nth-last-child(2)]:border-b-0 flex items-center justify-between gap-4 hover:opacity-80 transition-opacity focus-accessible"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="font-mono-num text-sm font-semibold text-[#4A75C5]">
                      {row.number}
                    </span>
                    <div>
                      <h3 className="font-heading font-semibold text-2xl text-[#173B67] group-hover:text-[#4A75C5] transition-colors">
                        {row.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4F6482] mt-1">
                        {row.desc}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    className="w-4 h-4 text-[#173B67] shrink-0 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Open Trajectory Curve Floating Directly on Canvas */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h3 className="font-heading font-semibold text-xl text-[#173B67]">
                  Track daily English consistency, not just test scores
                </h3>
                <p className="text-xs sm:text-sm text-[#4F6482] mt-0.5">
                  Review your streak, spoken accuracy, and English fluency trajectory over time.
                </p>
              </div>
              <Link
                href="/progress"
                className="text-xs sm:text-sm font-semibold text-[#4A75C5] hover:text-[#173B67] inline-flex items-center gap-1 focus-accessible"
              >
                <span>View Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>

            <FluencyTrajectoryChart />
          </div>
        </div>
      </section>
    </div>
  );
}
