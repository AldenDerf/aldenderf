import { isDeepStrictEqual } from "node:util";
import type { PlannedProject, ProjectImportPlan } from "@/scripts/project-import-plan";
import {
  projectImportTarget,
  verifyProjectImportTarget,
  type ProjectImportConfig,
} from "@/scripts/neon-project-import-target";

export interface ProjectImportTransaction {
  findMatching(ids: string[], slugs: string[]): Promise<PlannedProject[]>;
  insert(projects: PlannedProject[]): Promise<number>;
}

export interface ProjectImportResult {
  mode: "apply";
  target: string;
  created: string[];
  unchanged: string[];
}

export interface ProjectImportDependencies {
  request: typeof fetch;
  transact(
    connectionString: string,
    action: (transaction: ProjectImportTransaction) => Promise<ProjectImportResult>,
  ): Promise<ProjectImportResult>;
}

export class ProjectImportError extends Error {}

export async function applyProjectImport(
  plan: ProjectImportPlan,
  config: ProjectImportConfig,
  dependencies: ProjectImportDependencies,
): Promise<ProjectImportResult> {
  if (!plan.ready || plan.issues.length > 0 || plan.projects.length !== plan.sourceCount) {
    throw new ProjectImportError("Project import plan has validation issues.");
  }
  const connectionString = await verifyProjectImportTarget(config, dependencies.request);
  return dependencies.transact(connectionString, async transaction => {
    const candidates = plan.projects.map(row => row.data);
    const existing = await transaction.findMatching(
      candidates.map(project => project.id),
      candidates.map(project => project.slug),
    );
    const byId = new Map(existing.map(project => [project.id, project]));
    const bySlug = new Map(existing.map(project => [project.slug, project]));
    const inserts: PlannedProject[] = [];
    const unchanged: string[] = [];

    for (const { data, sourceIndex } of plan.projects) {
      const idMatch = byId.get(data.id);
      const slugMatch = bySlug.get(data.slug);
      if (!idMatch && !slugMatch) {
        inserts.push(data);
        continue;
      }
      if (idMatch?.slug !== data.slug || slugMatch?.id !== data.id) {
        throw new ProjectImportError(`projects[${sourceIndex}] conflicts with an existing Project ID or slug.`);
      }
      if (!isDeepStrictEqual(idMatch, data)) {
        throw new ProjectImportError(`projects[${sourceIndex}] differs from the existing Project with the same ID and slug.`);
      }
      unchanged.push(data.id);
    }

    if (inserts.length > 0 && await transaction.insert(inserts) !== inserts.length) {
      throw new ProjectImportError("Insert count did not match the plan. The transaction was rejected.");
    }
    return { mode: "apply", target: projectImportTarget.label, created: inserts.map(project => project.id), unchanged };
  });
}
