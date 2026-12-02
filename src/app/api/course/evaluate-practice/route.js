export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getLevelByNumber } from "@/data/course/curriculum.js";
import { evaluateSpeakWriteInput } from "@/lib/course/courseEngine.js";
import { getOllamaConfig } from "@/lib/ai/ollamaClient.js";

/**
 * POST /api/course/evaluate-practice
 * Evaluates Step 3 Speak & Write sentence submissions deterministically with optional fast Ollama polish.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_BODY", message: "Expected JSON body." } },
        { status: 400 }
      );
    }

    const levelDef = getLevelByNumber(body.levelNumber || 1);
    const mode = body.mode === "write" ? "write" : "speak";
    const text = String(body.text || "").trim();

    const deterministic = evaluateSpeakWriteInput({ text, mode, levelDef });
    if (!deterministic.accepted) {
      return NextResponse.json({ success: true, result: deterministic });
    }

    // Best-effort fast AI polish (never delays UX more than 3s if Ollama is offline)
    let aiSuggestion = null;
    try {
      const cfg = getOllamaConfig();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(`${cfg.baseUrl.replace(/\/+$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: cfg.model,
          stream: false,
          options: { temperature: 0.2, num_predict: 90 },
          messages: [
            {
              role: "system",
              content:
                "You are a concise English tutor. Check the learner sentence strictly for the given rule. Reply with at most 2 short encouraging sentences: validate or gently fix it.",
            },
            {
              role: "user",
              content: `Rule: ${levelDef.title} (${levelDef.shortRule})\nLearner wrote/spoke: "${text}"`,
            },
          ],
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const msg = data?.message?.content?.trim();
        if (msg && msg.length > 5) {
          aiSuggestion = msg.slice(0, 260);
        }
      }
    } catch {
      // Fall back silently to instant deterministic coach feedback
    }

    return NextResponse.json({
      success: true,
      result: {
        ...deterministic,
        aiSuggestion,
      },
    });
  } catch (err) {
    console.error("[api/course/evaluate-practice] Error:", err);
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: "Evaluation failed." } },
      { status: 500 }
    );
  }
}
