export const ALLOWED_EMAIL_DOMAIN = "tective.nl"
export const PUBLISHED_APP_ORIGIN = "https://skyhive-field-acceptance.apps.grok.bot"

export function applyAuthEnv() {
  process.env.AUTH_TRUST_HOST = "true"
  if (isPublishedHost()) {
    process.env.AUTH_URL = PUBLISHED_APP_ORIGIN
  } else if (!process.env.AUTH_URL) {
    process.env.AUTH_URL = "http://127.0.0.1:4317"
  }
}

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

/** Local `next dev` only, and only when Google OAuth is not configured. */
export function sampleSsoEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    !isPublishedHost() &&
    !googleSsoConfigured()
  )
}

export function ssoSecret(): string | undefined {
  return process.env.AUTH_SECRET
}

applyAuthEnv()
