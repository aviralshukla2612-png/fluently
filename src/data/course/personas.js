/**
 * Personalized Learner Personas, Chapter Themes, Goals, Focus Modes & Placement Check
 * Separates the 55-level Grammar & Fluency Spine from the Persona Skin.
 */

export const COURSE_PERSONAS = [
  {
    id: "student",
    label: "Student",
    subtitle: "College classes, presentations & exams",
    coachGreeting: "Got it — we'll use campus discussions, presentations, and study examples instead of dry textbook rules.",
    tagBadge: "Campus & Exams",
    chapterTitles: {
      1: "Campus Building Blocks",
      2: "Core Verbs & Daily Study",
      3: "Past Projects, Dates & Plans",
      4: "Tenses & Academic Agreement",
      5: "Polite Requests, Comparisons & Logic",
      6: "Essay Precision & Spoken Fluency",
      7: "Conditionals & Complex Clauses",
      8: "Formal Voice & Reported Ideas",
      9: "Advanced Nuance & Presentation Mastery",
    },
  },
  {
    id: "job_seeker",
    label: "Job Seeker",
    subtitle: "Interviews, HR rounds & resumes",
    coachGreeting: "Awesome — every level will train your grammar and voice on real interview answers and HR follow-ups.",
    tagBadge: "Interview Ready",
    chapterTitles: {
      1: "Interview Foundations",
      2: "Essential Verbs & Role Intros",
      3: "Past Experience & Career Plans",
      4: "Results Tenses & Crisp Agreement",
      5: "Confident Modals & Clear Reasons",
      6: "Sharp Answers & Resume Writing",
      7: "Hypotheticals & Impact Clauses",
      8: "Formal Passive & HR Indirect Q&A",
      9: "Executive Phrasals & Interview Mastery",
    },
  },
  {
    id: "working_pro",
    label: "Working Pro",
    subtitle: "Office calls, standups & clear emails",
    coachGreeting: "Perfect — we'll ground every rule in standups, client calls, and crisp workplace emails.",
    tagBadge: "Workplace Pro",
    chapterTitles: {
      1: "Workplace Basics",
      2: "Daily Action Verbs & Status Updates",
      3: "Deadlines, Prepositions & Past Reports",
      4: "Project Progress & Agreement",
      5: "Diplomatic Modals & Trade-offs",
      6: "Clean Emails & Meeting Replies",
      7: "Risk Conditionals & Detailed Specs",
      8: "Formal Reports & Indirect Updates",
      9: "Leadership Tone & Meeting Mastery",
    },
  },
  {
    id: "business",
    label: "Business / Freelance",
    subtitle: "Client pitching, calls & deals",
    coachGreeting: "Great choice — you'll practice clear client pitches, proposals, pricing follow-ups, and negotiations.",
    tagBadge: "Client & Deals",
    chapterTitles: {
      1: "Client Foundations",
      2: "Service Intros & Core Verbs",
      3: "Schedules, Timelines & Past Wins",
      4: "Project Delivery & Agreement",
      5: "Proposal Modals & Value Comparisons",
      6: "Persuasive Messages & Client Chats",
      7: "Deal Conditionals & Scope Clauses",
      8: "Formal Contracts & Reported Terms",
      9: "Negotiation Nuance & Pitch Mastery",
    },
  },
  {
    id: "everyday",
    label: "Daily Life & Travel",
    subtitle: "Everyday conversations & confidence",
    coachGreeting: "Love it — let's make everyday conversations, shopping, trips, and new friendships feel effortless.",
    tagBadge: "Daily Confidence",
    chapterTitles: {
      1: "Everyday Foundations",
      2: "Action Verbs & Daily Routines",
      3: "Times, Places & Story Basics",
      4: "Life Stories & Natural Agreement",
      5: "Polite Requests & Everyday Choices",
      6: "Natural Replies & Smooth Chats",
      7: "What-If Situations & Storytelling",
      8: "News, Indirect Questions & Clarity",
      9: "Everyday Idioms & Natural Fluency",
    },
  },
];

export const COURSE_GOALS = [
  {
    id: "speaking_hesitation",
    label: "Stop freezing when speaking",
    subtitle: "I know the words in my head, but hesitate out loud",
    recommendedFocus: "speaking",
  },
  {
    id: "writing_mistakes",
    label: "Write clean, mistake-free English",
    subtitle: "Fix grammar errors in emails, chats, or answers",
    recommendedFocus: "writing",
  },
  {
    id: "grammar_basics",
    label: "Build strong grammar from zero",
    subtitle: "Articles, verbs, tenses, and sentence structure step-by-step",
    recommendedFocus: "both",
  },
  {
    id: "career_fluency",
    label: "Sound confident in interviews & calls",
    subtitle: "Think faster and speak naturally under pressure",
    recommendedFocus: "both",
  },
];

export const COURSE_FOCUS_OPTIONS = [
  {
    id: "speaking",
    label: "Speak Confidently",
    subtitle: "Voice drills first + optional typing fallback",
    badge: "+10 XP voice bonus",
  },
  {
    id: "writing",
    label: "Write Clearly",
    subtitle: "Sentence craft, emails & error spotting first",
    badge: "Sharp accuracy",
  },
  {
    id: "both",
    label: "Speaking + Writing",
    subtitle: "Balanced path across all 55 levels",
    badge: "Most popular",
  },
];

export const STARTING_PATHS = [
  {
    id: "easy_start",
    title: "Start from Level 1 (Easy)",
    subtitle: "Master sentence basics, articles (a/an/the), and core verbs step by step.",
    startLevel: 1,
    badge: "Fresh Foundation",
  },
  {
    id: "quick_check",
    title: "Take 60-Second Skill Check",
    subtitle: "Answer 4 quick questions to skip basics you already know (jump up to Medium).",
    startLevel: null,
    badge: "Smart Placement",
  },
];

/**
 * 4 quick non-repeating placement diagnostic questions (covering Easy -> Medium -> Difficult)
 * Used ONLY if user chooses "Take 60-Second Skill Check" during onboarding.
 */
export const PLACEMENT_QUESTIONS = [
  {
    id: "place-1",
    tier: "easy",
    prompt: "She spent _______ hour preparing _______ presentation.",
    options: ["an / a", "a / an", "an / an", "a / a"],
    correctAnswer: "an / a",
  },
  {
    id: "place-2",
    tier: "easy",
    prompt: "Each member of our team _______ responsible for weekly updates.",
    options: ["is", "are", "were", "be"],
    correctAnswer: "is",
  },
  {
    id: "place-3",
    tier: "medium",
    prompt: "I have worked on this project _______ three months.",
    options: ["for", "since", "from", "during"],
    correctAnswer: "for",
  },
  {
    id: "place-4",
    tier: "difficult",
    prompt: "If I _______ earlier about the meeting, I would have joined on time.",
    options: ["had known", "knew", "would know", "have known"],
    correctAnswer: "had known",
  },
];

export function computePlacementStartLevel(scoreOutOf4) {
  if (scoreOutOf4 >= 4) return 28; // Deep into Medium, skips early fundamentals cleanly
  if (scoreOutOf4 >= 3) return 19; // Starts right at Tier 2 Medium
  if (scoreOutOf4 >= 2) return 10; // Mid Tier 1 Easy (Present Simple & Questions)
  return 1;
}

export function getPersonaMeta(personaId) {
  return COURSE_PERSONAS.find((p) => p.id === personaId) || COURSE_PERSONAS[1];
}
