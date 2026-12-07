import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"
import { applyAcceptanceGate, canAccept, progress } from "./session"
import { TESTS } from "./tests"
import type { Session, TestPhoto } from "./types"

const NAVY: [number, number, number] = [14, 42, 67]
const MUTED: [number, number, number] = [80, 90, 100]
const MARGIN = 16

function pdfFileName(session: Session) {
  const serial = session.hiveSerial.trim().replace(/[^\w.-]+/g, "-") || "unserialised"
  return `skyhive-fat-${serial}-${session.testDate || "undated"}.pdf`
}

function notesFor(session: Session, testId: string) {
  const result = session.tests[testId]
  const gnss =
    testId === "GNSS-01"
      ? (session.gnssDenied ?? [])
          .map(
            (flight, index) =>
              `F${index + 1} ${flight.droneId || "—"} ${flight.result ?? "open"} ${flight.ulog || ""}`
          )
          .join("; ")
      : ""
  return [
    result?.evidence,
    result?.notes,
    gnss,
    result?.photos?.length
      ? `${result.photos.length} photo${result.photos.length === 1 ? "" : "s"}`
      : "",
  ]
    .filter(Boolean)
    .join(" — ")
}

function nextY(doc: jsPDF, y: number, needed: number) {
  const pageHeight = doc.internal.pageSize.getHeight()
  if (y + needed > pageHeight - MARGIN) {
    doc.addPage()
    return MARGIN + 4
  }
  return y
}

function photoFormat(dataUrl: string): "JPEG" | "PNG" {
  return dataUrl.startsWith("data:image/png") ? "PNG" : "JPEG"
}

function testsWithPhotos(session: Session) {
  return TESTS.map((test) => ({
    test,
    photos: session.tests[test.id]?.photos ?? [],
  })).filter((row) => row.photos.length > 0)
}

function addPhotoBlock(
  doc: jsPDF,
  photo: TestPhoto,
  x: number,
  y: number,
  maxWidth: number,
  maxHeight: number
): number {
  try {
    const props = doc.getImageProperties(photo.dataUrl)
    const ratio = props.width / Math.max(props.height, 1)
    let width = maxWidth
    let height = width / ratio
    if (height > maxHeight) {
      height = maxHeight
      width = height * ratio
    }
    doc.addImage(
      photo.dataUrl,
      photoFormat(photo.dataUrl),
      x,
      y,
      width,
      height,
      undefined,
      "FAST"
    )
    return height
  } catch {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(8)
    doc.setTextColor(...MUTED)
    doc.text("Photo could not be embedded", x, y + 5)
    return 8
  }
}

function addEvidencePhotos(doc: jsPDF, session: Session, startY: number): number {
  const rows = testsWithPhotos(session)
  if (rows.length === 0) return startY

  const pageWidth = doc.internal.pageSize.getWidth()
  const contentWidth = pageWidth - MARGIN * 2
  const gap = 4
  const colWidth = (contentWidth - gap) / 2
  const maxHeight = 52
  const caption = 6

  let y = nextY(doc, startY, 14)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(12)
  doc.setTextColor(...NAVY)
  doc.text("Evidence photos", MARGIN, y)
  y += 8

  for (const row of rows) {
    y = nextY(doc, y, maxHeight + caption + 10)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10)
    doc.setTextColor(...NAVY)
    const heading = doc.splitTextToSize(
      `${row.test.id}  ·  ${row.test.title}`,
      contentWidth
    )
    doc.text(heading, MARGIN, y)
    y += heading.length * 5 + 2

    let col = 0
    let rowHeight = 0
    row.photos.forEach((photo, index) => {
      if (col === 0) {
        y = nextY(doc, y, maxHeight + caption + 4)
        rowHeight = 0
      }
      const x = MARGIN + col * (colWidth + gap)
      const height = addPhotoBlock(doc, photo, x, y, colWidth, maxHeight)
      doc.setFont("helvetica", "normal")
      doc.setFontSize(8)
      doc.setTextColor(...MUTED)
      const when = photo.capturedAt?.slice(0, 10)
      doc.text(
        `Photo ${index + 1}${when ? `  ·  ${when}` : ""}`,
        x,
        y + height + 4
      )
      rowHeight = Math.max(rowHeight, height + caption)
      col += 1
      if (col === 2) {
        y += rowHeight + 3
        col = 0
      }
    })
    if (col === 1) y += rowHeight + 3
    y += 4
  }

  return y
}

function savePdfFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = name
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

