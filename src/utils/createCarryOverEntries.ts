import { accountTitles } from "@/data/AccountTitle"
import type { JournalEntry, JournalLine } from "@/data/JournalEntry"
import { getBalanceBefore } from "./getBalanceBefore"

const CAPITAL_CODE = "300"

export const createCarryOverEntries = (
  entries: JournalEntry[],
  nextYear: number,
  startMonth: number,
): Omit<JournalEntry, "id">[] => {
  const capital = accountTitles.find((a) => a.code === CAPITAL_CODE)!
  const date = new Date(nextYear, startMonth - 1, 1)

  return accountTitles
    .filter((a) => a.category === "asset" || a.category === "liability")
    .map((account) => ({
      account,
      balance: getBalanceBefore(entries, account.code, null, startMonth),
    }))
    .filter(({ balance }) => balance !== 0)
    .map(({ account, balance }) => {
      const accountLine: JournalLine = {
        account: account,
        subAccount: "",
        amount: balance,
      }
      const capitalLine: JournalLine = {
        account: capital,
        subAccount: "",
        amount: balance,
      }
      const isAsset = account.category === "asset"

      return {
        date,
        debitLines: [isAsset ? accountLine : capitalLine],
        creditLines: [isAsset ? capitalLine : accountLine],
        description: "前期繰越",
        isCarryOver: true,
      }
    })
}
