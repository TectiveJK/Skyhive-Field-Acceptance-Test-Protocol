import "@/lib/sso"
import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import Google from "next-auth/providers/google"
import type { Provider } from "next-auth/providers"
import { authConfig } from "@/auth.config"
import {
  ALLOWED_EMAIL_DOMAIN,
  googleSsoConfigured,
  isTectiveEmail,
  sampleSsoEnabled,
  ssoSecret,
} from "@/lib/sso"

function providers(): Provider[] {
  const list: Provider[] = []

  if (googleSsoConfigured()) {
    list.push(
      Google({
        clientId: process.env.AUTH_GOOGLE_ID,
        clientSecret: process.env.AUTH_GOOGLE_SECRET,
        authorization: {
          params: {
            hd: ALLOWED_EMAIL_DOMAIN,
            prompt: "select_account",
          },
        },
      })
    )
  }

  if (sampleSsoEnabled()) {
    list.push(
      Credentials({
        id: "sample",
        name: "Sample Tective operator",
        credentials: {},
        authorize: async () => ({
          id: "sample-operator",
          name: "Sample operator",
          email: `operator@${ALLOWED_EMAIL_DOMAIN}`,
        }),
      })
    )
  }

  return list
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: ssoSecret(),
  providers: providers(),
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "sample") return sampleSsoEnabled()
      return isTectiveEmail(user.email)
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "sample") token.sample = true
      if (user?.email) token.email = user.email
      if (user?.name) token.name = user.name
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = typeof token.email === "string" ? token.email : session.user.email
        session.user.name = typeof token.name === "string" ? token.name : session.user.name
        session.user.sample = Boolean(token.sample)
      }
      return session
    },
  },
})
