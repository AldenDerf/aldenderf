import crypto from "crypto";

export interface AdminSessionUser {
  googleSub?: unknown;
  email?: string | null;
  name?: string | null;
}

export interface AdminSessionLike {
  user?: AdminSessionUser | null;
}

export type SignInDenialReason =
  | "missing_owner_config"
  | "invalid_provider"
  | "unverified_email"
  | "non_owner";

export interface GoogleSignInDecision {
  allowed: boolean;
  reason?: SignInDenialReason;
}

export type AdminAuthorizationResult =
  | {
      ok: true;
      ownerSub: string;
      user: {
        googleSub: string;
        email?: string | null;
        name?: string | null;
      };
    }
  | {
      ok: false;
      status: 401 | 403;
      code: "missing_owner_config" | "unauthenticated" | "forbidden";
      error: string;
    };

export type AuthEnv = Record<string, string | undefined>;

export function getConfiguredOwnerSub(
  env: AuthEnv = process.env
): string | null {
  const raw = env.ADMIN_GOOGLE_SUB;
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function isOwnerGoogleSub(
  candidateSub: unknown,
  configuredOwnerSub: string | null
): boolean {
  if (!configuredOwnerSub || typeof candidateSub !== "string") {
    return false;
  }

  const normalizedCandidate = candidateSub.trim();
  if (!normalizedCandidate) {
    return false;
  }

  const expectedBuf = Buffer.from(configuredOwnerSub, "utf8");
  const candidateBuf = Buffer.from(normalizedCandidate, "utf8");
  if (expectedBuf.length !== candidateBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, candidateBuf);
}

export function evaluateGoogleSignIn(
  params: {
    provider?: string | null;
    emailVerified?: unknown;
    sub?: unknown;
  },
  env: AuthEnv = process.env
): GoogleSignInDecision {
  const configuredOwnerSub = getConfiguredOwnerSub(env);
  if (!configuredOwnerSub) {
    return { allowed: false, reason: "missing_owner_config" };
  }

  if (params.provider !== "google") {
    return { allowed: false, reason: "invalid_provider" };
  }

  if (params.emailVerified !== true) {
    return { allowed: false, reason: "unverified_email" };
  }

  if (!isOwnerGoogleSub(params.sub, configuredOwnerSub)) {
    return { allowed: false, reason: "non_owner" };
  }

  return { allowed: true };
}

export function authorizeAdminSession(
  session: AdminSessionLike | null | undefined,
  env: AuthEnv = process.env
): AdminAuthorizationResult {
  const configuredOwnerSub = getConfiguredOwnerSub(env);
  if (!configuredOwnerSub) {
    return {
      ok: false,
      status: 403,
      code: "missing_owner_config",
      error:
        "Admin access is disabled until ADMIN_GOOGLE_SUB is configured on the server.",
    };
  }

  if (!session || !session.user) {
    return {
      ok: false,
      status: 401,
      code: "unauthenticated",
      error: "Authentication required. Sign in with the owner Google account.",
    };
  }

  if (!isOwnerGoogleSub(session.user.googleSub, configuredOwnerSub)) {
    return {
      ok: false,
      status: 403,
      code: "forbidden",
      error: "Forbidden. Only the designated portfolio owner can access Admin Studio.",
    };
  }

  return {
    ok: true,
    ownerSub: configuredOwnerSub,
    user: {
      googleSub: configuredOwnerSub,
      email: session.user.email ?? null,
      name: session.user.name ?? null,
    },
  };
}
