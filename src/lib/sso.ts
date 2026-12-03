export const ALLOWED_EMAIL_DOMAIN = "tective.nl"

export function isTectiveEmail(email?: string | null): boolean {
  if (!email) return false
  const normalized = email.trim().toLowerCase()
  const at = normalized.lastIndexOf("@")
  if (at < 1) return false
  return normalized.slice(at + 1) === ALLOWED_EMAIL_DOMAIN
}

export function isPublishedHost(): boolean {
  return Boolean(process.env.CURSOR_APP_ID || process.env.VERCEL)
}

export function googleSsoConfigured(): boolean {
  return Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)
}

export function microsoftSsoConfigured(): boolean {
  return Boolean(
    process.env.AUTH_MICROSOFT_ENTRA_ID_ID &&
      process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET
  )
}

/** Local/dev only: no OAuth secrets, and not the published host. */
export function sampleSsoEnabled(): boolean {
  return !isPublishedHost() && !googleSsoConfigured() && !microsoftSsoConfigured()
}

export function ssoSecret(): string | undefined {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET
  // Published/production must set AUTH_SECRET. A random per-module value
  // would mint a different key in the route handler and the page bundle.
  if (isPublishedHost() || process.env.NODE_ENV === "production") return undefined
  return "local-dev-skyhive-fat-not-for-production"
}
