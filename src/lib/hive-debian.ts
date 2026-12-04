export const HIVE_SSH_USER = "tective"
export const HIVE_DEPLOY_DIR = "/home/tective/deploy"
export const HIVE_DEB_LOCAL_DIR = "Downloads/Hive"
export const HIVE_DEB_MAX_BYTES = 120 * 1024 * 1024

const DEB_NAME = /^hive_[A-Za-z0-9][A-Za-z0-9.+_-]*\.deb$/
const HOST_NAME = /^[a-z0-9][a-z0-9.-]*[a-z0-9]$/
const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/

export function hiveDebFileName(raw: string): string | null {
  const base = raw.trim().replace(/^.*[/\\]/, "")
  if (!base || base.includes("..")) return null
  if (!DEB_NAME.test(base)) return null
  return base
}

export function hiveSshHost(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase()
  if (!trimmed || trimmed.includes("..") || trimmed.includes("/")) return null
  if (IPV4.test(trimmed)) {
    const parts = trimmed.split(".").map(Number)
    if (parts.every((part) => part >= 0 && part <= 255)) return trimmed
    return null
  }
  if (!HOST_NAME.test(trimmed)) return null
  return trimmed
}

/** Only hive LAN names (.local) and RFC1918 addresses. Never a public host. */
export function isAllowedHiveSshHost(raw: string): boolean {
  const host = hiveSshHost(raw)
  if (!host) return false
  if (host.endsWith(".local")) return true
  if (!IPV4.test(host)) return false
  const [a, b] = host.split(".").map(Number)
  if (a === 10) return true
  if (a === 192 && b === 168) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  return false
}

export function hiveAptInstallCommand(deb: string): string {
  return `cd ${HIVE_DEPLOY_DIR} && sudo -S -p "" DEBIAN_FRONTEND=noninteractive apt-get install -y ./${deb}`
}

export function hiveRebootCommand(): string {
  return `sudo -S -p "" reboot`
}

export function hiveUpdateCommands(deb: string, host: string): string[] {
  return [
    `scp ${HIVE_DEB_LOCAL_DIR}/${deb} ${HIVE_SSH_USER}@${host}:${HIVE_DEPLOY_DIR}`,
    `ssh ${HIVE_SSH_USER}@${host}`,
    "cd deploy/",
    `sudo apt install ./${deb}`,
  ]
}

export function hiveUpdateScript(deb: string, host: string): string {
  return [
    "#!/usr/bin/env bash",
    "set -euo pipefail",
    `DEB=${shellSingleQuote(deb)}`,
    `HOST=${shellSingleQuote(host)}`,
    `USER=${shellSingleQuote(HIVE_SSH_USER)}`,
    `SRC="$HOME/${HIVE_DEB_LOCAL_DIR}/$DEB"`,
    `DEST=${shellSingleQuote(HIVE_DEPLOY_DIR)}`,
    "",
    'if [[ ! -f "$SRC" ]]; then',
    '  echo "Debian file not found: $SRC" >&2',
    `  echo "Put $DEB in $HOME/${HIVE_DEB_LOCAL_DIR} and run this again." >&2`,
    "  exit 1",
    "fi",
    "",
    'echo "scp $SRC $USER@$HOST:$DEST"',
    'scp "$SRC" "$USER@$HOST:$DEST/"',
    'echo "ssh $USER@$HOST"',
    'ssh -t "$USER@$HOST" "cd deploy && sudo apt install ./$DEB"',
    "",
  ].join("\n")
}

export function hiveUpdateScriptFileName(deb: string): string {
  const stem = deb.replace(/\.deb$/i, "").replace(/[^\w.-]+/g, "-")
  return `update-${stem}.sh`
}

function shellSingleQuote(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}
