import { sql } from "@/lib/db"
import { isReportId, normalizeSession } from "@/lib/session"
import type { Session } from "@/lib/types"

const MAX_PAYLOAD_BYTES = 12 * 1024 * 1024

type ReportRow = {
  payload: Session | string
}

export async function listReports(): Promise<Session[]> {
  const rows = await sql<ReportRow>(
    "select payload from reports order by updated_at desc"
  )
  return rows.map((row) => normalizeSession(parsePayload(row.payload)))
}

export async function getReport(id: string): Promise<Session | null> {
  if (!isReportId(id)) return null
  const rows = await sql<ReportRow>("select payload from reports where id = $1", [
    id,
  ])
  const payload = rows[0]?.payload
  return payload ? normalizeSession(parsePayload(payload)) : null
}

export async function saveReport(session: Session, savedBy: string): Promise<void> {
  const record = normalizeSession({ ...session, savedBy })
  if (!isReportId(record.id)) {
    throw new Error("Invalid report id")
  }
  const payload = JSON.stringify(record)
  if (Buffer.byteLength(payload, "utf8") > MAX_PAYLOAD_BYTES) {
    throw new Error("Report is too large to store. Remove photos and try again.")
  }
  await sql(
    `insert into reports (
       id, hive_serial, test_date, location, engineer, saved_by, created_at, updated_at, payload
     ) values ($1, $2, $3, $4, $5, $6, $7::timestamptz, $8::timestamptz, $9::jsonb)
     on conflict (id) do update set
       hive_serial = excluded.hive_serial,
       test_date = excluded.test_date,
       location = excluded.location,
       engineer = excluded.engineer,
       saved_by = excluded.saved_by,
       updated_at = excluded.updated_at,
       payload = excluded.payload`,
    [
      record.id,
      record.hiveSerial,
      record.testDate,
      record.location,
      record.engineer,
      savedBy,
      record.createdAt,
      record.updatedAt,
      record,
    ]
  )
}

export async function deleteReport(id: string): Promise<boolean> {
  if (!isReportId(id)) return false
  const rows = await sql<{ id: string }>(
    "delete from reports where id = $1 returning id",
    [id]
  )
  return rows.length > 0
}

function parsePayload(payload: Session | string): Session {
  return typeof payload === "string" ? (JSON.parse(payload) as Session) : payload
}
