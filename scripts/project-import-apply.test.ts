import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmdirSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { applyProjectImport, type ProjectImportDependencies } from "@/scripts/apply-project-import";
import { projectImportTarget as target } from "@/scripts/neon-project-import-target";
import { planProjectImport, type PlannedProject } from "@/scripts/project-import-plan";

const source: unknown = JSON.parse(readFileSync(new URL("../data/portfolio-store.json", import.meta.url), "utf8"));
const plan = planProjectImport(source);
const [first, second, third] = plan.projects.map(row => row.data);
const config = {
  directUrl: `postgresql://test-role:test-password@${target.host}/${target.database}?sslmode=require`,
  apiKey: "test-management-key",
};

const branch = { id: target.branchId, project_id: target.projectId, name: "development", default: false };
const endpoint = {
  id: target.endpointId, project_id: target.projectId, branch_id: target.branchId,
  host: target.host, type: "read_write", disabled: false,
};
const database = { branch_id: target.branchId, name: target.database };
const root = `/api/v2/projects/${target.projectId}`;
const branchPath = `${root}/branches/${target.branchId}`;
const metadata = {
  [branchPath]: { branch },
  [`${root}/endpoints/${target.endpointId}`]: { endpoint },
  [`${branchPath}/databases/${target.database}`]: { database },
};

function mockNeon(overrides: Record<string, unknown> = {}, paths: string[] = []): typeof fetch {
  const responses: Record<string, unknown> = { ...metadata, ...overrides };
  return async (input, init) => {
    assert.equal(typeof input, "string");
    const url = new URL(String(input));
    assert.equal(url.origin, "https://console.neon.tech");
    assert.equal(url.search, "");
    assert.equal(init?.method, "GET");
    assert.equal(init?.redirect, "error");
    assert.equal(new Headers(init?.headers).get("Authorization"), `Bearer ${config.apiKey}`);
    assert.ok(Object.hasOwn(responses, url.pathname));
    paths.push(url.pathname);
    return Response.json(responses[url.pathname]);
  };
}

function memoryStore(initial: PlannedProject[] = [], insertLimit?: number) {
  let rows = structuredClone(initial);
  let transactions = 0;
  let insertAttempts = 0;
  const observedKeys: { ids: string[]; slugs: string[] }[] = [];
  const transact: ProjectImportDependencies["transact"] = async (connectionString, action) => {
    assert.equal(connectionString, config.directUrl);
    transactions++;
    const draft = structuredClone(rows);
    const outcome = await action({
      findMatching: async (ids, slugs) => {
        observedKeys.push({ ids, slugs });
        return draft.filter(row => ids.includes(row.id) || slugs.includes(row.slug));
      },
      insert: async projects => {
        insertAttempts++;
        const batch = projects.slice(0, insertLimit ?? projects.length);
        draft.push(...structuredClone(batch));
        return batch.length;
      },
    });
    rows = draft;
    return outcome;
  };
  return { transact, state: () => ({ rows, transactions, insertAttempts, observedKeys }) };
}

test("applies the expected draft projects in order and repeats as a no-op", async () => {
  const other = { ...first, id: "unrelated", slug: "unrelated" };
  const store = memoryStore([other]);
  const paths: string[] = [];
  const dependencies = { request: mockNeon({}, paths), transact: store.transact };
  const ids = ["mva-2026", "bghweb", "learn"];
  const applied = await applyProjectImport(plan, config, dependencies);
  assert.deepEqual(applied, { mode: "apply", target: target.label, created: ids, unchanged: [] });
  assert.deepEqual(store.state().rows, [other, first, second, third]);
  assert.deepEqual(store.state().rows.slice(1).map(row => [row.sortOrder, row.publicationStatus]), [
    [0, "DRAFT"], [1, "DRAFT"], [2, "DRAFT"],
  ]);
  const repeated = await applyProjectImport(plan, config, dependencies);
  assert.deepEqual(repeated, { mode: "apply", target: target.label, created: [], unchanged: ids });
  assert.equal(store.state().transactions, 2);
  assert.equal(store.state().insertAttempts, 1);
  assert.deepEqual(store.state().observedKeys, [{ ids, slugs: ids }, { ids, slugs: ids }]);
  assert.deepEqual(paths.sort(), [...Object.keys(metadata), ...Object.keys(metadata)].sort());
});

