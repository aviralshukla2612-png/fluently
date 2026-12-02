"use client";

import { useState } from "react";
import { GRAMMAR_LESSONS } from "@/data/grammar/lessons.js";
import { getItem, STORAGE_KEYS } from "@/lib/learning/storage.js";
import GrammarQuiz from "./GrammarQuiz";
import {
  BookOpen,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
  Award,
  Sparkles,
  ChevronRight,
} from "lucide-react";

export default function GrammarWorkspace() {
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [activeLessonId, setActiveLessonId] = useState(GRAMMAR_LESSONS[0].id);
  const [isQuizMode, setIsQuizMode] = useState(false);
  const [completedLessonsMap, setCompletedLessonsMap] = useState(() =>
    getItem(STORAGE_KEYS.GRAMMAR_PROGRESS, {})
  );

  const filteredLessons =
    selectedDifficulty === "all"
      ? GRAMMAR_LESSONS
      : GRAMMAR_LESSONS.filter((l) => l.difficulty === selectedDifficulty);

  const activeLesson =
    GRAMMAR_LESSONS.find((l) => l.id === activeLessonId) || GRAMMAR_LESSONS[0];

  const handleSelectLesson = (lessonId) => {
    setActiveLessonId(lessonId);
    setIsQuizMode(false);
  };

  const handleLessonCompleted = (lessonId, score) => {
    setCompletedLessonsMap((prev) => ({
      ...prev,
      [lessonId]: {
        completed: true,
        highScore: Math.max(prev[lessonId]?.highScore || 0, score),
      },
    }));
  };

  return (
    <div className="flex flex-col gap-8 max-w-[1020px] mx-auto">
      {/* Top Header & Difficulty Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE7F5] pb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
            Active Grammar Unit
          </span>
          <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#173B67] mt-0.5">
            {isQuizMode ? `Quiz: ${activeLesson.title}` : activeLesson.title}
          </h2>
        </div>

        {/* Tier switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          {["all", "beginner", "intermediate", "advanced"].map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setSelectedDifficulty(tier)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors focus-accessible ${
                selectedDifficulty === tier
                  ? "bg-[#173B67] text-white shadow-xs"
                  : "bg-[#F4F8FE]/70 text-[#4F6482] hover:text-[#173B67] hover:bg-[#F4F8FE]"
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Lesson View or Quiz View */}
      {isQuizMode ? (
        <GrammarQuiz
          lesson={activeLesson}
          onCompleteLesson={handleLessonCompleted}
          onBackToLesson={() => setIsQuizMode(false)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Lesson Explanations, Rule Box, Examples */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            <div className="bg-[#F4F8FE]/70 rounded-2xl p-6 sm:p-8  flex flex-col gap-6">
              {/* Unit Meta */}
              <div className="flex items-center justify-between border-b border-[#E6EFFA] pb-4">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#4A75C5]">
                    {activeLesson.category}
                  </span>
                  <h3 className="font-heading font-bold text-2xl text-[#173B67] mt-1">
                    {activeLesson.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#4F6482] bg-[#F4F8FE] border border-[#173B67]/12 px-3 py-1 rounded-full capitalize">
                    {activeLesson.difficulty}
                  </span>
                  {completedLessonsMap[activeLesson.id]?.completed && (
                    <span className="text-xs text-[#15803D] bg-[#ECFDF5] border border-[#B7D5F3] px-2.5 py-1 rounded-full flex items-center gap-1 font-medium">
                      <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Completed</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Learning Objective */}
              <div className="p-4 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[#4A75C5] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-[#173B67] font-medium leading-relaxed">
                  <strong>Objective:</strong> {activeLesson.learningObjective}
                </p>
              </div>

              {/* Short explanation */}
              <p className="text-sm text-[#4F6482] leading-relaxed">
                {activeLesson.shortExplanation}
              </p>

              {/* Grammar Formula / Form Rule Box */}
              <div className="p-4 sm:p-5 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#173B67]">
                  Sentence Structure Formula
                </span>
                <code className="text-sm font-mono text-[#173B67] bg-[#F4F8FE]/70 p-3 rounded-lg block overflow-x-auto">
                  {activeLesson.grammarRule}
                </code>
              </div>

              {/* Authentic Conversational Examples */}
              <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#173B67]">
                  Authentic Conversational Examples
                </span>
                <div className="flex flex-col gap-2.5">
                  {activeLesson.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                    >
                      <span className="font-medium text-[#173B67] text-sm">
                        {ex.sentence}
                      </span>
                      <span className="text-[#4F6482] italic text-[11px] shrink-0">
                        {ex.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Common Mistakes */}
              {activeLesson.commonMistakes && activeLesson.commonMistakes.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#173B67] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#93621B]" aria-hidden="true" />
                    <span>Common Learner Mistakes</span>
                  </span>
                  <div className="flex flex-col gap-3">
                    {activeLesson.commonMistakes.map((mistake, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl flex flex-col gap-1.5 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-[#A5413B] line-through font-medium">
                            {mistake.incorrect}
                          </span>
                          <span className="text-[#4F6482]">→</span>
                          <span className="text-[#15803D] font-semibold">
                            {mistake.correct}
                          </span>
                        </div>
                        <p className="text-[#4F6482] text-[11px]">
                          {mistake.explanation}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Practice Button */}
              <div className="pt-4 border-t border-[#E6EFFA] flex items-center justify-between">
                <span className="text-xs text-[#7B8EA8]">
                  {activeLesson.practiceQuestions?.length || 0} interactive questions available
                </span>
                <button
                  type="button"
                  onClick={() => setIsQuizMode(true)}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#173B67] text-white text-xs sm:text-sm font-semibold hover:bg-[#102B4D] shadow-sm transition-colors focus-accessible"
                >
                  <span>Practice Structure</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Curriculum List & Progress */}
          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-[#F4F8FE]/70 rounded-2xl p-6 ">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#4A75C5]" aria-hidden="true" />
                  <h3 className="font-heading font-semibold text-base text-[#173B67]">
                    Curriculum Units
                  </h3>
                </div>
                <span className="text-xs text-[#7B8EA8]">
                  {filteredLessons.length} units
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {filteredLessons.map((l) => {
                  const isCompleted = completedLessonsMap[l.id]?.completed;
                  const isCurrent = l.id === activeLessonId;

                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => handleSelectLesson(l.id)}
                      className={`p-3 rounded-xl border text-left flex items-center justify-between text-xs transition-colors focus-accessible ${
                        isCurrent
                          ? "bg-[#F4F8FE] border-[#173B67] font-semibold text-[#173B67]"
                          : "bg-white border-[#DCE7F5] text-[#4F6482] hover:bg-[#F4F8FE]"
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate pr-2">
                        {isCompleted ? (
                          <CheckCircle className="w-3.5 h-3.5 text-[#15803D] shrink-0" aria-hidden="true" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-[#DCE7F5] shrink-0" />
                        )}
                        <span className="truncate">{l.title}</span>
                      </div>
                      <span className="text-[10px] font-medium capitalize text-[#7B8EA8] shrink-0">
                        {l.difficulty}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#F4F8FE] border border-[#173B67]/12 rounded-2xl p-6">
              <h4 className="font-heading font-semibold text-sm text-[#173B67] mb-2 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <span>Contextual Grammar Principle</span>
              </h4>
              <p className="text-xs text-[#4F6482] leading-relaxed">
                Rather than memorizing abstract tables, internalize patterns through repeated contextual exposure and active question answering.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
