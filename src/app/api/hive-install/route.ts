import { auth } from "@/auth"
import {
  HIVE_DEB_MAX_BYTES,
  hiveDebFileName,
  isAllowedHiveSshHost,
} from "@/lib/hive-debian"
import { HiveInstallError, installHiveDebian } from "@/lib/hive-install.server"
import { isPublishedHost, isTectiveEmail } from "@/lib/sso"

export const runtime = "nodejs"
export const maxDuration = 300

export async function POST(request: Request) {
  const session = await auth()
  if (!isTectiveEmail(session?.user?.email)) {
    return Response.json({ error: "Sign in with a @tective.nl account first." }, { status: 401 })
  }

  if (isPublishedHost()) {
    return Response.json(
      {
        error:
          "The live website cannot reach the hive on your LAN. On the GCS laptop, open the local app (npm run dev) while plugged into the hive, choose the .deb, enter the tective password, and tap Install on hive.",
      },
      { status: 409 }
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return Response.json({ error: "Could not read the debian upload." }, { status: 400 })
  }

  const file = form.get("file")
  const host = String(form.get("host") ?? "")
  const ip = String(form.get("ip") ?? "")
  const password = String(form.get("password") ?? "")
  const reboot = String(form.get("reboot") ?? "1") !== "0"
  const named = hiveDebFileName(String(form.get("filename") ?? ""))

  if (!(file instanceof File)) {
    return Response.json(
      { error: "Choose the hive debian file so this app can copy it to the hive." },
      { status: 400 }
    )
  }

  const filename = named || hiveDebFileName(file.name)
  if (!filename) {
    return Response.json(
      { error: "Filename must look like hive_0.1.0-b4+26ccd98_amd64.deb" },
      { status: 400 }
    )
  }
  if (file.size <= 0 || file.size > HIVE_DEB_MAX_BYTES) {
    return Response.json(
      { error: "Debian file must be a hive package under 120 MB." },
      { status: 400 }
    )
  }
  if (!isAllowedHiveSshHost(host) && !isAllowedHiveSshHost(ip)) {
    return Response.json(
      { error: "Pick a hive from the directory, or type a .local host / hive LAN IP." },
      { status: 400 }
    )
  }

  const bytes = Buffer.from(await file.arrayBuffer())
  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const send = (payload: Record<string, string>) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`))
      }
      try {
        const usedHost = await installHiveDebian({
          hosts: [host, ip],
          password,
          filename,
          file: bytes,
          reboot,
          onLine: (line) => send({ line }),
        })
        send({ done: usedHost })
      } catch (error) {
        const message =
          error instanceof HiveInstallError
            ? error.message
            : "Install failed. Check the hive password and that this laptop is on the hive LAN."
        send({ error: message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  })
}
