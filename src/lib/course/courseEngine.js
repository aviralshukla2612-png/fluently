/**
 * Course Progression, Practice Evaluation, Grading & Dual Persistence Engine
 * Works seamlessly offline/guest via localStorage and in Node tests, while syncing cleanly with PostgreSQL.
 */

import { getItem, setItem, STORAGE_KEYS } from "../learning/storage.js";
import { COURSE_LEVELS, getLevelByNumber } from "../../data/course/curriculum.js";
import { drawQuizQuestions } from "../../data/course/questionPoolBuilder.js";

export const TOTAL_COURSE_LEVELS = 55;
export const PASSING_QUIZ_SCORE = 5;

export const DEFAULT_COURSE_PROFILE = {
  persona: "job_seeker",
  goal: "speaking_hesitation",
  focus: "both",
  startLevel: 1,
  onboardingDone: false,
};

export function normalizeCourseProfile(raw) {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_COURSE_PROFILE };
  }
  const validPersonas = new Set(["student", "job_seeker", "working_pro", "business", "everyday"]);
  const validFocus = new Set(["speaking", "writing", "both"]);
  const startLevel = Math.max(1, Math.min(TOTAL_COURSE_LEVELS, Number(raw.startLevel) || 1));

  return {
    persona: validPersonas.has(raw.persona) ? raw.persona : "job_seeker",
    goal: typeof raw.goal === "string" && raw.goal ? raw.goal : "speaking_hesitation",
    focus: validFocus.has(raw.focus) ? raw.focus : "both",
    startLevel,
    onboardingDone: Boolean(raw.onboardingDone),
  };
}

export function createDefaultLevelProgress(levelNumber, startLevel = 1) {
  const num = Number(levelNumber) || 1;
  const tier = num <= 18 ? "easy" : num <= 37 ? "medium" : "difficult";
  const testedOut = num < startLevel;
  return {
    levelNumber: num,
    tier,
    unlocked: num <= startLevel,
    mastered: testedOut,
    testedOut,
    bestScore: testedOut ? 5 : 0,
    stars: 0,
    attemptsCount: 0,
    xpEarned: 0,
    stepCompleted: 1,
    practiceModeUsed: null,
    seenQuestionIds: [],
    lastAttemptIds: [],
    masteredAt: null,
  };
}

export function mergeCourseProgressMap(savedLevels = {}, startLevel = 1) {
  const merged = {};
  const safeSaved = savedLevels && typeof savedLevels === "object" ? savedLevels : {};

  for (const lvl of COURSE_LEVELS) {
    const num = lvl.levelNumber;
    const base = createDefaultLevelProgress(num, startLevel);
    const existing = safeSaved[num] || safeSaved[String(num)];

    if (existing) {
      const prevMastered = num > 1 ? Boolean(merged[num - 1]?.mastered) : true;
      const unlocked = Boolean(existing.unlocked || num <= startLevel || prevMastered);
      const bestScore = Math.max(base.bestScore, Number(existing.bestScore) || 0);
      const mastered = Boolean(existing.mastered || bestScore >= PASSING_QUIZ_SCORE);
      merged[num] = {
        ...base,
        ...existing,
        levelNumber: num,
        unlocked,
        mastered,
        bestScore,
        stars: Math.max(base.stars, Number(existing.stars) || 0),
        attemptsCount: Number(existing.attemptsCount) || 0,
        xpEarned: Math.max(base.xpEarned, Number(existing.xpEarned) || 0),
        stepCompleted: Math.max(1, Number(existing.stepCompleted) || 1),
        seenQuestionIds: Array.isArray(existing.seenQuestionIds) ? existing.seenQuestionIds : [],
        lastAttemptIds: Array.isArray(existing.lastAttemptIds) ? existing.lastAttemptIds : [],
      };
    } else {
      const prevMastered = num > 1 ? Boolean(merged[num - 1]?.mastered) : false;
      merged[num] = {
        ...base,
        unlocked: base.unlocked || prevMastered,
      };
    }
  }

  return merged;
}

export function computeCourseSummary(levelsMap = {}) {
  let masteredCount = 0;
  let totalXp = 0;
  let highestUnlocked = 1;
  let currentLevel = 1;

  for (let num = 1; num <= TOTAL_COURSE_LEVELS; num++) {
    const row = levelsMap[num];
    if (!row) continue;
    if (row.unlocked) highestUnlocked = num;
    if (row.mastered) {
      masteredCount += 1;
    } else if (row.unlocked && currentLevel === 1) {
      currentLevel = num;
    }
    totalXp += Number(row.xpEarned) || 0;
  }

  // Find first unlocked non-mastered level, or highest unlocked if all mastered
  let activeCandidate = null;
  for (let num = 1; num <= TOTAL_COURSE_LEVELS; num++) {
    if (levelsMap[num]?.unlocked && !levelsMap[num]?.mastered) {
      activeCandidate = num;
      break;
    }
  }

  currentLevel = activeCandidate || highestUnlocked;

  return {
    currentLevel,
    highestUnlocked,
    masteredCount,
    totalLevels: TOTAL_COURSE_LEVELS,
    totalXp,
    percentComplete: Math.round((masteredCount / TOTAL_COURSE_LEVELS) * 100),
  };
}

