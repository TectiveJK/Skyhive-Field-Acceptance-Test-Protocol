export const HIVE_FAMILIES = ["IBB", "Skyfence", "Agri"] as const

export type HiveFamily = (typeof HIVE_FAMILIES)[number]

export interface HiveDirectoryEntry {
  family: HiveFamily
  name: string
  boardcom: string
  spoiler: string
  silvus: string
  genset: string
}

/** Boardcom addresses from Networking Convention Overview (IBB / Skyfence / Agri). */
export const HIVE_DIRECTORY: HiveDirectoryEntry[] = [
  {
    family: "IBB",
    name: "Skyhive-ibb-001",
    boardcom: "10.0.2.1",
    spoiler: "10.0.2.2",
    silvus: "10.0.2.3",
    genset: "10.0.2.4",
  },
  {
    family: "IBB",
    name: "Skyhive-ibb-002",
    boardcom: "10.0.2.11",
    spoiler: "10.0.2.12",
    silvus: "10.0.2.13",
    genset: "10.0.2.14",
  },
  {
    family: "IBB",
    name: "Skyhive-ibb-003",
    boardcom: "10.0.2.21",
    spoiler: "10.0.2.22",
    silvus: "10.0.2.23",
    genset: "10.0.2.24",
  },
  {
    family: "IBB",
    name: "Skyhive-ibb-004",
    boardcom: "10.0.2.31",
    spoiler: "10.0.2.32",
    silvus: "10.0.2.33",
    genset: "10.0.2.34",
  },
  {
    family: "IBB",
    name: "Skyhive-ibb-005",
    boardcom: "10.0.2.41",
    spoiler: "10.0.2.42",
    silvus: "10.0.2.43",
    genset: "10.0.2.44",
  },
  {
    family: "IBB",
    name: "Skyhive-ibb-006",
    boardcom: "10.0.2.51",
    spoiler: "10.0.2.52",
    silvus: "10.0.2.53",
    genset: "10.0.2.54",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-001",
    boardcom: "10.0.2.1",
    spoiler: "10.0.2.2",
    silvus: "10.0.2.3",
    genset: "10.0.2.4",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-002",
    boardcom: "10.0.2.11",
    spoiler: "10.0.2.12",
    silvus: "10.0.2.13",
    genset: "10.0.2.14",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-003",
    boardcom: "10.0.2.21",
    spoiler: "10.0.2.22",
    silvus: "10.0.2.23",
    genset: "10.0.2.24",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-004",
    boardcom: "10.0.2.31",
    spoiler: "10.0.2.32",
    silvus: "10.0.2.33",
    genset: "10.0.2.34",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-005",
    boardcom: "10.0.2.41",
    spoiler: "10.0.2.42",
    silvus: "10.0.2.43",
    genset: "10.0.2.44",
  },
  {
    family: "Skyfence",
    name: "Skyhive-sf-006",
    boardcom: "10.0.2.51",
    spoiler: "10.0.2.52",
    silvus: "10.0.2.53",
    genset: "10.0.2.54",
  },
  {
    family: "Agri",
    name: "Skyhive-007",
    boardcom: "10.0.111.61",
    spoiler: "10.0.111.62",
    silvus: "10.0.111.63",
    genset: "",
  },
]

export function compactToken(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "")
}

export function familyFromSerial(serial: string): HiveFamily | null {
  const token = compactToken(serial)
  if (!token) return null
  if (token.includes("ibb")) return "IBB"
  if (token.includes("sf") || token.includes("skyfence")) return "Skyfence"
  if (token.includes("agri")) return "Agri"
  return null
}

export function entryMatchesSerial(entry: HiveDirectoryEntry, serial: string) {
  const serialToken = compactToken(serial)
  if (!serialToken) return false
  const nameToken = compactToken(entry.name)
  if (nameToken.includes(serialToken) || serialToken.includes(nameToken)) return true
  const digits = serialToken.match(/\d{3,}/g) ?? []
  return digits.some((d) => nameToken.endsWith(d) || nameToken.includes(d))
}

export function filterHiveDirectory(
  family: HiveFamily,
  query: string
): HiveDirectoryEntry[] {
  const q = query.trim().toLowerCase()
  return HIVE_DIRECTORY.filter((entry) => {
    if (entry.family !== family) return false
    if (!q) return true
    return (
      entry.name.toLowerCase().includes(q) ||
      entry.boardcom.includes(q) ||
      compactToken(entry.name).includes(compactToken(q))
    )
  })
}
