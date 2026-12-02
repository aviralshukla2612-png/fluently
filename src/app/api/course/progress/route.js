export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/auth/session.js";
import { userRepository } from "@/lib/db/userRepository.js";

/**
 * POST /api/course/progress
 * Records a learner's level progress, non-repeating quiz seen IDs, and mastery unlock (5/5).
 */
export async function POST(request) {
  try {
    const session = getAuthUserFromRequest(request);
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || typeof body.levelNumber !== "number") {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_BODY", message: "levelNumber is required." } },
        { status: 400 }
      );
    }

    if (!session) {
      return NextResponse.json({
        success: true,
        guest: true,
        savedToCloud: false,
      });
    }

    const updatedState = await userRepository.saveCourseLevelProgress(session.userId, body);

    if (typeof body.quizScore === "number") {
      await userRepository.recordLearningActivity(session.userId, {
        module: body.practiceModeUsed === "speak" ? "speaking" : "grammar",
        exerciseId: `course-level-${body.levelNumber}`,
        status: "completed",
        score: Math.round((body.quizScore / 5) * 100),
        difficulty: body.tier || "easy",
        duration: 120,
        metadata: {
          courseLevel: body.levelNumber,
          mastered: Boolean(body.mastered),
          quizScore: body.quizScore,
        },
      });
    }

    return NextResponse.json({
      success: true,
      savedToCloud: true,
      profile: updatedState.profile,
      levels: updatedState.levels,
    });
  } catch (err) {
    console.error("[api/course/progress POST] Error:", err);
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: "Failed to save level progress." } },
      { status: 500 }
    );
  }
}
