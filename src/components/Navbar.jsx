"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import ProgressLink from "@/components/auth/ProgressLink";

const PRIMARY_NAV = [
  { label: "Overview", href: "/" },
  { label: "Practice", href: "/say-it", matchPrefixes: ["/say-it", "/dictation", "/grammar", "/vocabulary", "/practice"] },
  { label: "AI Tutor", href: "/conversation", matchPrefixes: ["/conversation", "/coach"] },
  { label: "IELTS", href: "/mock-tests", badge: "Soon" },
  { label: "Analytics", href: "/progress", matchPrefixes: ["/progress", "/goals", "/achievements", "/weekly-review"] },
];

const MORE_TOOLS = [
  { label: "Say It Shadowing", href: "/say-it", desc: "Pronunciation & cadence" },
  { label: "Active Dictation", href: "/dictation", desc: "Listening transcription" },
  { label: "Grammar Studio", href: "/grammar", desc: "Syntax rules & quizzes" },
  { label: "Vocabulary SRS", href: "/vocabulary", desc: "Spaced repetition deck" },
  { label: "Smart Practice", href: "/practice", desc: "Adaptive micro-drills" },
  { label: "AI Learning Coach", href: "/coach", desc: "Deep mistake analysis" },
  { label: "Goals & Milestones", href: "/goals", desc: "Daily targets" },
  { label: "Weekly Review", href: "/weekly-review", desc: "7-day synthesis" },
  { label: "Achievements", href: "/achievements", desc: "Earned badges" },
];

export default function Navbar({ className = "" }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const isItemActive = (item) => {
    if (item.href === "/") return pathname === "/";
    if (item.matchPrefixes) {
      return item.matchPrefixes.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
      );
    }
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  return (
    <nav
      aria-label="Main Navigation"
      className={`flex items-center justify-center gap-7 ${className}`}
    >
      <ul className="flex items-center gap-7">
        {PRIMARY_NAV.map((item) => {
          const active = isItemActive(item);
          const NavComponent = item.href === "/progress" ? ProgressLink : Link;
          return (
            <li key={item.href}>
              <NavComponent
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 py-1.5 text-sm transition-colors whitespace-nowrap focus-accessible border-b-2 ${active
                    ? "text-[#173B67] font-semibold border-[#4A75C5]"
                    : "text-[#4F6482] font-medium border-transparent hover:text-[#173B67]"
                  }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[#F4F8FE] text-[#4A75C5] border border-[#B7D5F3]/70 leading-none">
                    {item.badge}
                  </span>
                )}
              </NavComponent>
            </li>
          );
        })}
      </ul>

      {/* Clean unboxed Modules dropdown so all sub-tools remain 1 click away */}
      <div className="relative" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          className="inline-flex items-center gap-1 py-1.5 text-sm font-medium text-[#4F6482] hover:text-[#173B67] transition-colors focus-accessible cursor-pointer"
        >
          <span>Modules</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""
              }`}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-3 w-72 bg-white border border-[#173B67]/12 rounded-2xl shadow-[0_24px_48px_-16px_rgba(23,59,103,0.18)] p-2 z-50">
            <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#4A75C5]">
              All Practice Studios
            </div>
            <div className="divide-y divide-[#173B67]/8">
              {MORE_TOOLS.map((tool) => {
                const active = pathname === tool.href;
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    onClick={() => setMenuOpen(false)}
                    className={`flex items-center justify-between px-3 py-2 text-xs transition-colors rounded-lg ${active
                        ? "bg-[#F4F8FE] text-[#173B67] font-semibold"
                        : "text-[#173B67] hover:bg-[#F4F8FE]/70"
                      }`}
                  >
                    <span className="font-medium">{tool.label}</span>
                    <span className="text-[11px] text-[#7B8EA8]">{tool.desc}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
