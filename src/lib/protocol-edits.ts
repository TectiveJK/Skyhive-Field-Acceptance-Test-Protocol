import type { TestCopyOverride, TestDef } from "./types"

const KEY = "skyhive-fat-protocol-copy-v1"

export type ProtocolEdits = Record<string, TestCopyOverride>

export function loadProtocolEdits(): ProtocolEdits {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ProtocolEdits
    if (!parsed || typeof parsed !== "object") return {}
    return parsed
  } catch {
    return {}
  }
}

export function saveProtocolEdits(edits: ProtocolEdits) {
  window.localStorage.setItem(KEY, JSON.stringify(edits))
}

export function resolveTest(test: TestDef, edits: ProtocolEdits): TestDef {
  const override = edits[test.id]
  if (!override) return test
  return {
    ...test,
    why: override.why ?? test.why,
    description: override.description ?? test.description,
    operatorDoes: override.operatorDoes?.length ? override.operatorDoes : test.operatorDoes,
    procedure: override.procedure?.length ? override.procedure : test.procedure,
    expectedResult: override.expectedResult ?? test.expectedResult,
  }
}

export function linesToList(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
}
