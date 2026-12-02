export default function SkillIcon({ module = "speaking", completed = false }) {
  const containerClass = completed
    ? "bg-[#ECFDF5] border-[#A7F3D0]"
    : "bg-[#F4F8FE] border-[#B7D5F3]/70 group-hover:bg-[#EAF2FC] group-hover:border-[#4A75C5]/35";

  const strokePrimary = completed ? "#15803D" : "#173B67";
  const strokeAccent = completed ? "#10B981" : "#4A75C5";
  const fillSoft = completed ? "#D1FAE5" : "#B7D5F3";

  return (
    <div
      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-all duration-200 group-hover:scale-105 ${containerClass}`}
      aria-hidden="true"
    >
      {module === "speaking" && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="9" y="3" width="6" height="11" rx="3" fill={fillSoft} stroke={strokePrimary} strokeWidth="1.75" />
          <path d="M5.5 11a6.5 6.5 0 0 0 13 0" stroke={strokePrimary} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M12 17.5V21" stroke={strokePrimary} strokeWidth="1.75" strokeLinecap="round" />
          <path d="M3 8.5v2M21 8.5v2" stroke={strokeAccent} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      )}

      {module === "dictation" && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path d="M4 13a8 8 0 0 1 16 0" stroke={strokePrimary} strokeWidth="1.75" strokeLinecap="round" />
          <rect x="3" y="12.5" width="3.5" height="6.5" rx="1.75" fill={fillSoft} stroke={strokePrimary} strokeWidth="1.6" />
          <rect x="17.5" y="12.5" width="3.5" height="6.5" rx="1.75" fill={fillSoft} stroke={strokePrimary} strokeWidth="1.6" />
          <path d="M9.5 15.5v2M12 13.5v4M14.5 15.5v2" stroke={strokeAccent} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      )}

      {module === "grammar" && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="16" height="16" rx="4" fill={fillSoft} fillOpacity="0.55" stroke={strokePrimary} strokeWidth="1.75" />
          <path d="M8 9.5h8M8 13.5h5" stroke={strokePrimary} strokeWidth="1.75" strokeLinecap="round" />
          <path d="m14.5 15.5 1.5 1.5 3-3" stroke={strokeAccent} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}

      {module === "vocabulary" && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <rect x="6" y="4" width="13" height="14" rx="3" fill={fillSoft} fillOpacity="0.65" stroke={strokeAccent} strokeWidth="1.5" />
          <rect x="4" y="7" width="13" height="13" rx="3" fill="#FFFFFF" stroke={strokePrimary} strokeWidth="1.75" />
          <path d="M7.5 11.5h6M7.5 15h4" stroke={strokePrimary} strokeWidth="1.65" strokeLinecap="round" />
        </svg>
      )}

      {module === "conversation" && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 7.5A3.5 3.5 0 0 1 7.5 4h9A3.5 3.5 0 0 1 20 7.5v5.5a3.5 3.5 0 0 1-3.5 3.5H10l-4.5 3v-3.2A3.5 3.5 0 0 1 4 13V7.5Z"
            fill={fillSoft}
            fillOpacity="0.6"
            stroke={strokePrimary}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M9 10v1.5M12 8.5v4.5M15 10v1.5" stroke={strokeAccent} strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      )}

      {!["speaking", "dictation", "grammar", "vocabulary", "conversation"].includes(module) && (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
          <path
            d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z"
            fill={fillSoft}
            stroke={strokePrimary}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
