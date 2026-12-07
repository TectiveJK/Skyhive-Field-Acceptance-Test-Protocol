import { writeFileSync } from "node:fs"
import { createSession } from "../src/lib/session"
import { buildReportPdf } from "../src/lib/report-pdf"

// 8×8 JPEG so the PDF embed path does not depend on a browser canvas.
const JPEG =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAIAAgDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAUH/8QAIRAAAQQCAgMBAAAAAAAAAAAAAQIDBBEABQYSIRMiQVH/xAAVAQEBAAAAAAAAAAAAAAAAAAADBP/EABoRAAICAwAAAAAAAAAAAAAAAAABAhEhMTL/2gAMAwEAAhEDEQA/AJq2y3S1qKkKUpQlJ7nOMfpjGKq7l3c5qUlKUpSkp9nP/9k="

const session = createSession()
session.hiveSerial = "HIVE-PDF-PHOTO"
session.tests["DRN-01"] = {
  ...session.tests["DRN-01"],
  status: "pass",
  notes: "Propellers match the ReFly R/L diagram",
  completedAt: new Date().toISOString(),
  photos: [
    {
      id: "photo-1",
      dataUrl: JPEG,
      capturedAt: "2026-12-07T09:00:00.000Z",
    },
  ],
}

const { doc } = buildReportPdf(session)
const bytes = Buffer.from(doc.output("arraybuffer"))
const out = "/tmp/skyhive-fat-photo-check.pdf"
writeFileSync(out, bytes)

const latin = bytes.toString("latin1")
if (!latin.includes("Evidence photos")) {
  throw new Error("PDF is missing the Evidence photos heading")
}
if (!latin.includes("DRN-01")) {
  throw new Error("PDF is missing DRN-01")
}
if (!latin.includes("JFIF") && !latin.includes("/DCTDecode")) {
  throw new Error("PDF does not contain an embedded JPEG")
}

console.log(`pdf photos: embedded JPEG in ${out} (${bytes.length} bytes)`)
