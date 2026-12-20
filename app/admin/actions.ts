"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { isAdminOwnerConfigured } from "@/lib/admin-auth";

export async function signInWithGoogle() {
  if (!isAdminOwnerConfigured()) {
    redirect("/admin/login?error=OwnerNotConfigured");
  }

  await signIn("google", { redirectTo: "/admin" });
}

export async function signOutAdmin() {
  await signOut({ redirectTo: "/admin/login" });
}
