import { listReports } from "@/lib/reports"
import { jsonPrivate, requireOperator } from "@/lib/require-operator"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  const operator = await requireOperator()
  if (!operator.ok) return operator.response
  const reports = await listReports()
  return jsonPrivate(reports)
}
