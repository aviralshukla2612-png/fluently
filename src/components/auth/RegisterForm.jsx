"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/useAuth.js";
import BrandMark from "@/components/BrandMark";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { UserPlus, Eye, EyeOff, AlertCircle, ArrowRight, CloudUpload } from "lucide-react";

export default function RegisterForm() {
  const router = useRouter();
  const { register, loginWithGoogle, syncLocalData, hasUnsyncedLocalData } = useAuth();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [autoSyncLocal, setAutoSyncLocal] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  const getRedirectUrl = () => {
    const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
    return params?.get("redirect") || "/progress";
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setIsGoogleLoading(true);
    try {
      await loginWithGoogle(getRedirectUrl());
    } catch (err) {
      setError(err.message || "Failed to continue with Google.");
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please provide an email and password.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      await register({ email, password, displayName });

      if (autoSyncLocal && hasUnsyncedLocalData) {
        await syncLocalData().catch(() => {});
      }

      router.push(getRedirectUrl());
    } catch (err) {
      setError(err.message || "Failed to create account.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 sm:p-8 bg-[#F4F8FE]/70 rounded-3xl ">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center mb-4">
          <BrandMark size={44} />
        </div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#173B67] tracking-tight">
          Create an Account
        </h1>
        <p className="text-sm text-[#4F6482] mt-1.5">
          Save your mock test scores, vocabulary, and AI conversation history forever.
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs sm:text-sm text-rose-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
          <p className="leading-snug">{error}</p>
        </div>
      )}

      {/* Google Sign-In Action */}
      <GoogleSignInButton
        onClick={handleGoogleSignIn}
        isLoading={isGoogleLoading}
        disabled={isLoading}
        className="mb-5"
      />

      {/* Divider */}
      <div className="relative mb-5 flex items-center justify-center">
        <div className="border-t border-[#DCE7F5] w-full" />
        <span className="bg-white px-3 text-[11px] uppercase font-semibold text-[#7B8EA8] tracking-wider shrink-0">
          Or register with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-[#4F6482] mb-1.5">
            Your Name / Nickname
          </label>
          <input
            id="reg-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. Alex"
            className="w-full px-4 py-3 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl text-sm text-[#173B67] placeholder:text-[#7B8EA8] focus:outline-none focus:border-[#173B67] focus:bg-white transition-all"
          />
        </div>

        <div>
          <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4F6482] mb-1.5">
            Email address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-4 py-3 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl text-sm text-[#173B67] placeholder:text-[#7B8EA8] focus:outline-none focus:border-[#173B67] focus:bg-white transition-all"
          />
        </div>

        <div>
          <label htmlFor="reg-password" className="block text-xs font-semibold uppercase tracking-wider text-[#4F6482] mb-1.5">
            Password (min 8 characters)
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 pr-11 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl text-sm text-[#173B67] placeholder:text-[#7B8EA8] focus:outline-none focus:border-[#173B67] focus:bg-white transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#4F6482] hover:text-[#173B67] transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {hasUnsyncedLocalData && (
          <div className="p-3.5 bg-[#F4F8FE] border border-[#B7D5F3] rounded-xl flex items-start gap-3">
            <input
              id="reg-autosync"
              type="checkbox"
              checked={autoSyncLocal}
              onChange={(e) => setAutoSyncLocal(e.target.checked)}
              className="mt-0.5 rounded text-[#173B67] focus:ring-[#173B67]"
            />
            <label htmlFor="reg-autosync" className="text-xs text-[#173B67] cursor-pointer">
              <span className="font-semibold block flex items-center gap-1.5">
                <CloudUpload className="w-3.5 h-3.5 text-[#173B67]" />
                Import existing progress on this device
              </span>
              <span className="text-[#4F6482] text-[11px] block mt-0.5">
                Sync existing drills, saved words, and streak history into your new account.
              </span>
            </label>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full py-3.5 px-6 rounded-full bg-[#173B67] hover:bg-[#102B4D] text-white font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <span>Creating account...</span>
          ) : (
            <>
              <span>Create account</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-[#DCE7F5] text-center text-xs text-[#4F6482]">
        <span>Already have an account? </span>
        <Link href="/login" className="font-semibold text-[#173B67] hover:underline">
          Sign in
        </Link>
      </div>
    </div>
  );
}
