import { describe, it, expect } from "vitest"
import { buildJournalEntry } from "./buildJournalEntry"
import type { FormRow } from "@/hooks/useJournalForm"
import type { AccountTitle } from "@/data/AccountTitle"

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

// 何も入っていない行
const emptyRow: FormRow = {
  debitAccount: null,
  debitSubAccount: "",
  debitAmount: 0,
  creditAccount: null,
  creditSubAccount: "",
  creditAmount: 0,
}

// 一部だけ入った行を作る
const row = (values: Partial<FormRow>): FormRow => ({ ...emptyRow, ...values })

const date = new Date(2026, 0, 1)

describe("buildJournalEntry", () => {
  it("1行だけの仕訳は、借方・貸方が1件ずつになる", () => {
    const result = buildJournalEntry({
      date,
      description: "",
      rows: [
        row({
          debitAccount: cash,
          debitAmount: 1000,
          creditAccount: capital,
          creditAmount: 1000,
        }),
        emptyRow,
        emptyRow,
        emptyRow,
        emptyRow,
      ],
    })

    expect(result.debitLines).toEqual([
      { account: cash, subAccount: "", amount: 1000 },
    ])
    expect(result.creditLines).toEqual([
      { account: capital, subAccount: "", amount: 1000 },
    ])
  })

  it("複合仕訳では、片側が空の行も位置を保って残る", () => {
    const result = buildJournalEntry({
      date,
      description: "",
      rows: [
        row({
          debitAccount: bank,
          debitAmount: 900,
          creditAccount: capital,
          creditAmount: 1000,
        }),
        row({ debitAccount: cash, debitAmount: 100 }),
        emptyRow,
        emptyRow,
        emptyRow,
      ],
    })

    expect(result.debitLines).toHaveLength(2)
    expect(result.creditLines).toHaveLength(2)
    expect(result.creditLines[1]).toEqual({
      account: null,
      subAccount: "",
      amount: 0,
    })
  })

  it("間にある空の行は詰められ、後ろの行が前に来る", () => {
    const result = buildJournalEntry({
      date,
      description: "",
      rows: [
        row({
          debitAccount: bank,
          debitAmount: 900,
          creditAccount: capital,
          creditAmount: 1000,
        }),
        emptyRow,
        row({ debitAccount: cash, debitAmount: 100 }),
        emptyRow,
        emptyRow,
      ],
    })

    expect(result.debitLines).toHaveLength(2)
    expect(result.debitLines[1].account).toEqual(cash)
  })

  it("マイナスの金額は、取り消し仕訳としてそのまま残る", () => {
    const result = buildJournalEntry({
      date,
      description: "",
      rows: [
        row({
          debitAccount: cash,
          debitAmount: -500,
          creditAccount: capital,
          creditAmount: -500,
        }),
        emptyRow,
        emptyRow,
        emptyRow,
        emptyRow,
      ],
    })

    expect(result.debitLines[0].amount).toBe(-500)
  })

  it("日付と摘要は、そのまま渡される", () => {
    const result = buildJournalEntry({
      date,
      description: "前期繰越",
      rows: [
        row({
          debitAccount: cash,
          debitAmount: 1000,
          creditAccount: capital,
          creditAmount: 1000,
        }),
        emptyRow,
        emptyRow,
        emptyRow,
        emptyRow,
      ],
    })

    expect(result.date).toEqual(date)
    expect(result.description).toBe("前期繰越")
  })
})
