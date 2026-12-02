"use client";

import { CONVERSATION_SCENARIOS } from "@/data/conversation/scenarios.js";
import { X, Check, Compass } from "lucide-react";

export default function ScenarioSelectorModal({
  isOpen = false,
  currentScenarioId = "free",
  onSelectScenario = () => {},
  onClose = () => {},
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scenario-modal-title"
    >
      <div className="bg-[#F4F8FE]/70 rounded-3xl max-w-[620px] w-full p-6 shadow-2xl flex flex-col gap-5 max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6EFFA] pb-3">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-[#4A75C5]" aria-hidden="true" />
            <h3 id="scenario-modal-title" className="font-heading font-bold text-lg text-[#173B67]">
              Choose Conversation Scenario
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#4F6482] hover:text-[#173B67] rounded-lg transition-colors focus-accessible"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scenarios Grid */}
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2.5">
          {CONVERSATION_SCENARIOS.map((scen) => {
            const isSelected = scen.id === currentScenarioId;

            return (
              <button
                key={scen.id}
                type="button"
                onClick={() => {
                  onSelectScenario(scen.id);
                  onClose();
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all focus-accessible flex items-start justify-between gap-3 ${
                  isSelected
                    ? "bg-[#EAF2FC]/60 border-[#173B67] shadow-xs"
                    : "bg-[#F4F8FE] border-[#DCE7F5] hover:bg-white hover:border-[#B7D5F3]"
                }`}
              >
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-semibold text-sm text-[#173B67]">
                      {scen.name}
                    </span>
                    <span className="text-[10px] font-medium text-[#4A75C5] bg-[#EAF2FC] px-2 py-0.5 rounded-full">
                      {scen.difficultyRecommendation}
                    </span>
                  </div>
                  <p className="text-xs text-[#4F6482] mt-1 leading-relaxed">
                    {scen.description}
                  </p>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-[#173B67] shrink-0 mt-1" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E6EFFA] text-xs text-[#4F6482]">
          <span>Changing scenario starts a fresh practice topic.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[#F4F8FE] border border-[#173B67]/12 text-xs font-medium text-[#173B67] hover:bg-white transition-colors focus-accessible"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
