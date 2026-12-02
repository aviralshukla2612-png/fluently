import test from "node:test";
import assert from "node:assert/strict";
import {
  COURSE_LEVELS,
  COURSE_CHAPTERS,
  COURSE_TIERS,
  getLevelByNumber,
  getPersonalizedLevelContent,
} from "../src/data/course/curriculum.js";
import {
  COURSE_PERSONAS,
  computePlacementStartLevel,
} from "../src/data/course/personas.js";
import {
  buildLevelQuestionPool,
  drawQuizQuestions,
} from "../src/data/course/questionPoolBuilder.js";
import {
  startLevelQuiz,
  checkSingleQuizAnswer,
  scoreCompletedQuiz,
  evaluateSpeakWriteInput,
  saveLocalCourseProfile,
  saveLocalCourseLevelUpdate,
  loadLocalCourseState,
  computeCourseSummary,
  resetLocalCourseProgress,
  queuePendingCourseTravel,
  consumePendingCourseTravel,
  clearPendingCourseTravel,
} from "../src/lib/course/courseEngine.js";
import { userRepository } from "../src/lib/db/userRepository.js";

test("Unified 55-Level Personalized Course & Game Roadmap", async (t) => {
  await t.test("Test 1: Complete 55-level spine across Easy, Medium & Difficult with full persona coverage", () => {
    assert.equal(COURSE_LEVELS.length, 55, "Course must contain exactly 55 structured levels");
    assert.equal(COURSE_TIERS.length, 3);
    assert.equal(COURSE_CHAPTERS.length, 9);

    const personaIds = COURSE_PERSONAS.map((p) => p.id);

    for (let i = 0; i < 55; i++) {
      const expectedNum = i + 1;
      const lvl = COURSE_LEVELS[i];
      assert.equal(lvl.levelNumber, expectedNum, `Level index ${i} must match levelNumber ${expectedNum}`);
      assert.ok(lvl.title && lvl.shortRule && lvl.explanation, `Level ${expectedNum} missing core teaching fields`);
      assert.ok(lvl.commonTrap?.wrong && lvl.commonTrap?.right && lvl.commonTrap?.why, `Level ${expectedNum} missing commonTrap`);

      for (const pid of personaIds) {
        assert.ok(
          lvl.personaExamples?.[pid]?.sentence,
          `Level ${expectedNum} missing personaExample for ${pid}`
        );
        assert.ok(
          lvl.speakWritePrompt?.[pid],
          `Level ${expectedNum} missing speakWritePrompt for ${pid}`
        );
      }

      const pool = buildLevelQuestionPool(lvl);
      assert.ok(
        pool.length >= 20,
        `Level ${expectedNum} (${lvl.title}) must have at least 20 unique questions, got ${pool.length}`
      );

      const seenIds = new Set();
      for (const q of pool) {
        assert.ok(q.id && !seenIds.has(q.id), `Duplicate or missing question ID ${q.id} in Level ${expectedNum}`);
        seenIds.add(q.id);
        assert.ok(q.prompt && q.explanation, `Question ${q.id} missing prompt or explanation`);

        if (q.type === "fill_blank") {
          assert.ok(Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length >= 1, `Question ${q.id} missing acceptedAnswers`);
        } else {
          assert.ok(Array.isArray(q.options) && q.options.length >= 2, `Question ${q.id} missing options`);
          const uniqueOpts = new Set(q.options);
          assert.equal(uniqueOpts.size, q.options.length, `Question ${q.id} has duplicate options`);
          assert.ok(
            q.options.includes(q.correctAnswer),
            `Question ${q.id} correctAnswer ("${q.correctAnswer}") not found inside options`
          );
        }
      }
    }
  });

  await t.test("Test 2: Persona skins swap chapter titles, examples, and prompts per learner role", () => {
    const studentView = getPersonalizedLevelContent(4, { persona: "student", focus: "speaking" });
    const jobView = getPersonalizedLevelContent(4, { persona: "job_seeker", focus: "writing" });

    assert.equal(studentView.chapterTitle, "Campus Building Blocks");
    assert.equal(jobView.chapterTitle, "Interview Foundations");
    assert.notEqual(studentView.primaryExample.sentence, jobView.primaryExample.sentence);
    assert.notEqual(studentView.activeSpeakWritePrompt, jobView.activeSpeakWritePrompt);
    assert.equal(studentView.preferredPracticeMode, "speak");
    assert.equal(jobView.preferredPracticeMode, "write");
  });

  await t.test("Test 3: Non-repeating random quiz drawer never repeats seen questions or back-to-back sets", () => {
    const lvl4 = getLevelByNumber(4);
    let seen = [];
    let last = [];
    const seenAcross4Draws = new Set();

    // Draw 4 consecutive sets of 5 (20 questions from 25-question pool -> ZERO repeats!)
    for (let attempt = 1; attempt <= 4; attempt++) {
      const draw = drawQuizQuestions({
        levelDef: lvl4,
        persona: "job_seeker",
        seenQuestionIds: seen,
        lastAttemptIds: last,
        count: 5,
      });
      assert.equal(draw.questions.length, 5, `Attempt ${attempt} must draw 5 questions`);

      for (const q of draw.questions) {
        assert.ok(!seenAcross4Draws.has(q.id), `Question ${q.id} repeated during attempt ${attempt}`);
        seenAcross4Draws.add(q.id);
      }

      seen = draw.nextSeenQuestionIds;
      last = draw.nextLastAttemptIds;
    }

    assert.equal(seenAcross4Draws.size, 20);

    // Even when exhausting pool and wrapping around, next attempt excludes `lastAttemptIds`
    const prevLastSet = new Set(last);
    const wrapDraw1 = drawQuizQuestions({
      levelDef: lvl4,
      persona: "job_seeker",
      seenQuestionIds: seen,
      lastAttemptIds: last,
      count: 5,
    });
    const wrapDraw2 = drawQuizQuestions({
      levelDef: lvl4,
      persona: "job_seeker",
      seenQuestionIds: wrapDraw1.nextSeenQuestionIds,
      lastAttemptIds: wrapDraw1.nextLastAttemptIds,
      count: 5,
    });

    const resetLastSet = new Set(wrapDraw1.nextLastAttemptIds);
    for (const q of wrapDraw2.questions) {
      assert.ok(
        !resetLastSet.has(q.id),
        `Back-to-back retry repeated question ${q.id} after pool reset`
      );
    }
    assert.ok(prevLastSet.size === 5);
  });

  await t.test("Test 4: Strict 5/5 mastery gate only unlocks next level when score === 5", () => {
    const failed = scoreCompletedQuiz({ levelNumber: 4, scoreCount: 4, totalCount: 5 });
    assert.equal(failed.passed, false);
    assert.equal(failed.unlockedNextLevel, null);

    const passed = scoreCompletedQuiz({ levelNumber: 4, scoreCount: 5, totalCount: 5 });
    assert.equal(passed.passed, true);
    assert.equal(passed.unlockedNextLevel, 5);
    assert.equal(passed.stars, 3);
    assert.equal(passed.xpAwarded, 50);

    // Client storage persistence follows strict 5/5 unlock
    saveLocalCourseProfile({
      persona: "student",
      goal: "speaking_hesitation",
      focus: "both",
      startLevel: 1,
      onboardingDone: true,
    });

    const failState = saveLocalCourseLevelUpdate({
      levelNumber: 1,
      bestScore: 4,
      mastered: false,
      stars: 2,
    });
    assert.equal(failState.levels[2].unlocked, false, "Level 2 must stay locked at 4/5");

    const passState = saveLocalCourseLevelUpdate({
      levelNumber: 1,
      bestScore: 5,
      mastered: true,
      stars: 3,
      xpEarned: 50,
    });
    assert.equal(passState.levels[1].mastered, true);
    assert.equal(passState.levels[2].unlocked, true, "Level 2 must unlock upon 5/5 mastery");

    const summary = computeCourseSummary(loadLocalCourseState().levels);
    assert.equal(summary.masteredCount, 1);
    assert.equal(summary.currentLevel, 2);
  });

  await t.test("Test 5: Placement start levels, Step 3 Speak/Write bonus & fill-blank grading", () => {
    assert.equal(computePlacementStartLevel(0), 1);
    assert.equal(computePlacementStartLevel(2), 10);
    assert.equal(computePlacementStartLevel(3), 19);
    assert.equal(computePlacementStartLevel(4), 28);

    const lvl4 = getLevelByNumber(4);
    const shortCheck = evaluateSpeakWriteInput({ text: "Hi", mode: "speak", levelDef: lvl4 });
    assert.equal(shortCheck.accepted, false);

    const voiceCheck = evaluateSpeakWriteInput({
      text: "I prepared an honest answer for the HR manager.",
      mode: "speak",
      levelDef: lvl4,
    });
    const writeCheck = evaluateSpeakWriteInput({
      text: "I prepared an honest answer for the HR manager.",
      mode: "write",
      levelDef: lvl4,
    });
    assert.equal(voiceCheck.accepted, true);
    assert.equal(voiceCheck.hasCaution, false);
    assert.ok(voiceCheck.xpBonus > writeCheck.xpBonus, "Voice mode must reward bonus XP over typing");

    const trapCheck = evaluateSpeakWriteInput({
      text: "I waited a hour before the call.",
      mode: "write",
      levelDef: lvl4,
    });
    assert.equal(trapCheck.hasCaution, true);

    const draw = startLevelQuiz({ levelNumber: 4, profile: { persona: "student" }, levelProgress: {} });
    assert.equal(draw.questions.length, 5);
    const blankRes = checkSingleQuizAnswer(
      { type: "fill_blank", acceptedAnswers: ["an"] },
      { typedAnswer: " AN " }
    );
    assert.equal(blankRes.isCorrect, true);
  });

  await t.test("Test 6: UserRepository persists persona profile placement & course progression", async () => {
    userRepository._resetMemoryStore();
    const user = await userRepository.createUser({
      email: "roadmap_learner@example.com",
      passwordHash: "hashed",
      displayName: "Aarav",
    });

    const seeded = await userRepository.saveCourseProfile(user.id, {
      persona: "job_seeker",
      goal: "career_fluency",
      focus: "speaking",
      startLevel: 19,
      onboardingDone: true,
    });

    assert.equal(seeded.profile.persona, "job_seeker");
    assert.equal(seeded.profile.startLevel, 19);
    assert.equal(seeded.levels[18].mastered, true);
    assert.equal(seeded.levels[18].testedOut, true);
    assert.equal(seeded.levels[19].unlocked, true);

    const updated = await userRepository.saveCourseLevelProgress(user.id, {
      levelNumber: 19,
      bestScore: 5,
      mastered: true,
      stars: 3,
      xpEarned: 50,
      seenQuestionIds: ["l19-q1", "l19-q2"],
      lastAttemptIds: ["l19-q1", "l19-q2"],
    });

    assert.equal(updated.levels[19].mastered, true);
    assert.equal(updated.levels[20].unlocked, true, "Repository must unlock Level 20 on 5/5");
    assert.deepEqual(updated.levels[19].seenQuestionIds, ["l19-q1", "l19-q2"]);
  });

  await t.test("Test 7: Pending roadmap travel handoff works safely in Node and consumes one-shot in sessionStorage", () => {
    // Safe no-op in Node/SSR environment
    assert.doesNotThrow(() => queuePendingCourseTravel({ fromLevel: 25, toLevel: 26 }));
    assert.equal(consumePendingCourseTravel(), null);
    assert.doesNotThrow(() => clearPendingCourseTravel());

    const store = new Map();
    const mockSessionStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };
    const prevWindow = globalThis.window;
    const prevSessionStorage = globalThis.sessionStorage;

    try {
      globalThis.window = { sessionStorage: mockSessionStorage };
      globalThis.sessionStorage = mockSessionStorage;

      queuePendingCourseTravel({ fromLevel: 25, toLevel: 26 });
      const consumed = consumePendingCourseTravel();
      assert.ok(consumed, "Expected queued travel event to be consumed");
      assert.equal(consumed.fromLevel, 25);
      assert.equal(consumed.toLevel, 26);

      // Second read must be one-shot null
      assert.equal(consumePendingCourseTravel(), null);

      queuePendingCourseTravel({ fromLevel: 26, toLevel: 27 });
      clearPendingCourseTravel();
      assert.equal(consumePendingCourseTravel(), null);
    } finally {
      if (prevWindow === undefined) {
        delete globalThis.window;
      } else {
        globalThis.window = prevWindow;
      }
      if (prevSessionStorage === undefined) {
        delete globalThis.sessionStorage;
      } else {
        globalThis.sessionStorage = prevSessionStorage;
      }
    }
  });

  await t.test("Test 8: Placement seeds do not grant fake stars and course restart resets back to Level 1", async () => {
    const placedLocal = saveLocalCourseProfile(
      {
        persona: "job_seeker",
        goal: "career_fluency",
        focus: "both",
        startLevel: 28,
        onboardingDone: true,
      },
      { resetProgress: true }
    );
    assert.equal(placedLocal.levels[25].mastered, true);
    assert.equal(placedLocal.levels[25].testedOut, true);
    assert.equal(placedLocal.levels[25].stars, 0, "Placement-skipped levels must start with 0 stars");
    assert.equal(placedLocal.levels[28].unlocked, true);

    const restartedLocal = resetLocalCourseProgress(placedLocal.profile);
    assert.equal(restartedLocal.profile.startLevel, 1);
    assert.equal(restartedLocal.levels[1].unlocked, true);
    assert.equal(restartedLocal.levels[1].mastered, false);
    assert.equal(restartedLocal.levels[2].unlocked, false);
    assert.equal(restartedLocal.levels[25].mastered, false);

    const summary = computeCourseSummary(restartedLocal.levels);
    assert.equal(summary.currentLevel, 1);
    assert.equal(summary.masteredCount, 0);
    assert.equal(summary.totalXp, 0);

    // Repository resetProgress clears previously placed/mastered levels
    userRepository._resetMemoryStore();
    const user = await userRepository.createUser({
      email: "reset_learner@example.com",
      passwordHash: "hashed",
      displayName: "Meera",
    });

    const repoPlaced = await userRepository.saveCourseProfile(user.id, {
      persona: "student",
      goal: "grammar_basics",
      focus: "both",
      startLevel: 28,
      onboardingDone: true,
    });
    assert.equal(repoPlaced.levels[25].stars, 0);
    assert.equal(repoPlaced.levels[28].unlocked, true);

    const repoReset = await userRepository.saveCourseProfile(user.id, {
      persona: "student",
      goal: "grammar_basics",
      focus: "both",
      startLevel: 1,
      onboardingDone: true,
      resetProgress: true,
    });
    assert.equal(repoReset.levels[1].unlocked, true);
    assert.equal(Boolean(repoReset.levels[2]?.unlocked), false);
    assert.equal(Boolean(repoReset.levels[25]?.unlocked), false);
    assert.equal(Boolean(repoReset.levels[28]?.unlocked), false);
  });
});
