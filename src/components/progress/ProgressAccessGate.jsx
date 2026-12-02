"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ChartNoAxesColumnIncreasing, AlertCircle } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import ModulePage from "@/components/ModulePage";
import ProgressDashboard from "@/components/progress/ProgressDashboard";
import { useAuth } from "@/lib/auth/useAuth";

export default function ProgressAccessGate() {
  const { isAuthenticated, isLoading, loginWithGoogle } = useAuth();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGoogleSignIn = async () => {
    setError("");
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle("/progress");
    } catch (err) {
      setError(err.message || "Failed to continue with Google.");
      setIsGoogleLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center text-sm text-[#4F6482]">
        Checking your account session…
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="py-12 sm:py-20 max-w-lg mx-auto text-center flex flex-col items-center gap-6">
        <BrandMark size={52} />

        <div className="space-y-2.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
            <ChartNoAxesColumnIncreasing className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personal Analytics</span>
          </p>
          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#173B67] tracking-tight leading-[1.1]">
            Sign in to see{" "}
            <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
              your progress
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#4F6482] leading-relaxed max-w-md mx-auto">
            Sign in or create a free account to view your spoken English scores, streak timeline, and personalized learning analytics.
          </p>
        </div>

        {error && (
          <div className="w-full max-w-xs p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="w-full max-w-xs flex flex-col gap-3 pt-1">
          <GoogleSignInButton
            onClick={handleGoogleSignIn}
            isLoading={isGoogleLoading}
          />

          <div className="relative my-0.5 flex items-center justify-center">
            <div className="border-t border-[#173B67]/10 w-full" />
            <span className="bg-white px-3 text-[11px] uppercase font-semibold text-[#7B8EA8] tracking-wider shrink-0">
              or
            </span>
          </div>

          <Link
            href="/login?redirect=/progress"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(74,117,197,0.55)] transition-colors focus-accessible"
          >
            <span>Sign in with email</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            href="/register?redirect=/progress"
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F4F8FE] hover:bg-[#EAF2FC] text-[#173B67] text-sm font-semibold transition-colors focus-accessible"
          >
            Create free account
          </Link>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7B8EA8] hover:text-[#173B67] transition-colors focus-accessible pt-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Overview</span>
        </Link>
      </section>
    );
  }

  return (
    <ModulePage
      eyebrow="Track • Reflect • Improve"
      title="Learning Analytics"
      description="Reflect on your habit consistency, active listening drills, and progressive mastery across all modules over time."
      badge="Analytics Module"
    >
      <ProgressDashboard />
    </ModulePage>
  );
}