/**
 * Generates a fresh 5-question randomized set without repeating previously seen questions.
 */
export function startLevelQuiz({ levelNumber, profile, levelProgress, rng = Math.random }) {
  const levelDef = getLevelByNumber(levelNumber);
  return drawQuizQuestions({
    levelDef,
    persona: profile?.persona || "job_seeker",
    seenQuestionIds: levelProgress?.seenQuestionIds || [],
    lastAttemptIds: levelProgress?.lastAttemptIds || [],
    count: 5,
    rng,
  });
}

export function checkSingleQuizAnswer(question, { selectedOption = null, typedAnswer = "" } = {}) {
  if (!question) return { isCorrect: false };
  if (question.type === "fill_blank") {
    const clean = String(typedAnswer || "").trim().toLowerCase();
    const accepted = Array.isArray(question.acceptedAnswers)
      ? question.acceptedAnswers.map((a) => String(a).trim().toLowerCase())
      : [];
    return {
      isCorrect: clean.length > 0 && accepted.includes(clean),
      expectedDisplay: question.acceptedAnswers?.[0] || "",
    };
  }
  return {
    isCorrect: selectedOption === question.correctAnswer,
    expectedDisplay: question.correctAnswer,
  };
}

export function scoreCompletedQuiz({ levelNumber, scoreCount, totalCount = 5 }) {
  const safeScore = Math.max(0, Math.min(totalCount, Number(scoreCount) || 0));
  const passed = safeScore >= PASSING_QUIZ_SCORE && totalCount === PASSING_QUIZ_SCORE;
  const stars = safeScore === 5 ? 3 : safeScore >= 4 ? 2 : safeScore >= 2 ? 1 : 0;
  const xpAwarded = passed ? 50 : safeScore * 5;
  const tier = levelNumber <= 18 ? "easy" : levelNumber <= 37 ? "medium" : "difficult";

  return {
    levelNumber,
    tier,
    score: safeScore,
    total: totalCount,
    passed,
    unlockedNextLevel: passed && levelNumber < TOTAL_COURSE_LEVELS ? levelNumber + 1 : null,
    stars,
    xpAwarded,
  };
}

/**
 * Deterministic instant evaluator for Step 3 Speak & Write practice.
 * Checks length, sentence quality, level common traps, and grants a +10 XP bonus when spoken!
 */
export function evaluateSpeakWriteInput({ text, mode = "speak", levelDef }) {
  const cleaned = String(text || "").trim();
  const words = cleaned.split(/\s+/).filter(Boolean);

  if (words.length < 3) {
    return {
      accepted: false,
      feedback: "Write or say a full short sentence (at least 3 words) so we can check your grammar.",
      tip: levelDef?.shortRule || "",
      xpBonus: 0,
    };
  }

  const lower = cleaned.toLowerCase();
  const hints = Array.isArray(levelDef?.hintWords) ? levelDef.hintWords : [];
  const usedHint = hints.some((h) => lower.includes(String(h).toLowerCase().split(" ")[0]));

  // Detect common exact slip patterns from commonTrap if applicable
  const notes = [];
  if (levelDef?.levelNumber === 4) {
    if (/\ba\s+(hour|honest|umbrella|intern|apple|orange|urgent|office|exam)\b/i.test(cleaned)) {
      notes.push("Watch vowel sounds: words like 'hour', 'honest', or 'intern' take 'an', not 'a'.");
    }
    if (/\ban\s+(university|uniform|european|user|one-year)\b/i.test(cleaned)) {
      notes.push("Watch consonant glide sounds: words like 'university' start with /yu/, so say 'a university'.");
    }
  } else if (levelDef?.levelNumber === 32) {
    if (/\b(advices|informations|feedbacks|luggages|furnitures|equipments)\b/i.test(cleaned)) {
      notes.push("Remember uncountable nouns like advice, feedback, and information never take '-s'.");
    }
  } else if (levelDef?.levelNumber === 31) {
    if (/\balthough\b.*\bbut\b/i.test(cleaned)) {
      notes.push("Keep one connector: drop 'but' when you start a sentence with 'Although'.");
    }
    if (/\bdespite of\b/i.test(cleaned)) {
      notes.push("Say 'despite' without 'of' (or use 'in spite of').");
    }
  }

  if (notes.length > 0) {
    return {
      accepted: true,
      hasCaution: true,
      feedback: notes[0],
      tip: `Quick rule: ${levelDef?.shortRule || ""}`,
      xpBonus: mode === "speak" ? 15 : 5,
    };
  }

  const modeBonus = mode === "speak" ? 20 : 10;
  return {
    accepted: true,
    hasCaution: false,
    feedback:
      mode === "speak"
        ? usedHint
          ? "Clear spoken sentence using the target pattern! +20 Voice XP earned."
          : "Nice natural spoken attempt! Let's lock it in with the 5-question check (+20 Voice XP)."
        : usedHint
        ? "Clean written sentence matching this level's rule! +10 Writing XP earned."
        : "Clean written practice! Ready for your 5-question check (+10 Writing XP).",
    tip: `Compare with rule: ${levelDef?.shortRule || ""}`,
    xpBonus: modeBonus,
  };
}

