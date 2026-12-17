// Non-secret identity verified in the Neon Console. See prisma/DEVELOPMENT-MIGRATION.md.
export const projectImportTarget = {
  projectId: "sweet-resonance-41786359",
  branchId: "br-fragrant-butterfly-bidggar7",
  endpointId: "ep-aged-butterfly-bicy9dup",
  host: "ep-aged-butterfly-bicy9dup.c-5.ap-southeast-1.aws.neon.tech",
  database: "neondb",
  label: "aldenderf-portfolio/development/neondb",
} as const;

export interface ProjectImportConfig {
  directUrl: string | undefined;
  apiKey: string | undefined;
}

export class ProjectImportTargetError extends Error {}

function record(value: unknown): Record<string, unknown> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function parseDirectUrl(value: string | undefined): URL {
  if (!value) throw new ProjectImportTargetError("Set DIRECT_URL for the verified Neon development compute.");
  let url: URL;
  try {
    url = new URL(value);
    decodeURIComponent(url.username);
    decodeURIComponent(url.password);
  } catch {
    throw new ProjectImportTargetError("DIRECT_URL is malformed.");
  }
  if (
    (url.protocol !== "postgresql:" && url.protocol !== "postgres:") ||
    url.hostname !== projectImportTarget.host ||
    (url.port !== "" && url.port !== "5432") ||
    url.pathname !== `/${projectImportTarget.database}` ||
    !url.username || !url.password || url.hash
  ) {
    throw new ProjectImportTargetError("DIRECT_URL does not match the authorized Neon development host and database.");
  }
  // Only the standard TLS options are accepted. Routing or schema overrides
  // must not change where the driver connects after verification.
  const sslModes = url.searchParams.getAll("sslmode");
  const channelBindings = url.searchParams.getAll("channel_binding");
  const hasUnexpectedOption = Array.from(url.searchParams.keys()).some(
    key => key !== "sslmode" && key !== "channel_binding",
  );
  if (
    hasUnexpectedOption || sslModes.length !== 1 ||
    !["require", "verify-full"].includes(sslModes[0]) ||
    channelBindings.length > 1 ||
    (channelBindings.length === 1 && channelBindings[0] !== "require")
  ) {
    throw new ProjectImportTargetError("DIRECT_URL must use one SSL mode and contain no routing or unsupported options.");
  }
  return url;
}

async function readNeon(
  path: string,
  property: string,
  apiKey: string,
  request: typeof fetch,
): Promise<Record<string, unknown> | undefined> {
  let response: Response;
  try {
    response = await request(`https://console.neon.tech/api/v2${path}`, {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new ProjectImportTargetError("Neon management API could not be reached for target verification.");
  }
  if (!response.ok) {
    throw new ProjectImportTargetError(`Neon management API could not verify the target (HTTP ${response.status}).`);
  }
  try {
    return record(record(await response.json())?.[property]);
  } catch {
    throw new ProjectImportTargetError("Neon management API returned invalid target metadata.");
  }
}

export async function verifyProjectImportTarget(
  config: ProjectImportConfig,
  request: typeof fetch,
): Promise<string> {
  const url = parseDirectUrl(config.directUrl);
  const apiKey = config.apiKey?.trim();
  if (!apiKey) throw new ProjectImportTargetError("Set NEON_API_KEY for independent development target verification.");

  const target = projectImportTarget;
  const projectPath = `/projects/${target.projectId}`;
  const branchPath = `${projectPath}/branches/${target.branchId}`;
  const [branch, endpoint, database] = await Promise.all([
    readNeon(branchPath, "branch", apiKey, request),
    readNeon(`${projectPath}/endpoints/${target.endpointId}`, "endpoint", apiKey, request),
    readNeon(`${branchPath}/databases/${target.database}`, "database", apiKey, request),
  ]);
  if (
    branch?.id !== target.branchId || branch.project_id !== target.projectId ||
    branch.name !== "development" || branch.default !== false || branch.primary === true ||
    endpoint?.id !== target.endpointId || endpoint.project_id !== target.projectId ||
    endpoint.branch_id !== target.branchId || endpoint.host !== url.hostname ||
    endpoint.type !== "read_write" || endpoint.disabled !== false ||
    database?.branch_id !== target.branchId || database.name !== target.database
  ) {
    throw new ProjectImportTargetError("Neon metadata does not confirm the authorized development branch, compute and database.");
  }
  return url.toString();
}
