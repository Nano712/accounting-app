import { JournalRow } from "@/components/JournalRow"
import { Button } from "@/components/ui/button"
import { JournalHeader } from "@/components/JournalHeader"
import type { JournalFormState } from "@/data/JournalFormState"
import { useJournalForm, createEmptyRows } from "@/hooks/useJournalForm"
import { useJournalValidation } from "@/hooks/useJournalValidation"
import { useJournalStore } from "@/store/useJournalStore"
import { useYearStore } from "@/store/useYearStore"
import { buildJournalEntry } from "@/utils/buildJournalEntry"
import { handleJournalKeyDown } from "@/utils/handleJournalKeyDown"
import { toast } from "sonner"

export const Journal = () => {
  const {
    date,
    setDate,
    dateError,
    setDateError,
    rows,
    setRows,
    updateRow,
    description,
    setDescription,
    totalDebit,
    totalCredit,
  } = useJournalForm()

  const formState: JournalFormState = {
    date,
    setDate,
    dateError,
    setDateError,
    description,
    setDescription,
  }

  const validation = useJournalValidation({
    date,
    dateError,
    rows,
    totalDebit,
    totalCredit,
  })

  const fiscalYear = useYearStore((state) => state.fiscalYear)
  const addEntry = useJournalStore((state) => state.addEntry)

  const handleClickSave = () => {
    if (!validation.validate()) return

    addEntry(fiscalYear, buildJournalEntry({ date: date!, rows, description }))

    toast.success("保存しました", { className: "!bg-green-500 !text-white" })

    setDate(undefined)
    setDateError(false)
    setRows(createEmptyRows())
    setDescription("")
  }

  return (
    <>
      <JournalHeader />

      <div
        data-journal-form
        onKeyDown={(e) => handleJournalKeyDown(e, handleClickSave)}
      >
        {rows.map((row, index) => (
          <JournalRow
            key={index}
            isFirstRow={index === 0}
            index={index}
            row={row}
            onUpdate={(updated) => updateRow(index, updated)}
            formState={formState}
          />
        ))}
      </div>
      <div className="mt-2">
        借方合計: {totalDebit} / 貸方合計: {totalCredit}
      </div>
      <div className="mt-3 flex max-w-5xl items-center justify-end gap-2">
        <span className="text-sm text-muted-foreground">(Ctrl / Cmd + S)</span>
        <Button className="cursor-pointer" onClick={handleClickSave}>
          保存
        </Button>
      </div>
    </>
  )
}
