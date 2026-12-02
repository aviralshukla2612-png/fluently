import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password.js";
import { createSessionToken, buildSessionCookie } from "@/lib/auth/session.js";
import { userRepository } from "@/lib/db/userRepository.js";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  getGoogleOAuthConfig,
  getPublicOrigin,
  verifyOAuthStateCookie,
  buildClearOAuthStateCookieHeader,
  exchangeGoogleCode,
} from "@/lib/auth/googleOAuth.js";

function parseCookieValue(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return "";
}

function redirectWithClearedState(targetUrl) {
  const response = NextResponse.redirect(targetUrl);
  response.headers.append("Set-Cookie", buildClearOAuthStateCookieHeader());
  return response;
}

export async function GET(request) {
  const origin = getPublicOrigin(request);
  const url = new URL(request.url);
  const oauthError = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (oauthError) {
    return redirectWithClearedState(`${origin}/login?error=google_cancelled`);
  }

  const config = getGoogleOAuthConfig();
  if (!config.configured) {
    return redirectWithClearedState(`${origin}/login?error=google_not_configured`);
  }

  const stateCookie = parseCookieValue(request, GOOGLE_OAUTH_STATE_COOKIE);
  const stateCheck = verifyOAuthStateCookie(stateCookie, state);
  if (!stateCheck.valid || !code) {
    return redirectWithClearedState(`${origin}/login?error=google_state_invalid`);
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;
    const profile = await exchangeGoogleCode({
      code,
      clientId: config.clientId,
      clientSecret: config.clientSecret,
      redirectUri,
    });

    let user = await userRepository.findUserByEmail(profile.email);
    if (!user) {
      // Unusable strong bcrypt hash keeps PostgreSQL schema constraints satisfied cleanly
      const placeholderHash = await hashPassword(crypto.randomBytes(32).toString("hex"));
      user = await userRepository.createUser({
        email: profile.email,
        displayName: profile.displayName,
        passwordHash: placeholderHash,
      });
    }

    const sessionToken = createSessionToken({
      userId: user.id,
      email: user.email,
      displayName: user.displayName,
    });

    const response = NextResponse.redirect(`${origin}${stateCheck.redirectTo}`);
    response.headers.append("Set-Cookie", buildClearOAuthStateCookieHeader());
    response.headers.append("Set-Cookie", buildSessionCookie(sessionToken));
    return response;
  } catch (err) {
    console.error("[api/auth/google/callback] OAuth exchange error:", err);
    return redirectWithClearedState(`${origin}/login?error=google_auth_failed`);
  }
}
