import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock, ShieldAlert, ArrowLeft } from "lucide-react";
import { isAdminOwnerConfigured, requireAdminOwner } from "@/lib/admin-auth";
import { signInWithGoogle } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

function getErrorMessage(error: string | undefined, ownerConfigured: boolean): string | null {
  if (!ownerConfigured || error === "OwnerNotConfigured") {
    return "Admin access is currently locked because ADMIN_GOOGLE_SUB is not configured on the server.";
  }

  if (!error) return null;

  switch (error) {
    case "AccessDenied":
      return "Access denied. Only the designated portfolio owner Google account can sign in.";
    case "Configuration":
      return "Google sign-in is not fully configured on the server. Check your local environment variables.";
    default:
      return "Sign-in could not be completed. Please try again with the owner Google account.";
  }
}

export default async function AdminLoginPage({
  searchParams,
}: AdminLoginPageProps) {
  const authResult = await requireAdminOwner();
  if (authResult.ok) {
    redirect("/admin");
  }

  const ownerConfigured = isAdminOwnerConfigured();
  const params = await searchParams;
  const errorMessage = getErrorMessage(params.error, ownerConfigured);

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 font-sans text-zinc-100">
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 shadow-2xl backdrop-blur-xl">
        <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative flex flex-col items-center text-center space-y-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800/80 border border-zinc-700/80 shadow-lg">
            <Lock className="h-7 w-7 text-emerald-400" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-mono font-medium text-emerald-400">
              <span>Owner-Only Access</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Portfolio Admin Studio
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xs mx-auto">
              Sign in with the designated owner Google account to manage
              portfolio content.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="relative mt-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-200"
          >
            <ShieldAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="relative mt-6 space-y-4">
          <form action={signInWithGoogle}>
            <button
              type="submit"
              disabled={!ownerConfigured}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 transition-colors shadow-lg cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </form>

          <p className="text-center text-[11px] text-zinc-500">
            Requests only basic sign-in permissions (OpenID, email, and profile).
          </p>

          <div className="pt-3 border-t border-zinc-800/80 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to public portfolio</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
