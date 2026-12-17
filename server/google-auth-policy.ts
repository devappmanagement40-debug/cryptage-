export type GoogleOAuthConfig = {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
};

export type VerifiedGoogleIdentity = {
  providerUserId: string;
  email: string;
  fullName: string;
};

export function getGoogleOAuthConfig(
  env: NodeJS.ProcessEnv = process.env,
): GoogleOAuthConfig | undefined {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri = env.GOOGLE_REDIRECT_URI?.trim();
  if (!clientId || !clientSecret || !redirectUri) return undefined;

  try {
    const parsed = new URL(redirectUri);
    const isLocalDevelopment =
      env.NODE_ENV !== "production" &&
      parsed.protocol === "http:" &&
      ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname);
    if (parsed.protocol !== "https:" && !isLocalDevelopment) return undefined;
    if (parsed.username || parsed.password || parsed.hash) return undefined;
    return { clientId, clientSecret, redirectUri: parsed.toString() };
  } catch {
    return undefined;
  }
}

export function getVerifiedGoogleIdentity(
  payload: Record<string, unknown> | null | undefined,
): VerifiedGoogleIdentity | undefined {
  if (!payload || payload.email_verified !== true) return undefined;

  const providerUserId = typeof payload.sub === "string" ? payload.sub.trim() : "";
  const email = typeof payload.email === "string"
    ? payload.email.trim().toLowerCase()
    : "";
  const fullName = typeof payload.name === "string" ? payload.name.trim() : "";

  if (!providerUserId || providerUserId.length > 255) return undefined;
  if (email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return undefined;

  return {
    providerUserId,
    email,
    fullName: fullName.slice(0, 200),
  };
}
