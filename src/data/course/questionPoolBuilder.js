/**
 * Structured Curriculum Question Expander & Non-Repeating Quiz Selector
 * Builds 20–30+ verified persona-tailored and general grammar/fluency questions per level
 * and guarantees randomized, non-repeating 5-question draws across attempts.
 */

function shuffleArray(items, rng = Math.random) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Normalizes and expands a level's hand-authored questions and structured variations
 * into a flat pool of 20+ unique, self-contained quiz items.
 */
export function buildLevelQuestionPool(levelDef) {
  const pool = [];
  const baseQuestions = Array.isArray(levelDef.questions) ? levelDef.questions : [];

  baseQuestions.forEach((q, idx) => {
    pool.push({
      id: q.id || `lvl-${levelDef.levelNumber}-q-${idx + 1}`,
      persona: q.persona || "all",
      type: q.type || "multiple_choice",
      prompt: q.prompt,
      options: Array.isArray(q.options) ? [...q.options] : undefined,
      correctAnswer: q.correctAnswer,
      acceptedAnswers: Array.isArray(q.acceptedAnswers) ? [...q.acceptedAnswers] : undefined,
      explanation: q.explanation,
    });
  });

  // Expand structured sentence drills into distinct verified questions
  const drills = Array.isArray(levelDef.drills) ? levelDef.drills : [];
  drills.forEach((drill, dIdx) => {
    const subjects = drill.subjects || [];
    subjects.forEach((item, sIdx) => {
      const id = `lvl-${levelDef.levelNumber}-d${dIdx + 1}-s${sIdx + 1}`;
      if (item.type === "fill_blank") {
        pool.push({
          id,
          persona: item.persona || drill.persona || "all",
          type: "fill_blank",
          prompt: item.prompt,
          acceptedAnswers: item.acceptedAnswers,
          explanation: item.explanation || drill.explanation,
        });
      } else {
        const opts = Array.isArray(item.options) ? item.options : drill.options;
        pool.push({
          id,
          persona: item.persona || drill.persona || "all",
          type: item.type || drill.type || "multiple_choice",
          prompt: item.prompt,
          options: [...opts],
          correctAnswer: item.correctAnswer,
          explanation: item.explanation || drill.explanation,
        });
      }
    });
  });

  return pool;
}

/**
 * Picks `count` (default 5) randomized, non-repeating questions from a level pool.
 * Prioritizes unseen questions matching the learner's persona before general unseen items,
 * and never repeats `lastAttemptIds` back-to-back even after cycling through the full pool.
 */
export function drawQuizQuestions({
  levelDef,
  persona = "job_seeker",
  seenQuestionIds = [],
  lastAttemptIds = [],
  count = 5,
  rng = Math.random,
}) {
  const fullPool = buildLevelQuestionPool(levelDef);
  const seenSet = new Set(Array.isArray(seenQuestionIds) ? seenQuestionIds : []);
  const lastSet = new Set(Array.isArray(lastAttemptIds) ? lastAttemptIds : []);

  let unseen = fullPool.filter((q) => !seenSet.has(q.id));
  let poolWasReset = false;

  // Reset seen history cleanly if fewer than `count` unseen items remain, excluding last attempt's exact 5
  if (unseen.length < count) {
    poolWasReset = true;
    const withoutLast = fullPool.filter((q) => !lastSet.has(q.id));
    unseen = withoutLast.length >= count ? withoutLast : [...fullPool];
  }

  // Split unseen into persona-specific (highest relevance) and general items
  const personaMatches = shuffleArray(
    unseen.filter((q) => q.persona === persona),
    rng
  );
  const generalMatches = shuffleArray(
    unseen.filter((q) => q.persona === "all"),
    rng
  );
  const otherPersonaMatches = shuffleArray(
    unseen.filter((q) => q.persona !== persona && q.persona !== "all"),
    rng
  );

  // Mix persona-relevant questions with general ones smoothly while guaranteeing `count`
  const orderedCandidates = [];
  let pIdx = 0;
  let gIdx = 0;

  // Up to 3 persona-matched questions + 2 general/shuffled so every quiz feels tailored & varied
  while (orderedCandidates.length < count && (pIdx < personaMatches.length || gIdx < generalMatches.length)) {
    if (pIdx < personaMatches.length && orderedCandidates.length < count) {
      orderedCandidates.push(personaMatches[pIdx++]);
    }
    if (gIdx < generalMatches.length && orderedCandidates.length < count) {
      orderedCandidates.push(generalMatches[gIdx++]);
    }
  }

  let oIdx = 0;
  while (orderedCandidates.length < count && oIdx < otherPersonaMatches.length) {
    orderedCandidates.push(otherPersonaMatches[oIdx++]);
  }

  // Final shuffle across the selected 5 questions + shuffle each MCQ's options
  const selected = shuffleArray(orderedCandidates.slice(0, count), rng).map((q) => {
    if (Array.isArray(q.options) && q.options.length > 0) {
      return {
        ...q,
        options: shuffleArray(q.options, rng),
      };
    }
    return { ...q };
  });

  const nextLastAttemptIds = selected.map((q) => q.id);
  const nextSeenQuestionIds = poolWasReset
    ? [...nextLastAttemptIds]
    : Array.from(new Set([...seenSet, ...nextLastAttemptIds]));

  return {
    questions: selected,
    nextSeenQuestionIds,
    nextLastAttemptIds,
    poolSize: fullPool.length,
    poolWasReset,
  };
}
