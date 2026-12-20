import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { evaluateGoogleSignIn } from "@/lib/admin-auth-policy";

declare module "next-auth" {
  interface Session {
    user: {
      name?: string | null;
      email?: string | null;
      image?: string | null;
      googleSub?: string;
    };
  }
}

export const GOOGLE_BASIC_SCOPES = "openid email profile";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      authorization: {
        params: {
          scope: GOOGLE_BASIC_SCOPES,
          prompt: "select_account",
        },
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  callbacks: {
    signIn({ account, profile }) {
      const decision = evaluateGoogleSignIn({
        provider: account?.provider,
        emailVerified: profile?.email_verified,
        sub: profile?.sub,
      });
      return decision.allowed;
    },
    jwt({ token, account, profile }) {
      if (account?.provider === "google" && typeof profile?.sub === "string") {
        token.googleSub = profile.sub;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.googleSub =
          typeof token.googleSub === "string" ? token.googleSub : undefined;
      }
      return session;
    },
  },
});
