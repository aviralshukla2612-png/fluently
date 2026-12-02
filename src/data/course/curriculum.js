/**
 * Unified 55-Level English Mastery Curriculum Registry
 * Combines Easy (1–18), Medium (19–37), and Difficult (38–55) tiers with Persona Skins.
 */

import { LEVELS_1_9 } from "./levels1_9.js";
import { LEVELS_10_18 } from "./levels10_18.js";
import { LEVELS_19_27 } from "./levels19_27.js";
import { LEVELS_28_37 } from "./levels28_37.js";
import { LEVELS_38_46 } from "./levels38_46.js";
import { LEVELS_47_55 } from "./levels47_55.js";
import { getPersonaMeta } from "./personas.js";

export const COURSE_TIERS = [
  {
    id: "easy",
    label: "Tier 1 · Easy",
    subtitle: "Core Foundations, Articles, Verbs & Everyday Time",
    levelRange: [1, 18],
  },
  {
    id: "medium",
    label: "Tier 2 · Medium",
    subtitle: "Real Fluency, Perfect Tenses, Modals & Connectors",
    levelRange: [19, 37],
  },
  {
    id: "difficult",
    label: "Tier 3 · Difficult",
    subtitle: "Conditionals, Voice, Phrasals, Tone & Executive Mastery",
    levelRange: [38, 55],
  },
];

export const COURSE_CHAPTERS = [
  { chapter: 1, tier: "easy", defaultTitle: "Building Blocks & Articles", levelRange: [1, 6] },
  { chapter: 2, tier: "easy", defaultTitle: "Core Verbs & Present Time", levelRange: [7, 12] },
  { chapter: 3, tier: "easy", defaultTitle: "Adjectives, Prepositions, Past & Future", levelRange: [13, 18] },
  { chapter: 4, tier: "medium", defaultTitle: "Mastering Tenses & Agreement", levelRange: [19, 24] },
  { chapter: 5, tier: "medium", defaultTitle: "Polite Modals & Comparisons", levelRange: [25, 29] },
  { chapter: 6, tier: "medium", defaultTitle: "Connectors, Precision & Fluency Check", levelRange: [30, 37] },
  { chapter: 7, tier: "difficult", defaultTitle: "Conditionals, Clauses & Past Perfect", levelRange: [38, 43] },
  { chapter: 8, tier: "difficult", defaultTitle: "Passive Voice, Speech & Meaning Shifts", levelRange: [44, 49] },
  { chapter: 9, tier: "difficult", defaultTitle: "Phrasal Verbs, Collocations & Tone Mastery", levelRange: [50, 55] },
];

export const COURSE_LEVELS = [
  ...LEVELS_1_9,
  ...LEVELS_10_18,
  ...LEVELS_19_27,
  ...LEVELS_28_37,
  ...LEVELS_38_46,
  ...LEVELS_47_55,
];

export function getLevelByNumber(levelNumber) {
  const num = Number(levelNumber) || 1;
  return COURSE_LEVELS.find((lvl) => lvl.levelNumber === num) || COURSE_LEVELS[0];
}

export function getChapterTitleForPersona(chapterNum, personaId) {
  const persona = getPersonaMeta(personaId);
  if (persona?.chapterTitles?.[chapterNum]) {
    return persona.chapterTitles[chapterNum];
  }
  const ch = COURSE_CHAPTERS.find((c) => c.chapter === chapterNum);
  return ch?.defaultTitle || `Chapter ${chapterNum}`;
}

export function getPersonalizedLevelContent(levelNumber, profile = {}) {
  const level = getLevelByNumber(levelNumber);
  const personaId = profile?.persona || "job_seeker";
  const focus = profile?.focus || "both";
  const personaMeta = getPersonaMeta(personaId);

  const example =
    level.personaExamples?.[personaId] ||
    level.personaExamples?.job_seeker ||
    Object.values(level.personaExamples || {})[0];

  const secondaryExamples = Object.entries(level.personaExamples || {})
    .filter(([key]) => key !== personaId)
    .slice(0, 2)
    .map(([key, val]) => ({
      personaLabel: getPersonaMeta(key).label,
      ...val,
    }));

  const speakWritePrompt =
    level.speakWritePrompt?.[personaId] ||
    level.speakWritePrompt?.job_seeker ||
    "Say or write one real-life sentence using today's grammar rule.";

  return {
    ...level,
    chapterTitle: getChapterTitleForPersona(level.chapter, personaId),
    personaLabel: personaMeta.label,
    personaBadge: personaMeta.tagBadge,
    primaryExample: example,
    secondaryExamples,
    activeSpeakWritePrompt: speakWritePrompt,
    preferredPracticeMode: focus === "writing" ? "write" : "speak",
  };
}
