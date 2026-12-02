"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  Menu,
  X,
  House,
  GraduationCap,
  Mic,
  AudioLines,
  MessageSquare,
  BookOpen,
  BookMarked,
  ChartNoAxesColumnIncreasing,
  Sparkles,
  Target,
} from "lucide-react";
import BrandMark from "./BrandMark";
import Navbar from "./Navbar";
import MobileBottomNav from "./MobileBottomNav";
import LanguageSelector from "./LanguageSelector";
import { useAuth } from "@/lib/auth/useAuth";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = pathname === "/";
  const isConversation = pathname === "/conversation";
  const isSayIt = pathname === "/say-it";
  const isAuthActive = pathname === "/settings" || pathname === "/login";

  return (
    <div
      className={`bg-white text-[#173B67] flex flex-col font-sans selection:bg-[#B7D5F3]/50 selection:text-[#173B67] ${
        isConversation ? "h-dvh max-h-screen overflow-hidden" : "min-h-screen"
      }`}
    >
      {/* Clean Unboxed Frosted Sticky Header */}
      <header className="sticky top-0 z-40 w-full shrink-0 bg-white/90 backdrop-blur-xl border-b border-[#173B67]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Mark + Wordmark */}
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="group inline-flex items-center gap-2.5 focus-accessible rounded-lg py-1 shrink-0"
            aria-label="Fluently Home"
          >
            <BrandMark size={34} />
            <span className="font-heading font-bold text-[19px] tracking-[-0.03em] text-[#173B67]">
              Fluently
            </span>
          </Link>

          {/* Desktop Unboxed Text Navigation */}
          <div className="hidden lg:flex items-center justify-center flex-1">
            <Navbar />
          </div>

          {/* Right Controls: Language Selector + Sign In + Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelector className="hidden sm:inline-flex" />

            <Link
              href={isAuthenticated ? "/settings" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={isAuthActive ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all focus-accessible ${
                isAuthActive
                  ? "bg-[#173B67] text-white"
                  : "bg-[#4A75C5] hover:bg-[#3D65B3] text-white shadow-[0_4px_14px_rgba(74,117,197,0.3)]"
              }`}
              title={isAuthenticated ? "Account & Settings" : "Sign In to Fluently"}
            >
              <User className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">
                {isAuthenticated ? (user?.displayName || "Account") : "Sign in"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full text-[#173B67] hover:bg-[#F4F8FE] focus-accessible transition-colors"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden w-full bg-white border-t border-[#173B67]/10 px-4 py-4 shadow-lg">
            <div className="max-w-3xl mx-auto divide-y divide-[#173B67]/10">
              {[
                { label: "Overview", href: "/", icon: House, desc: "Daily practice & open overview" },
                { label: "Say It Shadowing", href: "/say-it", icon: Mic, desc: "English cadence & scoring" },
                { label: "AI Conversation", href: "/conversation", icon: MessageSquare, desc: "Interactive English dialogue" },
                { label: "IELTS Mock Tests", href: "/mock-tests", icon: GraduationCap, desc: "Coming Soon" },
                { label: "Active Dictation", href: "/dictation", icon: AudioLines, desc: "Listening transcription" },
                { label: "Grammar Studio", href: "/grammar", icon: BookOpen, desc: "Syntax lessons & quizzes" },
                { label: "Vocabulary SRS", href: "/vocabulary", icon: BookMarked, desc: "Spaced repetition flashcards" },
                { label: "AI Coach & Practice", href: "/coach", icon: Sparkles, desc: "Personalized explanations" },
                { label: "Goals & Milestones", href: "/goals", icon: Target, desc: "Track daily targets" },
                { label: "Analytics & Progress", href: "/progress", icon: ChartNoAxesColumnIncreasing, desc: "Streak & trajectory" },
              ].map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between py-2.5 px-2 transition-colors focus-accessible ${
                      isActive
                        ? "text-[#4A75C5] font-semibold"
                        : "text-[#173B67] hover:text-[#4A75C5]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="text-sm truncate">{item.label}</span>
                    </div>
                    <span className="text-xs text-[#7B8EA8] hidden sm:inline">{item.desc}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Content: Full-bleed edge-to-edge on Home, clean wide container on inner pages */}
      <main
        className={`flex-1 w-full ${
          isHome
            ? "pb-20 md:pb-0"
            : isConversation
            ? "max-w-6xl mx-auto px-3 sm:px-6 md:px-8 flex flex-col min-h-0 overflow-hidden pb-20 md:pb-4 pt-4"
            : isSayIt
            ? "max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 pb-24 md:pb-16"
            : "max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12 pb-24 md:pb-16"
        }`}
      >
        {children}
      </main>

      {/* Minimal Editorial Footer */}
      {!isConversation && (
        <footer className="w-full bg-white border-t border-[#173B67]/10 py-8 pb-28 md:pb-8 text-xs text-[#7B8EA8] shrink-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[#4F6482]">
              <BrandMark size={24} />
              <p>© 2026 Fluently. Your English. Your Confidence.</p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 text-[#7B8EA8]">
              <Link href="/say-it" className="hover:text-[#173B67] transition-colors">Shadowing</Link>
              <span>•</span>
              <Link href="/conversation" className="hover:text-[#173B67] transition-colors">AI Tutor</Link>
              <span>•</span>
              <Link href="/mock-tests" className="hover:text-[#173B67] transition-colors">IELTS (Coming Soon)</Link>
              <span>•</span>
              <Link href="/progress" className="hover:text-[#173B67] transition-colors">Analytics</Link>
            </div>
          </div>
        </footer>
      )}

      {/* Ergonomic 5-Item Mobile Bottom Nav */}
      <MobileBottomNav />
    </div>
  );
}
