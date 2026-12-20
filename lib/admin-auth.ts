import "server-only";

import { auth } from "@/auth";
import {
  authorizeAdminSession,
  getConfiguredOwnerSub,
  type AdminAuthorizationResult,
} from "@/lib/admin-auth-policy";

export function isAdminOwnerConfigured(): boolean {
  return getConfiguredOwnerSub() !== null;
}

export async function requireAdminOwner(): Promise<AdminAuthorizationResult> {
  if (!isAdminOwnerConfigured()) {
    return authorizeAdminSession(null);
  }

  const session = await auth();
  return authorizeAdminSession(session);
}
