import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { planProjectImport } from "@/scripts/project-import-plan";

const args = process.argv.slice(2);
const help = "Usage: pnpm db:import:plan [--dry-run] [--input <portfolio.json>]\nOffline only. No database access or write mode. Output is a JSON plan; exit 1 means invalid input, exit 2 means usage/read/JSON error.";
let inputPath = fileURLToPath(new URL("../data/portfolio-store.json", import.meta.url));
let customInput = false;
for (let index = 0; index < args.length; index++) {
  const arg = args[index];
  if (arg === "--help" && args.length === 1) {
    console.log(help);
    process.exit(0);
  }
  if (arg === "--dry-run") continue;
  if (arg === "--input" && !customInput && args[index + 1] && !args[index + 1].startsWith("--")) {
    inputPath = resolve(args[++index]);
    customInput = true;
    continue;
  }
  console.error(help);
  process.exit(2);
}

let input: unknown;
try {
  input = JSON.parse(readFileSync(inputPath, "utf8")) as unknown;
} catch {
  // Do not echo paths, parser excerpts, or environment values.
  console.error("Could not read valid JSON from the input file.");
  process.exit(2);
}
const plan = planProjectImport(input);
console.log(JSON.stringify(plan, null, 2));
process.exitCode = plan.ready ? 0 : 1;
