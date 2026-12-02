"use client";

export default function QuestionNavigator({
  questions = [],
  currentIndex = 0,
  savedResponses = {},
  onSelectQuestion,
}) {
  const answeredCount = questions.filter((q) => {
    const val = savedResponses[q.id];
    return val !== undefined && val !== null && String(val).trim().length > 0;
  }).length;

  return (
    <div className="bg-[#F4F8FE]/70 rounded-2xl p-4 ">
      {/* Palette Header with Status Breakdown */}
      <div className="space-y-2.5 pb-3 mb-3 border-b border-[#E6EFFA]">
        <div className="flex items-center justify-between">
          <span className="font-heading font-semibold text-xs text-[#173B67]">Question Palette</span>
          <span className="text-[11px] font-mono text-[#4F6482] bg-[#F4F8FE] px-2 py-0.5 rounded-full border border-[#173B67]/12">
            {answeredCount} of {questions.length} answered
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4F6482]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EAF2FC] border border-[#15803D]/40" />
            <span>Answered</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F4F8FE]/70" />
            <span>Unanswered</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#173B67]" />
            <span>Current</span>
          </span>
        </div>
      </div>

      {/* Question Grid: 5 columns fitting neatly without horizontal overflow */}
      <div className="grid grid-cols-5 gap-2 max-h-[300px] overflow-y-auto overflow-x-hidden p-1">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex;
          const userVal = savedResponses[q.id];
          const isAnswered =
            userVal !== undefined &&
            userVal !== null &&
            String(userVal).trim().length > 0;

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuestion(idx)}
              className={`w-full h-9 rounded-xl text-xs font-semibold flex items-center justify-center transition-all focus-accessible ${
                isCurrent
                  ? "bg-[#173B67] text-white shadow-xs font-bold ring-2 ring-[#173B67] ring-offset-1"
                  : isAnswered
                  ? "bg-[#EAF2FC] text-[#173B67] border border-[#B7D5F3] hover:bg-[#D4E4D8]"
                  : "bg-[#F4F8FE]/70 text-[#4F6482] hover:text-[#173B67] hover:bg-[#F4F8FE]"
              }`}
              aria-label={`Jump to question ${idx + 1}`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}
