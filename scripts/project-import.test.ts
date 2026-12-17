import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";
import { planProjectImport, projectSlug } from "@/scripts/project-import-plan";

const root = fileURLToPath(new URL("../", import.meta.url));
const cli = join(root, "scripts/plan-project-import.ts");
const project = {
  id: "demo", title: "Demo", description: "Description", techStack: ["TypeScript"], highlights: [],
};

test("maps current three projects with stable IDs, draft defaults and document order", () => {
  const input: unknown = JSON.parse(readFileSync(join(root, "data/portfolio-store.json"), "utf8"));
  const plan = planProjectImport(input);
  assert.equal(plan.ready, true);
  assert.deepEqual(plan.issues, []);
  assert.equal(plan.sourceCount, 3);
  assert.deepEqual(plan.projects.map(row => [row.data.id, row.data.slug, row.data.sortOrder, row.data.publicationStatus]), [
    ["mva-2026", "mva-2026", 0, "DRAFT"], ["bghweb", "bghweb", 1, "DRAFT"], ["learn", "learn", 2, "DRAFT"],
  ]);
  assert.deepEqual(plan.projects[2].data.deployment, []);
  assert.equal(plan.projects[0].data.liveUrl, null);
});

test("normalization, nullable/default fields and unchanged input are deterministic", () => {
  const input = { projects: [{ ...project, id: " Café__Demo! ", context: " ", githubUrl: " https://example.com/repo " }] };
  const before = JSON.stringify(input);
  const first = planProjectImport(input);
  assert.equal(first.ready, true);
  assert.equal(first.projects[0].data.id, "Café__Demo!");
  assert.equal(first.projects[0].data.slug, "cafe-demo");
  assert.equal(first.projects[0].data.context, null);
  assert.equal(first.projects[0].data.featured, false);
  assert.equal(first.projects[0].data.githubUrl, "https://example.com/repo");
  assert.equal("createdAt" in first.projects[0].data, false);
  assert.equal("updatedAt" in first.projects[0].data, false);
  assert.deepEqual(planProjectImport(input), first);
  assert.equal(JSON.stringify(input), before);
  assert.equal(projectSlug("___!!!"), "");
});

test("duplicate IDs and normalized slugs block the whole plan without renaming", () => {
  const plan = planProjectImport({ projects: [project, { ...project, id: " demo " }, { ...project, id: "DÉMO" }] });
  assert.equal(plan.ready, false);
  assert.deepEqual(plan.issues.map(issue => [issue.sourceIndex, issue.code]), [
    [1, "duplicate-id"], [1, "duplicate-slug"], [2, "duplicate-slug"],
  ]);
  assert.equal(plan.projects.length, 1);
});

test("detects collisions even when the first record has other validation errors", () => {
  const plan = planProjectImport({ projects: [{ ...project, title: "" }, project] });
  assert.equal(plan.ready, false);
  assert.ok(plan.issues.some(issue => issue.sourceIndex === 1 && issue.code === "duplicate-slug"));
});

test("rejects invalid shape, types, empty strings, URLs, and unmapped fields", () => {
  for (const input of [null, [], {}, { projects: {} }]) assert.equal(planProjectImport(input).ready, false);
  const invalid: unknown[] = [null, [], { ...project, id: "!!!" }, { ...project, title: " " },
    { ...project, description: 4 }, { ...project, techStack: [" "] }, { ...project, highlights: "text" },
    { ...project, deployment: null }, { ...project, featured: "false" }, { ...project, context: 4 },
    { ...project, liveUrl: "javascript:alert(1)" }, { ...project, githubUrl: "https://user:secret@example.com" },
    { ...project, publicationStatus: "PUBLISHED" }, { ...project, slug: "override" }];
  for (const value of invalid) {
    const plan = planProjectImport({ projects: [value] });
    assert.equal(plan.ready, false);
    assert.equal(plan.projects.length, 0);
    assert.ok(plan.issues.length > 0);
    assert.ok(!JSON.stringify(plan).includes("secret"));
  }
  assert.equal(planProjectImport({ projects: [] }).ready, true);
});

test("diagnostic ordering is independent of object key order", () => {
  const first = { ...project, zExtra: true, aExtra: true };
  const second = Object.fromEntries(Object.entries(first).reverse());
  assert.deepEqual(planProjectImport({ projects: [first] }), planProjectImport({ projects: [second] }));
});

