import type { PortfolioData } from "@/data/portfolio";
import type { AdminAuthorizationResult } from "@/lib/admin-auth-policy";
import { validatePortfolioPayload } from "@/lib/portfolio-validation";

export interface PortfolioPostDependencies {
  requireOwner: () => Promise<AdminAuthorizationResult>;
  saveData: (data: PortfolioData) => boolean;
  getData: () => PortfolioData;
}

export interface PortfolioPostResult {
  status: number;
  body: Record<string, unknown>;
}

export async function handlePortfolioPost(
  request: Request,
  deps: PortfolioPostDependencies
): Promise<PortfolioPostResult> {
  const authResult = await deps.requireOwner();
  if (!authResult.ok) {
    return {
      status: authResult.status,
      body: { error: authResult.error, code: authResult.code },
    };
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return {
      status: 400,
      body: { error: "Invalid JSON payload." },
    };
  }

  const validation = validatePortfolioPayload(rawBody);
  if (!validation.ok) {
    return {
      status: 400,
      body: { error: validation.error, details: validation.details },
    };
  }

  const saved = deps.saveData(validation.data);
  if (!saved) {
    return {
      status: 500,
      body: { error: "Failed to save portfolio data." },
    };
  }

  return {
    status: 200,
    body: { success: true, data: deps.getData() },
  };
}
