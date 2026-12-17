import type { Project } from "@/generated/prisma/client";

export type PlannedProject = Omit<Project, "createdAt" | "updatedAt">;

export interface ImportIssue {
  sourceIndex: number | null;
  field: string;
  code: string;
  message: string;
}

export interface ProjectImportPlan {
  mode: "dry-run";
  databaseAccess: "none";
  databaseCollisions: "not-checked-offline";
  ready: boolean;
  sourceCount: number;
  projects: { sourceIndex: number; data: PlannedProject }[];
  issues: ImportIssue[];
}

const fields = new Set([
  "id", "title", "description", "context", "status", "problem", "solution",
  "techStack", "deployment", "highlights", "liveUrl", "githubUrl", "featured",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPostgresText(value: string): boolean {
  // With /u, valid surrogate pairs are whole code points and do not match.
  // NUL is forbidden in PostgreSQL text; lone surrogates are not valid UTF-8.
  return !/[\u0000\uD800-\uDFFF]/u.test(value);
}

// IDs, rather than editable titles, make slugs stable across content edits.
export function projectSlug(id: string): string {
  return id.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function planProjectImport(input: unknown): ProjectImportPlan {
  const plan: ProjectImportPlan = {
    mode: "dry-run", databaseAccess: "none",
    databaseCollisions: "not-checked-offline", ready: false,
    sourceCount: 0, projects: [], issues: [],
  };
  if (!isRecord(input) || !Array.isArray(input.projects)) {
    plan.issues.push({ sourceIndex: null, field: "projects", code: "invalid-root",
      message: "Expected a portfolio object with a projects array." });
    return plan;
  }

  plan.sourceCount = input.projects.length;
  const ids = new Map<string, number>();
  const slugs = new Map<string, number>();
  input.projects.forEach((value: unknown, sourceIndex: number) => {
    const issue = (field: string, code: string, message: string): void => {
      plan.issues.push({ sourceIndex, field, code, message });
    };
    if (!isRecord(value)) {
      issue("project", "invalid-record", "Expected a project object.");
      return;
    }
    const start = plan.issues.length;
    // Sort keys so diagnostics do not depend on JSON object property order.
    for (const key of Object.keys(value).sort()) {
      if (!fields.has(key)) issue(key, "unknown-field", "Unmapped project field; review before importing.");
    }
    function requiredString(field: string): string {
      const item = value as Record<string, unknown>;
      if (typeof item[field] !== "string" || !item[field].trim()) {
        issue(field, "required-string", "Expected a nonempty string.");
        return "";
      }
      if (!isPostgresText(item[field])) {
        issue(field, "invalid-text", "Text contains NUL or an unpaired Unicode surrogate.");
        return "";
      }
      return item[field].trim();
    }
    function optionalString(field: string): string | null {
      const item = value as Record<string, unknown>;
      if (item[field] === undefined || item[field] === null) return null;
      if (typeof item[field] !== "string") {
        issue(field, "optional-string", "Expected a string, null, or omitted value.");
        return null;
      }
      if (!isPostgresText(item[field])) {
        issue(field, "invalid-text", "Text contains NUL or an unpaired Unicode surrogate.");
        return null;
      }
      return item[field].trim() || null;
    }
    function stringArray(field: string, optional = false): string[] {
      const item = value as Record<string, unknown>;
      const array: unknown = item[field];
      if (array === undefined && optional) return [];
      if (!Array.isArray(array) || !array.every((entry: unknown) => typeof entry === "string" && entry.trim() && isPostgresText(entry))) {
        issue(field, "string-array", "Expected nonempty strings without NUL or unpaired Unicode surrogates.");
        return [];
      }
      return (array as string[]).map(entry => entry.trim());
    }
    function optionalUrl(field: string): string | null {
      const text = optionalString(field);
      if (text === null) return null;
      try {
        const url = new URL(text);
        if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) throw new Error();
      } catch {
        issue(field, "invalid-url", "Expected an HTTP(S) URL without embedded credentials.");
      }
      return text;
    }

    const id = requiredString("id");
    const slug = projectSlug(id);
    if (id && !slug) issue("slug", "empty-slug", "ID cannot produce a nonempty ASCII slug.");
    function unique(field: string, key: string, seen: Map<string, number>): void {
      if (!key) return;
      const first = seen.get(key);
      if (first !== undefined) issue(field, `duplicate-${field}`, `Collides with projects[${first}].${field}.`);
      else seen.set(key, sourceIndex);
    }
    // Include invalid records in collision detection; never silently rename IDs/slugs.
    unique("id", id, ids);
    unique("slug", slug, slugs);
    if (value.featured !== undefined && typeof value.featured !== "boolean") {
      issue("featured", "boolean", "Expected a boolean or omitted value.");
    }
    const data: PlannedProject = {
      id, slug, title: requiredString("title"), description: requiredString("description"),
      context: optionalString("context"), status: optionalString("status"),
      problem: optionalString("problem"), solution: optionalString("solution"),
      techStack: stringArray("techStack"), deployment: stringArray("deployment", true),
      highlights: stringArray("highlights"), liveUrl: optionalUrl("liveUrl"),
      githubUrl: optionalUrl("githubUrl"), featured: value.featured === true,
      sortOrder: sourceIndex, publicationStatus: "DRAFT",
    };
    if (plan.issues.length === start) plan.projects.push({ sourceIndex, data });
  });
  plan.ready = plan.issues.length === 0;
  return plan;
}
