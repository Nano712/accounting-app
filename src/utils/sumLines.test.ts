import { describe, it, expect } from "vitest"
import { sumLines } from "./sumLines"
import type { AccountTitle } from "@/data/AccountTitle"
import type { JournalLine } from "@/data/JournalEntry"

const line = (account: AccountTitle | null, amount: number): JournalLine => ({
  account,
  amount,
})

// テスト用の勘定科目
const cash: AccountTitle = {
  id: 1,
  code: "100",
  name: "現金",
  category: "asset",
}
const bank: AccountTitle = {
  id: 2,
  code: "101",
  name: "普通預金",
  category: "asset",
}

describe("sumLines", () => {
  it("指定した科目の金額だけを合計する", () => {
    const lines = [line(cash, 1000), line(bank, 500), line(cash, 300)]
    expect(sumLines(lines, "100")).toBe(1300)
  })

  it("一致する科目がなければ0になる", () => {
    const lines = [line(cash, 1000)]
    expect(sumLines(lines, "101")).toBe(0)
  })

  it("明細が空なら0になる", () => {
    const lines: JournalLine[] = []
    expect(sumLines(lines, "100")).toBe(0)
  })

  it("コードが null なら、全部の明細を合計する", () => {
    const lines = [line(cash, 1000), line(bank, 500), line(cash, 300)]
    expect(sumLines(lines, null)).toBe(1800)
  })

  it("科目のない明細が混ざっていても、エラーにならず合計できる", () => {
    const lines = [line(cash, 1000), line(null, 0)]
    expect(sumLines(lines, "100")).toBe(1000)
  })

  it("マイナスの金額も合算される", () => {
    const lines = [line(cash, 1000), line(cash, -300)]
    expect(sumLines(lines, "100")).toBe(700)
  })
})
