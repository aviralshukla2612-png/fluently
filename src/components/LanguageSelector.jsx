"use client";

import { useState } from "react";
import { Globe, ChevronDown } from "lucide-react";

const ACCENT_MODES = [
  { id: "us", code: "US", label: "US English" },
  { id: "uk", code: "UK", label: "UK Academic" },
  { id: "au", code: "AU", label: "AU English" },
];

export default function LanguageSelector({ className = "" }) {
  const [accentIdx, setAccentIdx] = useState(0);
  const current = ACCENT_MODES[accentIdx];

  return (
    <button
      type="button"
      onClick={() => setAccentIdx((prev) => (prev + 1) % ACCENT_MODES.length)}
      aria-label={`Target English accent: ${current.label}. Click to cycle accent.`}
      title="Click to switch target English accent"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F8FE] border border-[#B7D5F3]/70 text-xs text-[#173B67] font-medium hover:bg-[#EAF2FC] transition-colors cursor-pointer focus-accessible ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[#4A75C5] shrink-0" aria-hidden="true" />
      <span className="font-semibold tracking-wide">{current.code}</span>
      <ChevronDown className="w-3 h-3 text-[#4F6482]" aria-hidden="true" />
    </button>
  );
}
