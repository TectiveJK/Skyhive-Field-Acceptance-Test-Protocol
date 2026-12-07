import { auth } from "@/auth"
import { isTectiveEmail } from "@/lib/sso"

const headers = { "cache-control": "private, no-store" }

export async function requireOperator() {
  const session = await auth()
  const email = session?.user?.email
  if (!isTectiveEmail(email) || !email) {
    return {
      ok: false as const,
      response: Response.json(
        { error: "Sign in with a @tective.nl account." },
        { status: 401, headers }
      ),
    }
  }
  return { ok: true as const, email }
}

export function jsonPrivate(data: unknown, status = 200) {
  return Response.json(data, { status, headers })
}
