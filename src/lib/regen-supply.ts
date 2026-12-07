import type { RegenSupplyState } from "./types"

export function emptyRegenSupply(): RegenSupplyState {
  return {
    hivePoweredDirect: false,
    gensetChargedNoDiesel: false,
    hivePoweredDirectAt: null,
    gensetChargedNoDieselAt: null,
  }
}

export function regenSupplyComplete(supply: RegenSupplyState | undefined) {
  return Boolean(supply?.hivePoweredDirect && supply?.gensetChargedNoDiesel)
}
