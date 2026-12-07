import { normalizeSession } from "./session"
import type { Session } from "./types"

async function parseBody(response: Response): Promise<unknown> {
  const type = response.headers.get("content-type") || ""
  if (type.includes("application/json")) return response.json()
  return null
}

export async function fetchReports(): Promise<Session[] | { error: string }> {
  try {
    const response = await fetch("/api/reports", { cache: "no-store" })
    const body = await parseBody(response)
    if (!response.ok) {
      const error =
        body && typeof body === "object" && "error" in body
          ? String((body as { error: string }).error)
          : "Could not load the Tective archive."
      return { error }
    }
    if (!Array.isArray(body)) return { error: "Archive response was not a list." }
    return body.map((item) => normalizeSession(item as Session))
  } catch {
    return { error: "Could not reach the Tective archive." }
  }
}

export async function fetchReport(id: string): Promise<Session | null> {
  try {
    const response = await fetch(`/api/reports/${id}`, { cache: "no-store" })
    if (!response.ok) return null
    const body = await parseBody(response)
    if (!body || typeof body !== "object") return null
    return normalizeSession(body as Session)
  } catch {
    return null
  }
}

export async function pushReport(session: Session): Promise<boolean> {
  try {
    const response = await fetch(`/api/reports/${session.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(session),
    })
    return response.ok
  } catch {
    return false
  }
}

export async function dropReport(id: string): Promise<boolean> {
  try {
    const response = await fetch(`/api/reports/${id}`, { method: "DELETE" })
    return response.ok || response.status === 404
  } catch {
    return false
  }
}

export function mergeReports(local: Session[], remote: Session[]) {
  const map = new Map<string, Session>()
  const toUpload: Session[] = []
  for (const item of remote) map.set(item.id, item)
  for (const item of local) {
    const current = map.get(item.id)
    if (!current) {
      map.set(item.id, item)
      toUpload.push(item)
      continue
    }
    if (new Date(item.updatedAt).getTime() > new Date(current.updatedAt).getTime()) {
      map.set(item.id, item)
      toUpload.push(item)
    }
  }
  const sessions = [...map.values()].sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )
  return { sessions, toUpload }
}