test("rejects strings that PostgreSQL UTF-8 text cannot represent", () => {
  for (const text of ["bad\u0000text", "bad\ud800text", "bad\udffftext"]) {
    for (const field of ["id", "title", "description", "context", "status", "problem", "solution", "liveUrl", "githubUrl"]) {
      const plan = planProjectImport({ projects: [{ ...project, [field]: text }] });
      assert.equal(plan.ready, false, field);
      assert.equal(plan.projects.length, 0);
    }
    for (const field of ["techStack", "deployment", "highlights"]) {
      const plan = planProjectImport({ projects: [{ ...project, [field]: [text] }] });
      assert.equal(plan.ready, false, field);
      assert.equal(plan.projects.length, 0);
    }
  }
  assert.equal(planProjectImport({ projects: [{ ...project, title: "Valid emoji 🚀" }] }).ready, true);
});

function runCli(args: string[]) {
  return spawnSync(process.execPath, ["--import", "tsx", cli, ...args], {
    cwd: root, encoding: "utf8", timeout: 20000, windowsHide: true,
    env: { ...process.env, TSX_DISABLE_CACHE: "1", DATABASE_URL: "UNUSED_SENTINEL", DIRECT_URL: "UNUSED_SENTINEL" },
  });
}

test("CLI is deterministic, needs no credentials, leaves input/files untouched, rejects write flags", () => {
  const directory = mkdtempSync(join(tmpdir(), "portfolio-import-test-"));
  const inputFile = join(directory, "input.json");
  try {
    const contents = JSON.stringify({ projects: [project] });
    writeFileSync(inputFile, contents);
    const first = runCli(["--input", inputFile]);
    const second = runCli(["--dry-run", "--input", inputFile]);
    assert.equal(first.status, 0, first.stderr);
    assert.equal(second.status, 0, second.stderr);
    assert.equal(first.stdout, second.stdout);
    assert.equal(first.stderr, "");
    assert.equal(JSON.parse(first.stdout).databaseAccess, "none");
    assert.equal(JSON.parse(first.stdout).databaseCollisions, "not-checked-offline");
    assert.ok(!first.stdout.includes("UNUSED_SENTINEL"));
    assert.equal(readFileSync(inputFile, "utf8"), contents);
    assert.deepEqual(readdirSync(directory), ["input.json"]);
    for (const flag of ["--write", "--apply", "--seed", "--output"]) {
      const result = runCli([flag, "--input", inputFile]);
      assert.equal(result.status, 2);
      assert.equal(result.stdout, "");
    }
    writeFileSync(inputFile, JSON.stringify({ projects: [project, project] }));
    const invalid = runCli(["--input", inputFile]);
    assert.equal(invalid.status, 1);
    assert.equal(JSON.parse(invalid.stdout).ready, false);
    writeFileSync(inputFile, '{"sensitive":"do-not-echo",');
    const malformed = runCli(["--input", inputFile]);
    assert.equal(malformed.status, 2);
    assert.ok(!malformed.stderr.includes("do-not-echo"));
    const missing = runCli(["--input", join(directory, "missing.json")]);
    assert.equal(missing.status, 2);
  } finally {
    unlinkSync(inputFile);
    rmdirSync(directory);
  }
});

test("planner has no runtime dependencies and CLI imports only reader utilities and planner", () => {
  // Allowlist the complete runtime dependency surface: no client, env loader,
  // network API, database module, dynamic imports or filesystem writes.
  const allowed = new Set(["node:fs", "node:url", "node:path", "@/scripts/project-import-plan"]);
  for (const file of ["project-import-plan.ts", "plan-project-import.ts"]) {
    const source = ts.createSourceFile(file, readFileSync(join(root, "scripts", file), "utf8"), ts.ScriptTarget.Latest, true);
    function visit(node: ts.Node): void {
      if (ts.isImportDeclaration(node) && !node.importClause?.isTypeOnly) {
        assert.equal(file, "plan-project-import.ts");
        assert.ok(ts.isStringLiteral(node.moduleSpecifier) && allowed.has(node.moduleSpecifier.text));
        if (ts.isStringLiteral(node.moduleSpecifier) && node.moduleSpecifier.text === "node:fs") {
          assert.equal(node.importClause?.namedBindings?.getText(source), "{ readFileSync }");
        }
      }
      if (ts.isCallExpression(node)) {
        assert.notEqual(node.expression.kind, ts.SyntaxKind.ImportKeyword);
        assert.ok(!["require", "eval", "fetch"].includes(node.expression.getText(source)));
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
});
