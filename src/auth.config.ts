import type { NextAuthConfig } from "next-auth"
import { ssoSecret } from "@/lib/sso"

export const authConfig = {
  trustHost: true,
  secret: ssoSecret(),
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt", maxAge: 60 * 60 * 12 },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname
      const open =
        path.startsWith("/login") ||
        path.startsWith("/api/auth") ||
        path === "/icon.svg" ||
        path === "/manifest.webmanifest" ||
        path === "/favicon.ico"
      if (open) return true
      return Boolean(auth?.user?.email)
    },
  },
} satisfies NextAuthConfig
