import "server-only";
import type { PortfolioData } from "@/data/portfolio";
import * as disk from "@/lib/portfolio-service";
import { getPrisma } from "@/lib/prisma";
import { validatePortfolioPayload } from "@/lib/portfolio-validation";

const id = "homepage";

export async function getPortfolioData(): Promise<PortfolioData> {
  if (process.env.PORTFOLIO_STORE !== "neon") return disk.getPortfolioData();

  const row = await getPrisma().portfolioSnapshot.findUnique({ where: { id } });
  if (!row) return disk.getPortfolioData();

  const result = validatePortfolioPayload(row.payload);
  if (!result.ok) throw new Error("Invalid portfolio snapshot.");
  return result.data;
}

export async function savePortfolioData(data: PortfolioData): Promise<boolean> {
  if (process.env.PORTFOLIO_STORE !== "neon") {
    return process.env.VERCEL ? false : disk.savePortfolioData(data);
  }

  try {
    const payload = JSON.parse(JSON.stringify(data));
    await getPrisma().portfolioSnapshot.upsert({
      where: { id },
      create: { id, payload },
      update: { payload },
    });
    return true;
  } catch {
    console.error("Could not persist portfolio snapshot.");
    return false;
  }
}
