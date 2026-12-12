import { loadEnvConfig } from "@next/env";
import { defineConfig } from "prisma/config";

// Match `next dev` precedence. Keep diagnostics free of environment values.
loadEnvConfig(process.cwd(), true, { info: () => {}, error: () => {} });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Offline validation/generation need no credentials. Connection commands fail
  // without DIRECT_URL; never fall back to the pooled runtime connection.
  datasource: { url: process.env.DIRECT_URL ?? "" },
});
