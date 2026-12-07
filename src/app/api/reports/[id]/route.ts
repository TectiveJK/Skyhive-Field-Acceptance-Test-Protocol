import { deleteReport, getReport, saveReport } from "@/lib/reports"
import { jsonPrivate, requireOperator } from "@/lib/require-operator"
import { isReportId } from "@/lib/session"
import type { Session } from "@/lib/types"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const operator = await requireOperator()
  if (!operator.ok) return operator.response
  const { id } = await params
  const report = await getReport(id)
  if (!report) return jsonPrivate({ error: "Report not found." }, 404)
  return jsonPrivate(report)
}

export async function PUT(request: Request, { params }: Params) {
  const operator = await requireOperator()
  if (!operator.ok) return operator.response
  const { id } = await params
  if (!isReportId(id)) return jsonPrivate({ error: "Invalid report id." }, 400)
  let body: Session
  try {
    body = (await request.json()) as Session
  } catch {
    return jsonPrivate({ error: "Report body must be JSON." }, 400)
  }
  if (!body || body.id !== id) {
    return jsonPrivate({ error: "Report id does not match." }, 400)
  }
  try {
    await saveReport(body, operator.email)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not save the report."
    return jsonPrivate({ error: message }, 400)
  }
  return jsonPrivate({ ok: true })
}

export async function DELETE(_request: Request, { params }: Params) {
  const operator = await requireOperator()
  if (!operator.ok) return operator.response
  const { id } = await params
  const removed = await deleteReport(id)
  if (!removed) return jsonPrivate({ error: "Report not found." }, 404)
  return jsonPrivate({ ok: true })
}