test("preserves identical rows and inserts only missing projects", async () => {
  const store = memoryStore([second]);
  const result = await applyProjectImport(plan, config, { request: mockNeon(), transact: store.transact });
  assert.deepEqual(result.created, [first.id, third.id]);
  assert.deepEqual(result.unchanged, [second.id]);
  assert.deepEqual(store.state().rows, [second, first, third]);
});

test("an ID conflict, slug conflict, or changed field aborts before any insert", async () => {
  const conflicts: { rows: PlannedProject[]; message: RegExp }[] = [
    { rows: [{ ...second, slug: "different" }], message: /existing Project ID or slug/ },
    { rows: [{ ...second, id: "different" }], message: /existing Project ID or slug/ },
    { rows: [{ ...second, slug: "different" }, { ...second, id: "different" }], message: /existing Project ID or slug/ },
    { rows: [{ ...second, publicationStatus: "PUBLISHED" }], message: /differs from the existing Project/ },
    { rows: [{ ...second, techStack: [...second.techStack].reverse() }], message: /differs from the existing Project/ },
  ];
  for (const { rows, message } of conflicts) {
    const store = memoryStore(rows);
    await assert.rejects(applyProjectImport(plan, config, { request: mockNeon(), transact: store.transact }), message);
    assert.equal(store.state().insertAttempts, 0);
    assert.deepEqual(store.state().rows, rows);
  }
});

test("a partial batch result rejects the transaction and rolls back its staged changes", async () => {
  const store = memoryStore([second], 1);
  await assert.rejects(applyProjectImport(plan, config, { request: mockNeon(), transact: store.transact }), /Insert count/);
  assert.equal(store.state().insertAttempts, 1);
  assert.deepEqual(store.state().rows, [second]);
});

test("invalid and duplicate source records stop before management API or database calls", async () => {
  const store = memoryStore();
  const paths: string[] = [];
  const duplicate = [first, first].map(row => ({
    id: row.id, title: row.title, description: row.description, techStack: row.techStack, highlights: row.highlights,
  }));
  for (const invalid of [{ projects: [null] }, { projects: duplicate }]) {
    await assert.rejects(applyProjectImport(planProjectImport(invalid), config, {
      request: mockNeon({}, paths), transact: store.transact,
    }), /validation issues/);
  }
  assert.deepEqual(paths, []);
  assert.equal(store.state().transactions, 0);
});

test("missing credentials or ambiguous connection options fail before external calls", async () => {
  const store = memoryStore();
  const paths: string[] = [];
  const dependencies = { request: mockNeon({}, paths), transact: store.transact };
  await assert.rejects(applyProjectImport(plan, { ...config, apiKey: undefined }, dependencies), /NEON_API_KEY/);
  await assert.rejects(applyProjectImport(plan, { ...config, directUrl: undefined }, dependencies), /DIRECT_URL/);
  for (const directUrl of [
    config.directUrl.replace(target.host, "ep-production.example.neon.tech"),
    config.directUrl.replace("/neondb", "/other"),
    config.directUrl.replace("sslmode=require", "sslmode=disable"),
    `${config.directUrl}&sslmode=require`,
    `${config.directUrl}&options=endpoint%3Dother`,
    `${config.directUrl}&schema=another`,
  ]) {
    await assert.rejects(applyProjectImport(plan, { ...config, directUrl }, dependencies), /DIRECT_URL/);
  }
  assert.deepEqual(paths, []);
  assert.equal(store.state().transactions, 0);
});

