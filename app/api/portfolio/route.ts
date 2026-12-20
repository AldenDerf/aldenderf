import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { requireAdminOwner } from "@/lib/admin-auth";
import { handlePortfolioPost } from "@/lib/portfolio-api";
import { getPortfolioData, savePortfolioData } from "@/lib/portfolio-store";

export async function GET() {
  const data = await getPortfolioData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const result = await handlePortfolioPost(request, {
    requireOwner: requireAdminOwner,
    saveData: (data) => savePortfolioData(data),
  });

  if (result.status === 200) {
    revalidatePath("/");
    revalidatePath("/admin");
  }

  return NextResponse.json(result.body, { status: result.status });
}
