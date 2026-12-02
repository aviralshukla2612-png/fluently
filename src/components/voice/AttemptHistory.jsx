import { History, TrendingUp, TrendingDown, Minus, Trash2 } from "lucide-react";

export default function AttemptHistory({
  attempts = [],
  currentSentenceId,
  onClearHistory,
}) {
  // Filter attempts for the active target sentence
  const sentenceAttempts = attempts.filter(
    (att) => att.sentenceId === currentSentenceId
  );

  if (sentenceAttempts.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#F4F8FE]/70 rounded-2xl p-6  flex flex-col gap-4">
      <div className="flex items-center justify-between border-b border-[#E6EFFA] pb-3">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
          <h3 className="font-heading font-semibold text-base text-[#173B67]">
            Session Attempt History
          </h3>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 text-[11px] text-[#7B8EA8] hover:text-[#A5413B] transition-colors focus-accessible px-2 py-0.5 rounded"
          title="Clear in-memory attempts"
        >
          <Trash2 className="w-3 h-3" aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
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
              className="p-3 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-[#F4F8FE]/70 font-mono text-[11px] font-semibold text-[#173B67] flex items-center justify-center shrink-0">
                  #{attempt.sequence}
                </span>

                <div className="flex flex-col">
                  <span className="font-medium text-[#173B67] truncate max-w-[200px] sm:max-w-xs">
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
                    className={`inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                      scoreDiff > 0
                        ? "bg-[#ECFDF5] text-[#15803D]"
                        : scoreDiff < 0
                        ? "bg-[#F8E8E5] text-[#A5413B]"
                        : "bg-[#F4F8FE] text-[#7B8EA8]"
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

                <span className="font-heading font-bold text-sm text-[#173B67] bg-[#F4F8FE]/70 px-2 py-0.5 rounded-lg">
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
