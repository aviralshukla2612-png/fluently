import { History, TrendingUp, TrendingDown, Minus, Trash2 } from "lucide-react";

export default function AttemptHistory({
  attempts = [],
  currentSentenceId,
  onClearHistory,
}) {
  const sentenceAttempts = attempts.filter(
    (att) => att.sentenceId === currentSentenceId
  );

  if (sentenceAttempts.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#F4F8FE]/80 rounded-3xl p-6 sm:p-7 flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-[#173B67]/10 pb-3.5">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
          <h3 className="font-heading font-semibold text-base text-[#173B67]">
            Session Takes
          </h3>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#7B8EA8] hover:text-[#A5413B] transition-colors focus-accessible px-2 py-0.5 rounded cursor-pointer"
          title="Clear in-memory attempts"
        >
          <Trash2 className="w-3 h-3" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div className="divide-y divide-[#173B67]/10">
        {sentenceAttempts.map((attempt, index) => {
          const prevAttempt = sentenceAttempts[index - 1];
          let scoreDiff = null;

          if (
            prevAttempt &&
            typeof attempt.score?.textMatchScore === "number" &&
            typeof prevAttempt.score?.textMatchScore === "number"
          ) {
            scoreDiff =
              Math.round(attempt.score.textMatchScore) -
              Math.round(prevAttempt.score.textMatchScore);
          }

          const scoreVal =
            typeof attempt.score?.textMatchScore === "number"
              ? Math.round(attempt.score.textMatchScore)
              : 0;

          return (
            <div
              key={attempt.id}
              className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono-num text-[11px] font-semibold text-[#4A75C5] shrink-0">
                  #{attempt.sequence}
                </span>

                <div className="flex flex-col min-w-0">
                  <span className="font-medium text-[#173B67] truncate">
                    “{attempt.transcriptText || "(no words recognized)"}”
                  </span>
                  <span className="text-[10px] text-[#7B8EA8]">
                    {attempt.timestamp}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {scoreDiff !== null && (
                  <span
                    className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${scoreDiff > 0
                        ? "bg-[#ECFDF5] text-[#15803D]"
                        : scoreDiff < 0
                          ? "bg-[#F8E8E5] text-[#A5413B]"
                          : "bg-white text-[#7B8EA8]"
                      }`}
                  >
                    {scoreDiff > 0 ? (
                      <TrendingUp className="w-2.5 h-2.5 mr-0.5" aria-hidden="true" />
                    ) : scoreDiff < 0 ? (
                      <TrendingDown className="w-2.5 h-2.5 mr-0.5" aria-hidden="true" />
                    ) : (
                      <Minus className="w-2.5 h-2.5 mr-0.5" aria-hidden="true" />
                    )}
                    {scoreDiff > 0 ? `+${scoreDiff}%` : `${scoreDiff}%`}
                  </span>
                )}

                <span className="font-mono-num font-bold text-sm text-[#173B67]">
                  {scoreVal}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
