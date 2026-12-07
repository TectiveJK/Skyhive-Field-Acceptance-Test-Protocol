export const ULOG_MAX_BYTES = 80 * 1024 * 1024

export function isUlogName(raw: string) {
  const base = raw.trim().replace(/^.*[/\\]/, "")
  return /^[A-Za-z0-9][A-Za-z0-9._+-]*\.ul(og|g)$/i.test(base)
}

export function ulogFileName(raw: string): string | null {
  const base = raw.trim().replace(/^.*[/\\]/, "")
  if (!base || base.includes("..")) return null
  if (!isUlogName(base)) return null
  return base
}
