"use client"

import { JournalRow } from "@/components/JournalRow"
import { Button } from "@/components/ui/button"
import { JournalHeader } from "@/components/JournalHeader"
import type { JournalFormState } from "@/data/JournalFormState"
import type { JournalEntry } from "@/data/JournalEntry"
import {
  useJournalForm,
  createEmptyRow,
  ROW_COUNT,
  type FormRow,
} from "@/hooks/useJournalForm"
import { useJournalValidation } from "@/hooks/useJournalValidation"
import { useJournalStore } from "@/store/useJournalStore"
import { useYearStore } from "@/store/useYearStore"
import { buildJournalEntry } from "@/utils/buildJournalEntry"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useParams, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { handleJournalKeyDown } from "@/utils/handleJournalKeyDown"
import { isSameDay } from "date-fns"

const EMPTY_ENTRIES: JournalEntry[] = []

export const JournalEdit = () => {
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

  const router = useRouter()
  const fiscalYear = useYearStore((state) => state.fiscalYear)
  const updateEntry = useJournalStore((state) => state.updateEntry)

  const { id } = useParams<{ id: string }>()

  // バリデーションと保存
  const validation = useJournalValidation({
    date,
    dateError,
    rows,
    totalDebit,
    totalCredit,
  })

  const journalId = Number(id)
  // IDを取得し反映
  const journalEntries = useJournalStore(
    (state) => state.journalEntriesByYear[fiscalYear] ?? EMPTY_ENTRIES,
  )

  const entry = journalEntries.find((entry) => entry.id === journalId)

  useEffect(() => {
    if (!entry) return

    setDate(entry.date)
    setDescription(entry.description ?? "")

    const formRows: FormRow[] = entry.debitLines.map((debitLine, index) => {
      const creditLine = entry.creditLines[index]

      return {
        debitAccount: debitLine.account,
        debitSubAccount: debitLine.subAccount ?? "",
        debitAmount: debitLine.amount,
        creditAccount: creditLine?.account ?? null,
        creditSubAccount: creditLine?.subAccount ?? "",
        creditAmount: creditLine?.amount ?? 0,
      }
    })

    while (formRows.length < ROW_COUNT) {
      formRows.push(createEmptyRow())
    }

    setRows(formRows)
  }, [entry, setDate, setDescription, setRows])

  // 削除処理
  const deleteEntry = useJournalStore((state) => state.deleteEntry)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isDeleteConfirmed, setIsDeleteConfirmed] = useState(false)

  const addEntry = useJournalStore((state) => state.addEntry)
  const [isSameDateDialogOpen, setIsSameDateDialogOpen] = useState(false)
  const [isSameDateConfirmed, setIsSameDateConfirmed] = useState(false)

  if (!entry) {
    return (
      <p className=" font-bold tracking-tight text-muted-foreground">
        指定された仕訳Noが見つかりませんでした。
      </p>
    )
  }
  if (entry.isCarryOver) {
    return (
      <p className="font-bold tracking-tight text-muted-foreground">
        繰越仕訳は編集できません。前年度の仕訳を直してから、設定画面で再度繰り越しを実行してください。
      </p>
    )
  }

  const handleClickSave = () => {
    if (!validation.validate()) return

    const updatedEntry = buildJournalEntry({
      date: date!,
      rows,
      description,
    })

    updateEntry(fiscalYear, journalId, {
      ...updatedEntry,
      id: journalId,
    })

    toast.success("仕訳を更新しました", {
      className: "!bg-green-500 !text-white",
    })

    router.back()
  }

  const saveAsNew = () => {
    const newEntry = buildJournalEntry({
      date: date!,
      rows,
      description,
    })

    addEntry(fiscalYear, newEntry)

    toast.success("新しい仕訳として保存しました", {
      className: "!bg-green-500 !text-white",
    })

    router.back()
  }

  const handleClickSaveAsNew = () => {
    if (!validation.validate()) return

    if (isSameDay(date!, entry.date)) {
      setIsSameDateDialogOpen(true)
      return
    }

    saveAsNew()
  }

  const handleSameDateConfirm = () => {
    setIsSameDateConfirmed(true)
    setIsSameDateDialogOpen(false)
  }

  const handleSameDateDialogChangeComplete = (open: boolean) => {
    if (open || !isSameDateConfirmed) return

    setIsSameDateConfirmed(false)
    saveAsNew()
  }

  const handleConfirmDelete = () => {
    setIsDeleteConfirmed(true)
    setIsDeleteDialogOpen(false)
  }

  const handleDeleteDialogChangeComplete = (open: boolean) => {
    if (open || !isDeleteConfirmed) return

    deleteEntry(fiscalYear, entry.id)

    toast.success("仕訳を削除しました", {
      className: "!bg-green-500 !text-white",
    })

    router.push("/journal/list")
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
            id={journalId}
          />
        ))}
      </div>
      <div className="mt-2">
        借方合計: {totalDebit} / 貸方合計: {totalCredit}
      </div>

      <div className="mt-3 flex max-w-5xl items-center justify-between">
        <AlertDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          onOpenChangeComplete={handleDeleteDialogChangeComplete}
        >
          <AlertDialogTrigger
            render={<Button variant="destructive" className="cursor-pointer" />}
          >
            削除
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>この仕訳を削除しますか？</AlertDialogTitle>

              <AlertDialogDescription>
                削除した仕訳は元に戻せません。
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel className={"cursor-pointer"}>
                キャンセル
              </AlertDialogCancel>

              <AlertDialogAction
                onClick={handleConfirmDelete}
                className={"cursor-pointer"}
              >
                削除
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={handleClickSaveAsNew}
          >
            新規として保存
          </Button>
          <span className="text-sm text-muted-foreground">
            (Ctrl / Cmd + S)
          </span>
          <Button className="cursor-pointer" onClick={handleClickSave}>
            保存
          </Button>
        </div>
      </div>
      <AlertDialog
        open={isSameDateDialogOpen}
        onOpenChange={setIsSameDateDialogOpen}
        onOpenChangeComplete={handleSameDateDialogChangeComplete}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>元の仕訳と同じ日付です</AlertDialogTitle>
            <AlertDialogDescription>
              このまま保存すると、複製前の仕訳と同じ日付で保存されます。新しい仕訳として保存しますか？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">
              キャンセル
            </AlertDialogCancel>
            <AlertDialogAction
              className="cursor-pointer"
              onClick={handleSameDateConfirm}
            >
              保存する
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
