"use client";

import Link from "next/link";
import { Clock, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";

export default function ExamCard({
  exam,
  onPurchase,
  isPurchasing = false,
  hasEntitlement = false,
  isAuthenticated = false,
}) {
  const isFree = exam.isDiagnostic || exam.pricePaise === 0;

  return (
    <div
      className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-all duration-200 ${
        !isFree
          ? "bg-[#173B67] text-white"
          : "bg-[#F4F8FE] text-[#173B67]"
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider">
          <span className={!isFree ? "text-[#B7D5F3]" : "text-[#4A75C5]"}>
            {isFree ? "Free Diagnostic" : "Full Examination • Academic"}
          </span>
          <span className={`inline-flex items-center gap-1 ${!isFree ? "text-[#B7D5F3]" : "text-[#4F6482]"}`}>
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            {exam.durationMinutes} mins
          </span>
        </div>

        <h3 className={`font-heading font-bold text-2xl sm:text-3xl mt-3 ${!isFree ? "text-white" : "text-[#173B67]"}`}>
          {exam.title}
        </h3>

        <p className={`text-sm mt-2.5 leading-relaxed ${!isFree ? "text-white/80" : "text-[#4F6482]"}`}>
          {exam.description}
        </p>

        {/* Clean Hairline Skill Rows (Zero Nested Mini Boxes!) */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 mt-6 pt-5 border-t text-xs ${!isFree ? "border-white/15 text-white/90" : "border-[#173B67]/10 text-[#173B67]"}`}>
          {[
            "Listening (Audio Simulation)",
            "Reading (Academic Passages)",
            "Writing (AI IELTS Rubric)",
            "Speaking (Voice Interview)",
          ].map((label) => (
            <div key={label} className="flex items-center gap-2">
              <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${!isFree ? "text-[#B7D5F3]" : "text-[#4A75C5]"}`} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pricing & CTA */}
      <div className={`mt-8 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${!isFree ? "border-white/15" : "border-[#173B67]/10"}`}>
        <div>
          <span className={`text-[11px] font-medium block ${!isFree ? "text-[#B7D5F3]" : "text-[#4F6482]"}`}>
            {isFree ? "Open Free Access" : "One-Time Mock Unlock"}
          </span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className={`font-mono-num font-bold text-3xl ${!isFree ? "text-white" : "text-[#173B67]"}`}>
              {isFree ? "Free" : "₹199"}
            </span>
            {!isFree && <span className="text-xs text-[#B7D5F3]">/ attempt</span>}
          </div>
        </div>

        <div>
          {!isAuthenticated ? (
            <Link
              href={`/login?redirect=${encodeURIComponent(`/mock-tests/${exam.id}/instructions`)}`}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full font-semibold text-sm transition-colors focus-accessible w-full sm:w-auto ${
                !isFree
                  ? "bg-[#4A75C5] hover:bg-[#3D65B3] text-white"
                  : "bg-[#173B67] hover:bg-[#102B4D] text-white"
              }`}
            >
              <span>Sign In to Start</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          ) : isFree ? (
            <Link
              href={`/mock-tests/${exam.id}/instructions`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#173B67] hover:bg-[#102B4D] text-white font-semibold text-sm transition-colors focus-accessible w-full sm:w-auto"
            >
              <span>Start Diagnostic</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          ) : hasEntitlement ? (
            <Link
              href={`/mock-tests/${exam.id}/instructions`}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white font-semibold text-sm transition-colors focus-accessible w-full sm:w-auto"
            >
              <span>Begin Exam (Unlocked)</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onPurchase && onPurchase(exam)}
              disabled={isPurchasing}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white font-semibold text-sm disabled:opacity-50 transition-colors focus-accessible w-full sm:w-auto cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{isPurchasing ? "Preparing Checkout..." : "Unlock Full Mock (₹199)"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
