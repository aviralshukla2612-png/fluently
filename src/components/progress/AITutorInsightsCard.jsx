"use client";

import { useState, useEffect, useMemo } from "react";
import { Sparkles, Lightbulb, Heart, RotateCcw, Bot } from "lucide-react";
import { generateDeterministicInsightsFallback } from "@/lib/ai/learningInsightsPrompt.js";
import { useAuth } from "@/lib/auth/useAuth.js";

export default function AITutorInsightsCard({ analytics, weaknesses = [] }) {
  const { isAuthenticated } = useAuth();
  const [cloudInsights, setCloudInsights] = useState(null);
  const [loading, setLoading] = useState(false);

  const fallbackInsights = useMemo(
    () => generateDeterministicInsightsFallback({ analytics, weaknesses }),
    [analytics, weaknesses]
  );

  const totalCompleted = analytics?.summary?.totalCompletedActivities ?? 0;
  const averageScore = analytics?.summary?.overallAverageScore ?? null;
  const weaknessesCount = Array.isArray(weaknesses) ? weaknesses.length : 0;

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let isMounted = true;

    async function loadInsights() {
      try {
        const res = await fetch("/api/learning/insights");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.success && data.insights) {
            setCloudInsights(data.insights);
          }
        }
      } catch {
        // Fallback rendered cleanly
      }
    }

    loadInsights();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, totalCompleted, averageScore, weaknessesCount]);

  const handleRefresh = async () => {
    if (!isAuthenticated) {
      setCloudInsights(null);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/learning/insights");
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.insights) {
          setCloudInsights(data.insights);
          setLoading(false);
          return;
        }
      }
    } catch {
      // Fallback
    }
    setCloudInsights(null);
    setLoading(false);
  };

  const insights = isAuthenticated && cloudInsights ? cloudInsights : fallbackInsights;

  return (
    <div className="bg-gradient-to-br from-[#173B67] to-[#152823] text-white rounded-2xl p-6 sm:p-8 flex flex-col gap-5 relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#15803D]/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#ECFDF5]">
            <Bot className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B7D5F3]">
              Personalized Learning Intelligence
            </span>
            <h3 className="font-heading font-semibold text-lg text-white">
              AI Tutor Insights
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {insights?.source && (
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-[#B7D5F3] border border-white/10">
              {insights.source === "ollama_ai" ? "Ollama AI" : "Verified Intelligence"}
            </span>
          )}
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            aria-label="Refresh AI insights"
            className="p-1.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors text-white focus-accessible cursor-pointer"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Body */}
      {loading ? (
        <div className="py-8 text-center text-xs text-[#B7D5F3] flex items-center justify-center gap-2">
          <Sparkles className="w-4 h-4 animate-spin text-[#B7D5F3]" />
          <span>Analyzing your learning patterns...</span>
        </div>
      ) : (
        <div className="flex flex-col gap-4 relative z-10 text-xs sm:text-sm">
          <p className="text-[#F4F8FE] leading-relaxed">
            {insights?.summary}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-2.5">
              <Heart className="w-4 h-4 text-[#F4A79D] shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#B7D5F3] block">
                  Encouragement
                </span>
                <p className="text-white text-xs mt-0.5 leading-snug">
                  {insights?.encouragement}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-[#FDD835] shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] uppercase font-semibold text-[#B7D5F3] block">
                  Today&apos;s Focus
                </span>
                <p className="text-white text-xs mt-0.5 leading-snug">
                  {insights?.focusTip}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
