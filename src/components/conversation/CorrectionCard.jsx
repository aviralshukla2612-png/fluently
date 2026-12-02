"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles } from "lucide-react";

export default function CorrectionCard({ corrections = [] }) {
  const [isExpanded, setIsExpanded] = useState(true);

  if (!corrections || corrections.length === 0) return null;

  return (
    <div className="mt-3 border-l-[3px] border-[#4A75C5] pl-4 py-1 text-xs text-[#173B67]">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex items-center gap-1.5 font-semibold text-[#4A75C5] hover:underline focus-accessible cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {corrections.length === 1
              ? "Natural Phrasing Upgrade"
              : `${corrections.length} Natural Phrasing Upgrades`}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-3.5 h-3.5 text-[#4F6482]" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[#4F6482]" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="mt-2 flex flex-col gap-2">
          {corrections.map((corr, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="line-through text-[#BE123C]/80">
                  {corr.original}
                </span>
                <span className="text-[#7B8EA8]">→</span>
                <span className="font-semibold text-[#173B67] inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                  <span>{corr.corrected}</span>
                </span>
              </div>
              {corr.explanation && (
                <p className="text-[11px] text-[#4F6482] leading-relaxed">
                  {corr.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
