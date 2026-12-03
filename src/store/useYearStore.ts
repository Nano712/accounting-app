import { create } from "zustand"

type FiscalYear = {
  fiscalYear: number
  startMonth: number
  years: number[]
  hydrated: boolean
  hydrate: () => void
  setFiscalYear: (fiscalYear: number) => void
  setStartMonth: (startMonth: number) => void
  addYear: (year: number) => void
  restoreSettings: (
    fiscalYear: number,
    startMonth: number,
    years: number[],
  ) => void
}

const DEFAULT_FISCAL_YEAR = 2026
const DEFAULT_START_MONTH = 1

const sortUnique = (years: number[]) =>
  [...new Set(years)].sort((a, b) => a - b)

const loadYears = (fiscalYear: number): number[] => {
  try {
    const saved = JSON.parse(localStorage.getItem("years") ?? "[]")
    if (Array.isArray(saved) && saved.every(Number.isInteger)) {
      return sortUnique([...saved, fiscalYear])
    }
  } catch {
    // 壊れていたら初期値に戻す
  }
  return [fiscalYear]
}

const saveYears = (years: number[]) => {
  localStorage.setItem("years", JSON.stringify(years))
}

export const useYearStore = create<FiscalYear>((set, get) => ({
  fiscalYear: DEFAULT_FISCAL_YEAR,
  startMonth: DEFAULT_START_MONTH,
  years: [DEFAULT_FISCAL_YEAR],
  hydrated: false,

  hydrate: () => {
    const fiscalYear = Number(
      localStorage.getItem("fiscalYear") ?? DEFAULT_FISCAL_YEAR,
    )
    const startMonth = Number(
      localStorage.getItem("startMonth") ?? DEFAULT_START_MONTH,
    )
    set({
      fiscalYear,
      startMonth,
      years: loadYears(fiscalYear),
      hydrated: true,
    })
  },

  setFiscalYear: (fiscalYear) => {
    localStorage.setItem("fiscalYear", String(fiscalYear))
    set({ fiscalYear })
  },

  setStartMonth: (startMonth) => {
    localStorage.setItem("startMonth", String(startMonth))
    set({ startMonth })
  },

  addYear: (year) => {
    const years = sortUnique([...get().years, year])
    saveYears(years)
    set({ years })
  },

  restoreSettings: (fiscalYear, startMonth, years) => {
    const nextYears = sortUnique([...years, fiscalYear])
    localStorage.setItem("fiscalYear", String(fiscalYear))
    localStorage.setItem("startMonth", String(startMonth))
    saveYears(nextYears)
    set({ fiscalYear, startMonth, years: nextYears })
  },
}))
