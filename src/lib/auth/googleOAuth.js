import crypto from "node:crypto";

export const GOOGLE_OAUTH_STATE_COOKIE = "fluently_google_oauth_state";
const STATE_EXPIRY_SECONDS = 10 * 60;

function getStateSecret() {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.trim().length >= 32) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "AUTH_SECRET environment variable must be set with at least 32 characters in production."
    );
  }
  return "shadowly-default-dev-auth-secret-minimum-32-chars-key";
}

function isPlaceholder(val) {
  if (!val || typeof val !== "string") return true;
  const trimmed = val.trim();
  if (!trimmed) return true;
  return (
    trimmed.startsWith("your_") ||
    trimmed.startsWith("replace_with_") ||
    trimmed === "undefined"
  );
}

export function getGoogleOAuthConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  const configured = !isPlaceholder(clientId) && !isPlaceholder(clientSecret);

  return {
    configured,
    clientId: configured ? clientId : "",
    clientSecret: configured ? clientSecret : "",
  };
}

export function sanitizeRedirectPath(rawPath, fallback = "/progress") {
  if (!rawPath || typeof rawPath !== "string") return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}

export function getPublicOrigin(request) {
  const explicit =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.APP_URL?.trim();
  if (explicit && /^https?:\/\//i.test(explicit)) {
    return explicit.replace(/\/+$/, "");
  }

  const forwardedHost = request?.headers?.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request?.headers?.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedHost) {
    const proto = forwardedProto || (forwardedHost.startsWith("localhost") ? "http" : "https");
    return `${proto}://${forwardedHost}`;
  }

  const host = request?.headers?.get("host")?.trim();
  if (host) {
    const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
    return `${isLocal ? "http" : "https"}://${host}`;
  }

  try {
    return new URL(request.url).origin;
  } catch {
    return "http://localhost:3000";
  }
}

function signState(encodedPayload) {
  return crypto
    .createHmac("sha256", getStateSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createOAuthStateToken({ redirectTo = "/progress" } = {}) {
  const nonce = crypto.randomBytes(24).toString("hex");
  const safeRedirect = sanitizeRedirectPath(redirectTo, "/progress");
  const exp = Math.floor(Date.now() / 1000) + STATE_EXPIRY_SECONDS;
  const encodedPayload = Buffer.from(
    JSON.stringify({ nonce, redirectTo: safeRedirect, exp }),
    "utf-8"
  ).toString("base64url");
  const sig = signState(encodedPayload);
  return {
    state: nonce,
    cookieValue: `${encodedPayload}.${sig}`,
    redirectTo: safeRedirect,
  };
}

export function verifyOAuthStateCookie(cookieValue, queryState) {
  if (
    typeof cookieValue !== "string" ||
    !cookieValue.includes(".") ||
    typeof queryState !== "string" ||
    !queryState
  ) {
    return { valid: false, redirectTo: "/progress" };
  }

  const parts = cookieValue.split(".");
  if (parts.length !== 2) {
    return { valid: false, redirectTo: "/progress" };
  }

  const [encodedPayload, sig] = parts;
  const expectedSig = signState(encodedPayload);

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return { valid: false, redirectTo: "/progress" };
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf-8")
    );
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== "number" || payload.exp < now) {
      return { valid: false, redirectTo: "/progress" };
    }

    const nonceBuf = Buffer.from(String(payload.nonce || ""));
    const queryBuf = Buffer.from(queryState);
    if (
      nonceBuf.length === 0 ||
      nonceBuf.length !== queryBuf.length ||
      !crypto.timingSafeEqual(nonceBuf, queryBuf)
    ) {
      return { valid: false, redirectTo: "/progress" };
    }

    return {
      valid: true,
      redirectTo: sanitizeRedirectPath(payload.redirectTo, "/progress"),
    };
  } catch {
    return { valid: false, redirectTo: "/progress" };
  }
}

export function buildOAuthStateCookieHeader(value) {
  const isProd = process.env.NODE_ENV === "production";
  return `${GOOGLE_OAUTH_STATE_COOKIE}=${encodeURIComponent(value)}; Path=/api/auth/google; Max-Age=${STATE_EXPIRY_SECONDS}; HttpOnly; SameSite=Lax${
    isProd ? "; Secure" : ""
  }`;
}

export function buildClearOAuthStateCookieHeader() {
  const isProd = process.env.NODE_ENV === "production";
  return `${GOOGLE_OAUTH_STATE_COOKIE}=; Path=/api/auth/google; Max-Age=0; HttpOnly; SameSite=Lax${
    isProd ? "; Secure" : ""
  }`;
}

export function buildGoogleAuthorizationUrl({ clientId, redirectUri, state }) {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode({
  code,
  clientId,
  clientSecret,
  redirectUri,
}) {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }).toString(),
  });

  const tokenData = await tokenRes.json().catch(() => ({}));
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description || tokenData.error || "Failed to exchange Google OAuth code."
    );
  }

  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  const profile = await profileRes.json().catch(() => ({}));
  if (!profileRes.ok || !profile.email) {
    throw new Error("Could not retrieve verified email from Google profile.");
  }

  if (profile.email_verified === false) {
    throw new Error("Google account email address is not verified.");
  }

  return {
    email: String(profile.email).trim().toLowerCase(),
    displayName: String(profile.name || profile.given_name || profile.email.split("@")[0]).trim(),
  };
}