test("Neon metadata must independently confirm a non-default branch, exact compute and database", async () => {
  const store = memoryStore();
  for (const overrides of [
    { [branchPath]: { branch: { ...branch, default: true } } },
    { [branchPath]: { branch: { ...branch, name: "main" } } },
    { [branchPath]: {} },
    { [`${root}/endpoints/${target.endpointId}`]: { endpoint: { ...endpoint, branch_id: "br-other" } } },
    { [`${root}/endpoints/${target.endpointId}`]: { endpoint: { ...endpoint, host: "ep-other.example.neon.tech" } } },
    { [`${root}/endpoints/${target.endpointId}`]: { endpoint: { ...endpoint, type: "read_only" } } },
    { [`${branchPath}/databases/${target.database}`]: { database: { ...database, branch_id: "br-other" } } },
  ]) {
    await assert.rejects(applyProjectImport(plan, config, {
      request: mockNeon(overrides), transact: store.transact,
    }), /does not confirm/);
  }
  await assert.rejects(applyProjectImport(plan, config, {
    request: async () => new Response("private API error details", { status: 403 }),
    transact: store.transact,
  }), /^Error: Neon management API could not verify the target \(HTTP 403\)\.$/);
  assert.equal(store.state().transactions, 0);
});

test("import command defaults to the offline planner and rejects combining apply with other flags", () => {
  const rootDirectory = fileURLToPath(new URL("../", import.meta.url));
  const cli = fileURLToPath(new URL("./import-projects.ts", import.meta.url));
  const run = (args: string[]) => spawnSync(process.execPath, ["--import", "tsx", cli, ...args], {
    cwd: rootDirectory, encoding: "utf8", timeout: 20000, windowsHide: true,
    env: { ...process.env, TSX_DISABLE_CACHE: "1", DIRECT_URL: "UNUSABLE_SENTINEL", NEON_API_KEY: "UNUSABLE_SENTINEL" },
  });
  const dryRun = run([]);
  assert.equal(dryRun.status, 0, dryRun.stderr);
  assert.deepEqual(JSON.parse(dryRun.stdout), plan);
  assert.equal(dryRun.stderr, "");
  for (const args of [["--apply", "--dry-run"], ["--apply", "--input", "other.json"]]) {
    const rejected = run(args);
    assert.equal(rejected.status, 2);
    assert.match(rejected.stderr, /--apply by itself/);
    assert.equal(rejected.stdout, "");
  }
});

test("apply command reaches mocked metadata verification without opening a database connection", () => {
  const directory = mkdtempSync(join(tmpdir(), "portfolio-import-apply-test-"));
  const cli = fileURLToPath(new URL("./import-projects.ts", import.meta.url));
  const tsconfig = fileURLToPath(new URL("../tsconfig.json", import.meta.url));
  const tsx = createRequire(import.meta.url).resolve("tsx/cli");
  const preload = `
    import net from "node:net";
    net.Socket.prototype.connect = () => { throw new Error("Unexpected network access"); };
    globalThis.WebSocket = class { constructor() { throw new Error("Unexpected database access"); } };
    globalThis.fetch = async (input, init) => {
      if (new URL(String(input)).origin !== "https://console.neon.tech" || init?.method !== "GET") {
        throw new Error("Unexpected management API request");
      }
      return new Response("private-test-response", { status: 403 });
    };
  `;
  try {
    const result = spawnSync(process.execPath, [tsx, cli, "--apply"], {
      cwd: directory, encoding: "utf8", timeout: 20000, windowsHide: true,
      env: {
        ...process.env, DIRECT_URL: config.directUrl, NEON_API_KEY: config.apiKey,
        TSX_TSCONFIG_PATH: tsconfig, TSX_DISABLE_CACHE: "1",
        NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(preload)}`,
      },
    });
    assert.equal(result.status, 1, result.stderr);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr.trim(), "Neon management API could not verify the target (HTTP 403).");
  } finally {
    rmdirSync(directory);
  }
});
