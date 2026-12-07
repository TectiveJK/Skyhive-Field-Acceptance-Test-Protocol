import { auth } from "@/auth"
import { isAllowedHiveSshHost } from "@/lib/hive-debian"
import { HiveInstallError } from "@/lib/hive-install.server"
import { isPublishedHost, isTectiveEmail } from "@/lib/sso"
import { listUlogs, readUlog } from "@/lib/ulog.server"

export const runtime = "nodejs"
export const maxDuration = 120

const headers = { "cache-control": "private, no-store" }

export async function POST(request: Request) {
  const session = await auth()
  if (!isTectiveEmail(session?.user?.email)) {
    return Response.json(
      { error: "Sign in with a @tective.nl account first." },
      { status: 401, headers }
    )
  }

  if (isPublishedHost()) {
    return Response.json(
      {
        error:
          "The live website cannot reach the hive on your LAN. On the GCS laptop, open the local app (npm run dev) while plugged into the hive, then tap Download ULog. The drone can stay stored.",
      },
      { status: 409, headers }
    )
  }

  let body: {
    action?: string
    host?: string
    ip?: string
    password?: string
    source?: "hive" | "gcs"
    path?: string
  }
  try {
    body = (await request.json()) as typeof body
  } catch {
    return Response.json({ error: "Could not read that request." }, { status: 400, headers })
  }

  const hosts = [body.host ?? "", body.ip ?? ""]
  const password = String(body.password ?? "")
  const action = body.action === "download" ? "download" : "list"

  if (action === "list") {
    try {
      const files = await listUlogs({ hosts, password })
      return Response.json({ files }, { headers })
    } catch (error) {
      const message =
        error instanceof HiveInstallError
          ? error.message
          : "Could not list ULogs. Plug the GCS laptop into the hive LAN."
      return Response.json({ error: message }, { status: 400, headers })
    }
  }

  if (body.source !== "hive" && body.source !== "gcs") {
    return Response.json({ error: "Pick a ULog from the list." }, { status: 400, headers })
  }
  if (body.source === "hive" && !hosts.some((host) => isAllowedHiveSshHost(host))) {
    return Response.json(
      { error: "Pick this hive, or enter a .local host / hive LAN IP." },
      { status: 400, headers }
    )
  }

  try {
    const file = await readUlog({
      hosts,
      password,
      source: body.source,
      path: String(body.path ?? ""),
    })
    return new Response(new Uint8Array(file.bytes), {
      headers: {
        ...headers,
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename="${file.name}"`,
      },
    })
  } catch (error) {
    const message =
      error instanceof HiveInstallError
        ? error.message
        : "Could not copy that ULog. Leave the drone stored and try from the GCS laptop on the hive LAN."
    return Response.json({ error: message }, { status: 400, headers })
  }
}
