import "server-only";

import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as typeof globalThis & {
  portfolioPrisma?: PrismaClient;
};

export function usesNeon(): boolean {
  return process.env.VERCEL_ENV === "production" ||
    (process.env.NODE_ENV === "development" && process.env.PORTFOLIO_STORE === "neon");
}

// Deliberately lazy: importing this module never connects or requires secrets.
export function getPrisma(): PrismaClient {
  if (process.env.NODE_ENV !== "development" && !usesNeon()) {
    throw new Error("Portfolio database access is disabled.");
  }

  if (globalForPrisma.portfolioPrisma) return globalForPrisma.portfolioPrisma;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Set DATABASE_URL to the Neon connection.");
  }

  // Never include connection details in validation errors.
  try {
    const url = new URL(connectionString);
    if (
      !["postgres:", "postgresql:"].includes(url.protocol) ||
      !url.hostname.endsWith(".neon.tech") ||
      !url.hostname.includes("-pooler.") ||
      !url.username || !url.password || url.pathname.length < 2 ||
      !["require", "verify-ca", "verify-full"].includes(url.searchParams.get("sslmode") ?? "")
    ) {
      throw new Error();
    }
  } catch {
    throw new Error("DATABASE_URL must be a pooled, SSL-enabled Neon connection.");
  }

  const adapter = new PrismaNeon({ connectionString });
  globalForPrisma.portfolioPrisma = new PrismaClient({ adapter });
  return globalForPrisma.portfolioPrisma;
}
