import { JournalEntry } from "@/data/JournalEntry"

export type SortKey = "date" | "id"

type Compare = (a: JournalEntry, b: JournalEntry) => number

const comparators: Record<SortKey, Compare> = {
  date: (a, b) => a.date.getTime() - b.date.getTime() || a.id - b.id,
  id: (a, b) => a.id - b.id,
}

export const sortEntries = (entries: JournalEntry[], sortKey: SortKey) =>
  entries.toSorted(comparators[sortKey])
