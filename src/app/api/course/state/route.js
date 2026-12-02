export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getAuthUserFromRequest } from "@/lib/auth/session.js";
import { userRepository } from "@/lib/db/userRepository.js";

/**
 * GET /api/course/state
 * Fetches authenticated learner's onboarding profile + 55-level mastery map.
 * Returns { guest: true } cleanly when browsing without sign-in.
 */
export async function GET(request) {
  try {
    const session = getAuthUserFromRequest(request);
    if (!session) {
      return NextResponse.json({
        success: true,
        guest: true,
        profile: null,
        levels: {},
      });
    }

    const state = await userRepository.getCourseState(session.userId);
    return NextResponse.json({
      success: true,
      guest: false,
      profile: state.profile,
      levels: state.levels,
    });
  } catch (err) {
    console.error("[api/course/state GET] Error:", err);
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: "Failed to load course state." } },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/course/state
 * Saves course onboarding choices (persona, goal, focus, startLevel, onboardingDone).
 */
export async function PUT(request) {
  try {
    const session = getAuthUserFromRequest(request);
    if (!session) {
      return NextResponse.json({
        success: true,
        guest: true,
        savedToCloud: false,
      });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, error: { code: "INVALID_BODY", message: "Expected JSON body." } },
        { status: 400 }
      );
    }

    const updatedState = await userRepository.saveCourseProfile(session.userId, {
      persona: body.persona,
      goal: body.goal,
      focus: body.focus,
      startLevel: Number(body.startLevel) || 1,
      onboardingDone: body.onboardingDone !== false,
      resetProgress: Boolean(body.resetProgress),
    });

    return NextResponse.json({
      success: true,
      savedToCloud: true,
      profile: updatedState.profile,
      levels: updatedState.levels,
    });
  } catch (err) {
    console.error("[api/course/state PUT] Error:", err);
    return NextResponse.json(
      { success: false, error: { code: "SERVER_ERROR", message: "Failed to save course profile." } },
      { status: 500 }
    );
  }
}
