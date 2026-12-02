import { HelpCircle } from "lucide-react";

export default function ScoreSummary({ result }) {
  if (!result || result.status === "unscorable") {
    return null;
  }

  const {
    textMatchScore,
    correctWordCount,
    missingWordCount,
    substitutionCount,
    extraWordCount,
    referenceWordCount,
    wer,
    referenceWordCoverage,
    status,
    statusMessage,
  } = result;

  const formattedScore =
    typeof textMatchScore === "number" ? Math.round(textMatchScore) : 0;
  const formattedWer =
    typeof wer === "number" ? (wer * 100).toFixed(1) : "N/A";
  const formattedCoverage =
    typeof referenceWordCoverage === "number"
      ? referenceWordCoverage.toFixed(0)
      : "N/A";

  const isZeroOrEmpty = status === "empty_transcript" || formattedScore === 0;

  return (
    <div
      className="py-6 border-t border-b border-[#173B67]/10 flex flex-col gap-6"
      role="region"
      aria-label="Speech scoring results"
    >
      <div className="sr-only" aria-live="polite">
        Scoring result: {formattedScore}% text match. {correctWordCount} of {referenceWordCount} words correct, {missingWordCount} missing, {substitutionCount} substituted, {extraWordCount} extra words.
      </div>

      {/* Main Score Row (Unboxed Typographic) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
            Deterministic Assessment
          </span>
          <h3 className="font-heading font-bold text-2xl text-[#173B67] mt-1">
            Transcript Match Score
          </h3>
          <p className="text-xs text-[#4F6482] mt-1">
            Calculated via minimum edit distance (Levenshtein alignment).
          </p>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono-num font-bold text-4xl sm:text-5xl text-[#173B67]">
            {formattedScore}%
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
            Match
          </span>
        </div>
      </div>

      {/* Hairline-Divided 4-Column Metric Strip (Zero Nested Boxes!) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#173B67]/10 pt-2">
        <div className="py-3 sm:py-0 sm:pr-5">
          <div className="font-mono-num font-bold text-2xl text-[#15803D]">
            {correctWordCount}
          </div>
          <span className="text-xs text-[#4F6482]">Correct Words</span>
        </div>
        <div className="py-3 sm:py-0 sm:px-5">
          <div className="font-mono-num font-bold text-2xl text-[#BE123C]">
            {missingWordCount}
          </div>
          <span className="text-xs text-[#4F6482]">Missing</span>
        </div>
        <div className="py-3 sm:py-0 sm:px-5">
          <div className="font-mono-num font-bold text-2xl text-[#B45309]">
            {substitutionCount}
          </div>
          <span className="text-xs text-[#4F6482]">Substituted</span>
        </div>
        <div className="py-3 sm:py-0 sm:pl-5">
          <div className="font-mono-num font-bold text-2xl text-[#4A75C5]">
            {extraWordCount}
          </div>
          <span className="text-xs text-[#4F6482]">Extra Spoken</span>
        </div>
      </div>

      {/* Subtle Pedagogical Insights Line */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs text-[#4F6482]">
        <div className="flex items-center gap-4">
          <span>
            Word Error Rate:{" "}
            <strong className="text-[#173B67] font-mono-num">{formattedWer}%</strong>
          </span>
          <span className="text-[#B7D5F3]">•</span>
          <span>
            Coverage:{" "}
            <strong className="text-[#173B67] font-mono-num">{formattedCoverage}%</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-[#7B8EA8]">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Lexical transcript alignment metric.</span>
        </div>
      </div>

      {isZeroOrEmpty && (
        <div className="border-l-2 border-[#B45309] pl-4 py-1 text-xs text-[#B45309]">
          {statusMessage ||
            "No spoken words were recognized in this attempt. Try recording again in a quiet environment."}
        </div>
      )}
    </div>
  );
}
