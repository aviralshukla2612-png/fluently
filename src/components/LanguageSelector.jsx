import { Globe } from "lucide-react";

export default function LanguageSelector({ className = "" }) {
  return (
    <div
      role="region"
      aria-label="Active language: English"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4F8FE] border border-[#B7D5F3]/70 text-xs text-[#173B67] font-medium select-none ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[#4A75C5] shrink-0" aria-hidden="true" />
      <span className="font-semibold tracking-wide">English</span>
    </div>
  );
}
