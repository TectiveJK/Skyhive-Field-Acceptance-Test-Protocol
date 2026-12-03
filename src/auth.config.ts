import type { NextAuthConfig } from "next-auth"
import { PUBLISHED_APP_ORIGIN, isPublishedHost, ssoSecret } from "@/lib/sso"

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
    async redirect({ url, baseUrl }) {
      const origin = isPublishedHost() ? PUBLISHED_APP_ORIGIN : baseUrl
      if (url.startsWith("/")) return `${origin}${url}`
      try {
        if (new URL(url).origin === origin) return url
      } catch {
        // Fall through to the canonical origin.
      }
      return origin
    },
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