export function buildReportPdf(raw: Session) {
  const session = applyAcceptanceGate(raw)
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" })
  const pageWidth = doc.internal.pageSize.getWidth()
  const stats = progress(session)
  let y = 18

  doc.setTextColor(...NAVY)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(9)
  doc.text("TECTIVE  ·  SKYHIVE FIELD ACCEPTANCE", MARGIN, y)
  y += 8

  doc.setFont("helvetica", "bold")
  doc.setFontSize(18)
  doc.text(session.hiveSerial.trim() || "Unserialised hive", MARGIN, y)
  y += 8

  doc.setFont("helvetica", "normal")
  doc.setFontSize(10)
  doc.setTextColor(...MUTED)
  const meta = [
    session.testDate || "—",
    session.location || "—",
    session.engineer || "—",
    `Hive IP: ${session.hiveIp || "—"}`,
    `ReGen IP: ${session.regenIp || "—"}`,
    session.hiveUi?.calibrated ? "Calibrated · all green" : "Not calibrated",
    session.regenSupply?.hivePoweredDirect && session.regenSupply?.gensetChargedNoDiesel
      ? "ReGen supply: hive power + genset charge (no diesel)"
      : "ReGen supply checks incomplete",
  ].join("   ·   ")
  const metaLines = doc.splitTextToSize(meta, pageWidth - MARGIN * 2)
  doc.text(metaLines, MARGIN, y)
  y += metaLines.length * 5 + 4

  doc.setTextColor(...NAVY)
  doc.setFontSize(11)
  doc.text(
    `${stats.passed} pass  ·  ${stats.failed} fail  ·  ${stats.blocked} blocked  ·  ${stats.na} N/A  ·  ${stats.remaining} open`,
    MARGIN,
    y
  )
  y += 6
  const disposition = session.signoff.disposition ?? "not set"
  doc.text(
    canAccept(session)
      ? `Disposition: ${disposition}`
      : `Disposition: ${disposition}  ·  final acceptance blocked`,
    MARGIN,
    y
  )
  y += 8

  doc.setFontSize(10)
  doc.text(`Software: ${session.skyCommandBuild || "—"}`, MARGIN, y)
  y += 5
  doc.text(`Hive debian: ${session.hiveDebPackage || "—"}`, MARGIN, y)
  y += 5
  doc.text(`Firmware: ${session.droneFirmware || "—"}`, MARGIN, y)
  y += 5
  doc.text(`Weather: ${session.weather || "—"}`, MARGIN, y)
  y += 8

  let tableEnd = y
  autoTable(doc, {
    startY: y,
    head: [["ID", "Title", "Result", "Notes"]],
    body: TESTS.map((test) => [
      test.id,
      test.title,
      (session.tests[test.id]?.status ?? "open").toUpperCase(),
      notesFor(session, test.id),
    ]),
    styles: { fontSize: 8, cellPadding: 2, textColor: NAVY, overflow: "linebreak" },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
    columnStyles: {
      0: { cellWidth: 22, font: "courier" },
      1: { cellWidth: 58 },
      2: { cellWidth: 22 },
    },
    margin: { left: MARGIN, right: MARGIN },
    didDrawPage: (data) => {
      tableEnd = data.cursor?.y ?? tableEnd
    },
  })

  y = tableEnd + 10

  const gnssFlights = session.gnssDenied ?? []
  if (gnssFlights.some((flight) => flight.droneId.trim() || flight.result)) {
    y = nextY(doc, y, 12)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(11)
    doc.setTextColor(...NAVY)
    doc.text("GNSS-01 flights", MARGIN, y)
    y += 4
    autoTable(doc, {
      startY: y,
      head: [["#", "Drone", "Battery", "GNSS", "ULog", "Mission", "Return", "Land", "Result"]],
      body: gnssFlights.map((flight, index) => [
        String(index + 1),
        flight.droneId || "—",
        flight.batteryId || "—",
        flight.gnssStatus || "—",
        flight.ulog || "—",
        flight.missionComplete ? "yes" : "no",
        flight.returnToHive ? "yes" : "no",
        flight.landingSuccess ? "yes" : "no",
        (flight.result ?? "open").toUpperCase(),
      ]),
      styles: { fontSize: 8, cellPadding: 2, textColor: NAVY },
      headStyles: { fillColor: NAVY, textColor: 255, fontStyle: "bold" },
      margin: { left: MARGIN, right: MARGIN },
      didDrawPage: (data) => {
        tableEnd = data.cursor?.y ?? tableEnd
      },
    })
    y = tableEnd + 10
  }

  if (session.signoff.defects.trim()) {
    const defectLines = doc.splitTextToSize(
      `Defects: ${session.signoff.defects.trim()}`,
      pageWidth - MARGIN * 2
    )
    y = nextY(doc, y, defectLines.length * 5 + 4)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    doc.setTextColor(...NAVY)
    doc.text(defectLines, MARGIN, y)
    y += defectLines.length * 5 + 6
  }

  y = addEvidencePhotos(doc, session, y + 4)

  y = nextY(doc, y, 14)
  doc.setFontSize(10)
  doc.setTextColor(...NAVY)
  doc.text(
    `Engineer: ${session.signoff.engineerName || "—"}  ·  ${session.signoff.engineerDate || "—"}`,
    MARGIN,
    y
  )
  y += 6
  doc.text(
    `Approval: ${session.signoff.approverName || "—"}  ·  ${session.signoff.approverDate || "—"}`,
    MARGIN,
    y
  )

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page)
    doc.setFontSize(8)
    doc.setTextColor(...MUTED)
    doc.text(
      `Page ${page} of ${pages}`,
      pageWidth - MARGIN,
      doc.internal.pageSize.getHeight() - 8,
      { align: "right" }
    )
  }

  return { doc, session }
}

export async function exportReportPdf(raw: Session) {
  const { doc, session } = buildReportPdf(raw)
  savePdfFile(doc.output("blob"), pdfFileName(session))
}
