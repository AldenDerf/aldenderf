import type { ProjectImportDependencies } from "@/scripts/apply-project-import";

const transact: ProjectImportDependencies["transact"] = async (connectionString, action) => {
  const [{ PrismaNeon }, { PrismaClient }] = await Promise.all([
    import("@prisma/adapter-neon"),
    import("@/generated/prisma/client"),
  ]);
  const prisma = new PrismaClient({
    adapter: new PrismaNeon({ connectionString, options: "-c search_path=public" }, { schema: "public" }),
  });
  try {
    return await prisma.$transaction(async tx => {
      return action({
        findMatching: (ids, slugs) => tx.project.findMany({
          where: { OR: [{ id: { in: ids } }, { slug: { in: slugs } }] },
          omit: { createdAt: true, updatedAt: true },
        }),
        insert: async data => (await tx.project.createMany({ data })).count,
      });
    }, { isolationLevel: "Serializable", maxWait: 10000, timeout: 20000 });
  } finally {
    await prisma.$disconnect();
  }
};

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === "--help") {
    console.log("Usage: pnpm db:import:projects [--dry-run] [--input <portfolio.json>]\n"
      + "       pnpm db:import:projects --apply\n"
      + "Preview offline by default. Apply uses the repository JSON and requires a verified Neon development target.");
    return;
  }
  if (!args.includes("--apply")) {
    await import("@/scripts/plan-project-import");
    return;
  }
  if (args.length !== 1) {
    console.error("Use --apply by itself. Apply reads the repository's portfolio-store.json.");
    process.exitCode = 2;
    return;
  }

  const [{ readFileSync }, { planProjectImport }] = await Promise.all([
    import("node:fs"), import("@/scripts/project-import-plan"),
  ]);
  let source: unknown;
  try {
    source = JSON.parse(readFileSync(new URL("../data/portfolio-store.json", import.meta.url), "utf8"));
  } catch {
    console.error("Could not read valid JSON from the portfolio source.");
    process.exitCode = 2;
    return;
  }
  const plan = planProjectImport(source);
  if (!plan.ready) {
    console.log(JSON.stringify(plan, null, 2));
    process.exitCode = 1;
    return;
  }
  if (typeof WebSocket !== "function") {
    console.error("Apply requires a Node.js runtime with a built-in WebSocket, such as Node.js 24.");
    process.exitCode = 1;
    return;
  }

  const [{ loadEnvConfig }, { applyProjectImport, ProjectImportError }, { ProjectImportTargetError }] = await Promise.all([
    import("@next/env"),
    import("@/scripts/apply-project-import"),
    import("@/scripts/neon-project-import-target"),
  ]);
  loadEnvConfig(process.cwd(), true, { info: () => {}, error: () => {} });
  try {
    const result = await applyProjectImport(plan, {
      directUrl: process.env.DIRECT_URL,
      apiKey: process.env.NEON_API_KEY,
    }, { request: fetch, transact });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    if (error instanceof ProjectImportError || error instanceof ProjectImportTargetError) {
      console.error(error.message);
    } else {
      console.error("Could not confirm the import outcome. Check development Project rows before retrying.");
    }
    process.exitCode = 1;
  }
}

main().catch(() => {
  console.error("Could not initialize the Project import command.");
  process.exitCode = 1;
});
