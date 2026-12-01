import { describe, it, expect } from "vitest"
import type { AccountTitle } from "@/data/AccountTitle"
import { createCarryOverEntries } from "./createCarryOverEntries"
import type { JournalEntry, JournalLine } from "@/data/JournalEntry"
import { sumLines } from "./sumLines"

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
const capital: AccountTitle = {
  id: 5,
  code: "300",
  name: "元入金",
  category: "equity",
}
const payable: AccountTitle = {
  id: 4,
  code: "440",
  name: "買掛金",
  category: "liability",
}
const sales: AccountTitle = {
  id: 8,
  code: "700",
  name: "売上高",
  category: "revenue",
}

const line = (account: AccountTitle, amount: number): JournalLine => ({
  account,
  amount,
})

const entry = (
  debitLines: JournalLine[],
  creditLines: JournalLine[],
): JournalEntry => ({
  id: 1,
  date: new Date(2026, 5, 1),
  debitLines,
  creditLines,
})

const nextYear = 2027
const startMonth = 4

describe("createCarryOverEntries", () => {
  it("資産は、借方に資産・貸方に元入金で繰り越す", () => {
    const result = createCarryOverEntries(
      [entry([line(cash, 1000)], [line(sales, 1000)])],
      nextYear,
      startMonth,
    )

    expect(result).toHaveLength(1)
    expect(result[0].debitLines).toEqual([
      { account: cash, subAccount: "", amount: 1000 },
    ])
    expect(result[0].creditLines).toEqual([
      { account: capital, subAccount: "", amount: 1000 },
    ])
  })

  it("負債は、借方に元入金・貸方に負債で繰り越す", () => {
    const result = createCarryOverEntries(
      [entry([line(cash, 500)], [line(payable, 500)])],
      nextYear,
      startMonth,
    )

    expect(result).toHaveLength(2)
    expect(result[0].debitLines).toEqual([
      { account: cash, subAccount: "", amount: 500 },
    ])
    expect(result[0].creditLines).toEqual([
      { account: capital, subAccount: "", amount: 500 },
    ])
    expect(result[1].debitLines).toEqual([
      { account: capital, subAccount: "", amount: 500 },
    ])
    expect(result[1].creditLines).toEqual([
      { account: payable, subAccount: "", amount: 500 },
    ])
  })

  it("残高0の科目は繰り越さない", () => {
    const result = createCarryOverEntries(
      [
        entry(
          [line(cash, 1000), line(bank, 1000)],
          [line(bank, 1000), line(cash, 1000)],
        ),
      ],
      nextYear,
      startMonth,
    )

    expect(result).toHaveLength(0)
  })

  it("日付は翌年度の期首日、印と摘要が付く", () => {
    const result = createCarryOverEntries(
      [entry([line(cash, 1000)], [line(sales, 1000)])],
      nextYear,
      startMonth,
    )

    expect(result[0].date).toEqual(new Date(nextYear, startMonth - 1, 1))
    expect(result[0].isCarryOver).toBe(true)
    expect(result[0].description).toBe("前期繰越")
  })

  it("元入金の合計が、資産 - 負債になる", () => {
    const result = createCarryOverEntries(
      [entry([line(cash, 1500)], [line(sales, 1000), line(payable, 500)])],
      nextYear,
      startMonth,
    )

    let capitalTotal = 0
    for (const e of result) {
      capitalTotal += sumLines(e.creditLines, "300")
      capitalTotal -= sumLines(e.debitLines, "300")
    }

    expect(capitalTotal).toBe(1000)
  })
})
