import { create } from "zustand"

type FiscalYear = {
  fiscalYear: number
  startMonth: number
  years: number[]
  setFiscalYear: (fiscalYear: number) => void
  setStartMonth: (startMonth: number) => void
  addYear: (year: number) => void
  restoreSettings: (
    fiscalYear: number,
    startMonth: number,
    years: number[],
  ) => void
}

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

const initialFiscalYear = Number(localStorage.getItem("fiscalYear") ?? "2026")

export const useYearStore = create<FiscalYear>((set, get) => ({
  fiscalYear: initialFiscalYear,
  startMonth: Number(localStorage.getItem("startMonth") ?? "1"),
  years: loadYears(initialFiscalYear),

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
