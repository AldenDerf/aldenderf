import { spawnSync } from "node:child_process";
import { lookup } from "node:dns/promises";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));

function fail(message) {
  console.error(`\n[FAIL] ${message}`);
  process.exitCode = 1;
}

function findPsql(env) {
  if (env.PORTFOLIO_PSQL && existsSync(env.PORTFOLIO_PSQL)) {
    return env.PORTFOLIO_PSQL;
  }

  const probe = spawnSync("psql", ["--version"], {
    env,
    encoding: "utf8",
    timeout: 5000,
    windowsHide: true,
  });
  if (probe.status === 0) return "psql";

  if (process.platform === "win32") {
    const directory = path.join(env.ProgramFiles || "C:/Program Files", "PostgreSQL");
    if (existsSync(directory)) {
      const versions = readdirSync(directory).sort((a, b) =>
        b.localeCompare(a, undefined, { numeric: true }),
      );
      for (const version of versions) {
        const executable = path.join(directory, version, "bin", "psql.exe");
        if (existsSync(executable)) return executable;
      }
    }
  }
  return null;
}

async function main() {
  console.log("Checking Neon connection (read-only SELECT 1)...");

  // Match local precedence: shell variables > .env.local > .env.
  let env = {};
  for (const name of [".env", ".env.local"]) {
    const filename = path.join(root, name);
    if (existsSync(filename)) {
      env = { ...env, ...parseEnv(readFileSync(filename, "utf8")) };
    }
  }
  env = { ...env, ...process.env };

  if (!env.DATABASE_URL) {
    return fail("DATABASE_URL is missing. Add the development Neon URL to .env.");
  }

  let url;
  try {
    url = new URL(env.DATABASE_URL);
    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname.endsWith(".neon.tech") ||
      !url.username || !url.password || url.pathname.length < 2
    ) {
      throw new Error("Invalid Neon URL");
    }
    // Validate URL encoding before using credentials. Never print their values.
    decodeURIComponent(url.username);
    decodeURIComponent(url.password);
    decodeURIComponent(url.pathname.slice(1));
  } catch {
    return fail("Invalid Neon DATABASE_URL. Copy it again from Neon > development > Connect.");
  }

  const sslmode = url.searchParams.get("sslmode") || "require";
  if (!["require", "verify-ca", "verify-full"].includes(sslmode)) {
    return fail("Use an SSL-enabled Neon URL (sslmode=require or stronger).");
  }
  console.log("[OK] DATABASE_URL loaded; credentials hidden.");

  let timer;
  try {
    await Promise.race([
      lookup(url.hostname),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNS timeout")), 10000);
      }),
    ]);
  } catch {
    return fail(
      "DNS lookup failed. Compare the hostname with Neon > development > Connect. " +
      "If it matches, check your DNS or try another internet connection. " +
      "Database authentication has not been tested.",
    );
  } finally {
    clearTimeout(timer);
  }
  console.log("[OK] Neon hostname resolved.");

  const executable = findPsql(env);
  if (!executable) {
    return fail(
      "PostgreSQL client (psql) not found. Install the client or set PORTFOLIO_PSQL " +
      "to the full path of psql.exe. A local database server is not required.",
    );
  }

  const clientEnv = {
    ...env,
    PGHOST: url.hostname,
    PGPORT: url.port || "5432",
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.slice(1)),
    PGSSLMODE: sslmode,
    PGCONNECT_TIMEOUT: "15",
    PGAPPNAME: "portfolio-db-check",
  };
  // Ignore external service/options settings that could redirect the check.
  for (const key of ["PGSERVICE", "PGSERVICEFILE", "PGOPTIONS", "PGHOSTADDR"]) {
    delete clientEnv[key];
  }
  if (url.searchParams.has("channel_binding")) {
    clientEnv.PGCHANNELBINDING = url.searchParams.get("channel_binding");
  }

  console.log("Testing SSL, credentials and SELECT 1...");
  const result = spawnSync(executable, ["-X", "-w", "-tAc", "SELECT 1"], {
    env: clientEnv,
    encoding: "utf8",
    timeout: 22000,
    windowsHide: true,
  });

  if (result.status === 0 && result.stdout.trim() === "1") {
    console.log("\n[PASS] Connected to Neon. SSL authentication and SELECT 1 succeeded.");
    console.log("No tables or data were changed. This verifies the URL, not the app integration.");
    return;
  }

  // Classify errors without exposing psql output, connection strings or credentials.
  const diagnostic = result.stderr || "";
  if (/translate host name|resolve|No such host/i.test(diagnostic)) {
    return fail("DNS lookup failed during connection. Check the Neon hostname and your DNS.");
  }
  if (/password authentication failed/i.test(diagnostic)) {
    return fail("Authentication failed. Re-copy the development connection string from Neon.");
  }
  if (/permission denied|10013/i.test(diagnostic)) {
    return fail("Network access to PostgreSQL was denied. Run this command in your own terminal; check network restrictions if it persists.");
  }
  if (result.error?.code === "ETIMEDOUT" || /timeout|timed out/i.test(diagnostic)) {
    return fail("Connection timed out. Check network access and the development compute in Neon, then retry.");
  }
  if (/certificate|SSL|TLS/i.test(diagnostic)) {
    return fail("SSL connection failed. Check the Neon connection settings and PostgreSQL client version.");
  }
  if (/does not exist/i.test(diagnostic)) {
    return fail("The database or role was not found. Re-copy the development connection string.");
  }
  fail(`Connection could not be verified (client exit code: ${result.status ?? "unavailable"}). Check the Neon connection settings and psql installation.`);
}

main().catch(() => fail("Could not run the connection check. Check environment file permissions and Node.js version (20.12+)."));
