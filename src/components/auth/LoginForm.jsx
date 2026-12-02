"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/useAuth.js";
import BrandMark from "@/components/BrandMark";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";

const OAUTH_ERROR_MESSAGES = {
  google_cancelled: "Google sign-in was cancelled.",
  google_state_invalid: "Google sign-in verification expired. Please try again.",
  google_not_configured:
    "Google Sign-In is not configured on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.",
  google_auth_failed: "Google sign-in could not be completed. Please try again.",
  rate_limited: "Too many sign-in attempts. Please wait a moment and try again.",
};

export default function LoginForm() {
  const router = useRouter();
  const { login, loginWithGoogle } = useAuth();

  const [email, setEmail] = useState("test@fluently.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active || typeof window === "undefined") return;
      const errKey = new URLSearchParams(window.location.search).get("error");
      if (errKey && OAUTH_ERROR_MESSAGES[errKey]) {
        setError(OAUTH_ERROR_MESSAGES[errKey]);
      }
    });
    return () => {
      active = false;
    };
  }, []);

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
      setError("Please fill in both email and password.");
      return;
    }

    setIsLoading(true);
    try {
      await login({ email, password });
      router.push(getRedirectUrl());
    } catch (err) {
      setError(err.message || "Failed to log in.");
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
          Welcome back
        </h1>
        <p className="text-sm text-[#4F6482] mt-1.5">
          Sign in to access your cloud learning progress and mock test history.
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
          Or continue with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-[#4F6482] mb-1.5">
            Email address
          </label>
          <input
            id="login-email"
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
          <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-[#4F6482] mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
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

        <div className="flex items-center justify-between p-3 bg-[#F4F8FE] border border-[#173B67]/12 rounded-xl text-xs text-[#4F6482]">
          <div>
            <span className="font-semibold text-[#173B67] block">Default Testing Account:</span>
            <span>test@fluently.com • password123</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setEmail("test@fluently.com");
              setPassword("password123");
            }}
            className="px-2.5 py-1 rounded-lg bg-[#EAF2FC] text-[#173B67] font-semibold hover:bg-[#d4e4d8] transition text-xs"
          >
            Auto-fill
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 w-full py-3.5 px-6 rounded-full bg-[#173B67] hover:bg-[#102B4D] text-white font-semibold text-sm transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <span>Signing in...</span>
          ) : (
            <>
              <span>Sign in</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-[#DCE7F5] text-center text-xs text-[#4F6482]">
        <span>Don&apos;t have an account yet? </span>
        <Link href="/register" className="font-semibold text-[#173B67] hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}
