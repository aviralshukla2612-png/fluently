"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X, ChartNoAxesColumnIncreasing, ArrowRight, AlertCircle } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { useAuth } from "@/lib/auth/useAuth";

export default function ProgressAuthModal() {
  const { progressModalOpen, closeProgressModal, loginWithGoogle } = useAuth();
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!progressModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setError("");
        closeProgressModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [progressModalOpen, closeProgressModal]);

  const handleClose = () => {
    setError("");
    closeProgressModal();
  };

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

  if (!progressModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0E2644]/45 backdrop-blur-sm animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="progress-auth-modal-title"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl p-7 sm:p-9 shadow-[0_32px_64px_-20px_rgba(14,38,68,0.38)] border border-[#173B67]/10 text-center flex flex-col items-center gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-[#7B8EA8] hover:text-[#173B67] hover:bg-[#F4F8FE] transition-colors focus-accessible cursor-pointer"
          aria-label="Close sign in popup"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        <BrandMark size={48} />

        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4A75C5]">
            <ChartNoAxesColumnIncreasing className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Personal Analytics</span>
          </p>
          <h2
            id="progress-auth-modal-title"
            className="font-heading font-bold text-2xl sm:text-3xl text-[#173B67] tracking-tight leading-[1.12]"
          >
            Sign in to see{" "}
            <span className="font-serif-editorial italic font-normal text-[#4A75C5]">
              your progress
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-[#4F6482] leading-relaxed max-w-sm mx-auto">
            Sign in or create a free account to unlock your speaking analytics, daily streak history, and personalized AI study insights.
          </p>
        </div>

        {error && (
          <div className="w-full p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="w-full flex flex-col gap-2.5 pt-1">
          <GoogleSignInButton
            onClick={handleGoogleSignIn}
            isLoading={isGoogleLoading}
          />

          <div className="relative my-1 flex items-center justify-center">
            <div className="border-t border-[#173B67]/10 w-full" />
            <span className="bg-white px-3 text-[11px] uppercase font-semibold text-[#7B8EA8] tracking-wider shrink-0">
              or
            </span>
          </div>

          <Link
            href="/login?redirect=/progress"
            onClick={handleClose}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#4A75C5] hover:bg-[#3D65B3] text-white text-sm font-semibold shadow-[0_10px_24px_-8px_rgba(74,117,197,0.55)] transition-colors focus-accessible"
          >
            <span>Sign in with email</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            href="/register?redirect=/progress"
            onClick={handleClose}
            className="w-full inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#F4F8FE] hover:bg-[#EAF2FC] text-[#173B67] text-sm font-semibold transition-colors focus-accessible"
          >
            Create free account
          </Link>
        </div>

        <button
          type="button"
          onClick={handleClose}
          className="text-xs font-medium text-[#7B8EA8] hover:text-[#173B67] transition-colors cursor-pointer focus-accessible"
        >
          Maybe later
        </button>
      </div>
    </div>
  );
}