// ---- Client LocalStorage Persistence Helpers ----

export function loadLocalCourseState() {
  const savedProfile = getItem(STORAGE_KEYS.COURSE_PROFILE, null);
  const profile = normalizeCourseProfile(savedProfile);
  const savedLevels = getItem(STORAGE_KEYS.COURSE_PROGRESS, {});
  const levels = mergeCourseProgressMap(savedLevels, profile.startLevel);
  return { profile, levels };
}

export function saveLocalCourseProfile(nextProfile, { resetProgress = false } = {}) {
  const normalized = normalizeCourseProfile(nextProfile);
  setItem(STORAGE_KEYS.COURSE_PROFILE, normalized);
  if (resetProgress) {
    clearPendingCourseTravel();
  }
  const currentLevels = resetProgress ? {} : getItem(STORAGE_KEYS.COURSE_PROGRESS, {});
  const merged = mergeCourseProgressMap(currentLevels, normalized.startLevel);
  setItem(STORAGE_KEYS.COURSE_PROGRESS, merged);
  return { profile: normalized, levels: merged };
}

export function resetLocalCourseProgress(currentProfile = DEFAULT_COURSE_PROFILE) {
  const base = normalizeCourseProfile(currentProfile);
  return saveLocalCourseProfile(
    {
      ...base,
      startLevel: 1,
      onboardingDone: true,
    },
    { resetProgress: true }
  );
}

export function saveLocalCourseLevelUpdate(levelUpdate) {
  const current = loadLocalCourseState();
  const levelNumber = Number(levelUpdate.levelNumber) || 1;
  const existing = current.levels[levelNumber] || createDefaultLevelProgress(levelNumber, current.profile.startLevel);

  const nextBest = Math.max(existing.bestScore || 0, Number(levelUpdate.bestScore) || 0);
  const nextMastered = Boolean(existing.mastered || levelUpdate.mastered || nextBest >= PASSING_QUIZ_SCORE);

  const updatedLevels = {
    ...current.levels,
    [levelNumber]: {
      ...existing,
      ...levelUpdate,
      levelNumber,
      unlocked: true,
      bestScore: nextBest,
      mastered: nextMastered,
      stars: Math.max(existing.stars || 0, Number(levelUpdate.stars) || 0),
      attemptsCount: Math.max(existing.attemptsCount || 0, Number(levelUpdate.attemptsCount) || 0),
      xpEarned: Math.max(existing.xpEarned || 0, Number(levelUpdate.xpEarned) || 0),
      stepCompleted: Math.max(existing.stepCompleted || 1, Number(levelUpdate.stepCompleted) || 1),
      seenQuestionIds: Array.isArray(levelUpdate.seenQuestionIds)
        ? levelUpdate.seenQuestionIds
        : existing.seenQuestionIds || [],
      lastAttemptIds: Array.isArray(levelUpdate.lastAttemptIds)
        ? levelUpdate.lastAttemptIds
        : existing.lastAttemptIds || [],
      masteredAt: existing.masteredAt || (nextMastered ? new Date().toISOString() : null),
    },
  };

  if (nextMastered && levelNumber < TOTAL_COURSE_LEVELS) {
    const nextNum = levelNumber + 1;
    updatedLevels[nextNum] = {
      ...(updatedLevels[nextNum] || createDefaultLevelProgress(nextNum, current.profile.startLevel)),
      unlocked: true,
    };
  }

  setItem(STORAGE_KEYS.COURSE_PROGRESS, updatedLevels);
  return { profile: current.profile, levels: updatedLevels };
}

// ---- Pending Roadmap Travel Celebration Handoff ----

const PENDING_TRAVEL_KEY = "fluently_course_pending_travel_v1";

export function queuePendingCourseTravel({ fromLevel, toLevel }) {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(
      PENDING_TRAVEL_KEY,
      JSON.stringify({
        fromLevel: Number(fromLevel),
        toLevel: Number(toLevel),
        createdAt: Date.now(),
      })
    );
  } catch {
    // Ignore storage restriction
  }
}

export function clearPendingCourseTravel() {
  if (typeof window === "undefined" || !window.sessionStorage) return;
  try {
    window.sessionStorage.removeItem(PENDING_TRAVEL_KEY);
  } catch {
    // Ignore
  }
}

export function consumePendingCourseTravel() {
  if (typeof window === "undefined" || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(PENDING_TRAVEL_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(PENDING_TRAVEL_KEY);
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.fromLevel !== "number" ||
      typeof parsed.toLevel !== "number"
    ) {
      return null;
    }
    // Expire stale celebrations older than 60 seconds
    if (typeof parsed.createdAt === "number" && Date.now() - parsed.createdAt > 60000) {
      return null;
    }
    return {
      fromLevel: parsed.fromLevel,
      toLevel: parsed.toLevel,
    };
  } catch {
    return null;
  }
}
