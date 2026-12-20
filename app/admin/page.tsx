import { redirect } from "next/navigation";
import { requireAdminOwner } from "@/lib/admin-auth";
import { getPortfolioData } from "@/lib/portfolio-store";
import { AdminStudio } from "@/components/admin/admin-studio";
import { signOutAdmin } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const authResult = await requireAdminOwner();

  if (!authResult.ok) {
    if (authResult.code === "missing_owner_config") {
      redirect("/admin/login?error=OwnerNotConfigured");
    }
    if (authResult.code === "forbidden") {
      redirect("/admin/login?error=AccessDenied");
    }
    redirect("/admin/login");
  }

  const initialData = await getPortfolioData();

  return (
    <AdminStudio
      initialData={initialData}
      ownerEmail={authResult.user.email}
      signOutAction={signOutAdmin}
    />
  );
}
