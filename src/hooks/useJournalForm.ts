import type { AccountTitle } from "@/data/AccountTitle"
import { useState } from "react"

export type FormRow = {
  debitAccount: AccountTitle | null
  debitSubAccount?: string
  debitAmount: number
  creditAccount: AccountTitle | null
  creditSubAccount?: string
  creditAmount: number
}

const emptyRow: FormRow = {
  debitAccount: null,
  debitSubAccount: "",
  debitAmount: 0,
  creditAccount: null,
  creditSubAccount: "",
  creditAmount: 0,
}

export const ROW_COUNT = 5

// 空の行を1つ作る
export const createEmptyRow = (): FormRow => ({ ...emptyRow })

// 空の行を、決まった行数ぶん作る
export const createEmptyRows = (): FormRow[] =>
  Array.from({ length: ROW_COUNT }, createEmptyRow)

export function useJournalForm() {
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [dateError, setDateError] = useState(false)
  const [description, setDescription] = useState("")
  const [rows, setRows] = useState<FormRow[]>(createEmptyRows)
// 
  const updateRow = (
    index: number,
    updated: Partial<FormRow>
  ) => {
    const newRows = [...rows]

    newRows[index] = {
      ...newRows[index],
      ...updated,
    }

    setRows(newRows)
  }

  const totalDebit = rows.reduce(
    (sum, row) => sum + row.debitAmount,
    0
  )

  const totalCredit = rows.reduce(
    (sum, row) => sum + row.creditAmount,
    0
  )

  return {
    date,
    setDate,
    dateError,
    setDateError,

    description,
    setDescription,

    rows,
    setRows,
    updateRow,

    totalDebit,
    totalCredit,
  }
}