import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/auth/rateLimiter.js";
import {
  getGoogleOAuthConfig,
  getPublicOrigin,
  sanitizeRedirectPath,
  createOAuthStateToken,
  buildOAuthStateCookieHeader,
  buildGoogleAuthorizationUrl,
} from "@/lib/auth/googleOAuth.js";

/**
 * Initiates real Google OAuth 2.0 Authorization Code flow.
 * Supports both direct browser 302 redirect (`GET /api/auth/google`)
 * and JSON URL lookup (`GET /api/auth/google?format=json`) with signed CSRF cookie.
 */
export async function GET(request) {
  const origin = getPublicOrigin(request);
  const url = new URL(request.url);
  const wantsJson = url.searchParams.get("format") === "json";
  const redirectTo = sanitizeRedirectPath(url.searchParams.get("redirect"), "/progress");

  const ip = getClientIp(request);
  const rateCheck = checkRateLimit(`google_oauth_init:${ip}`, 20, 60 * 1000);
  if (!rateCheck.allowed) {
    if (wantsJson) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "RATE_LIMITED",
            message: `Too many sign-in attempts. Please wait ${rateCheck.retryAfterSeconds} seconds.`,
          },
        },
        { status: 429 }
      );
    }
    return NextResponse.redirect(`${origin}/login?error=rate_limited`);
  }

  const config = getGoogleOAuthConfig();
  if (!config.configured) {
    if (wantsJson) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "GOOGLE_NOT_CONFIGURED",
            message:
              "Google Sign-In is not configured on this server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment file.",
          },
        },
        { status: 503 }
      );
    }
    return NextResponse.redirect(`${origin}/login?error=google_not_configured`);
  }

  const { state, cookieValue } = createOAuthStateToken({ redirectTo });
  const redirectUri = `${origin}/api/auth/google/callback`;
  const authUrl = buildGoogleAuthorizationUrl({
    clientId: config.clientId,
    redirectUri,
    state,
  });

  if (wantsJson) {
    const response = NextResponse.json({
      success: true,
      authUrl,
    });
    response.headers.append("Set-Cookie", buildOAuthStateCookieHeader(cookieValue));
    return response;
  }

  const response = NextResponse.redirect(authUrl);
  response.headers.append("Set-Cookie", buildOAuthStateCookieHeader(cookieValue));
  return response;
}

/**
 * Rejects unverified client-supplied POST profiles—always require real Google OAuth code exchange.
 */
export async function POST() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "USE_GOOGLE_OAUTH_REDIRECT",
        message: "Continue with Google requires real Google OAuth authentication via GET /api/auth/google.",
      },
    },
    { status: 405 }
  );
}
