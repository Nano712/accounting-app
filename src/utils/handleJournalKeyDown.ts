import type { KeyboardEvent } from "react"
import { focusNext } from "./focusNext"

export const handleJournalKeyDown = (
  e: KeyboardEvent<HTMLDivElement>,
  onSave: () => void,
) => {
  const target = e.target as HTMLElement
  if (!target.closest("[data-journal-form]")) return
  // 金額欄（type="number"）の ↑↓ による増減を止める
  if (
    (e.key === "ArrowUp" || e.key === "ArrowDown") &&
    target instanceof HTMLInputElement &&
    target.type === "number"
  ) {
    e.preventDefault()
    return
  }

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
    e.preventDefault()
    onSave()
    return
  }

  if (e.key !== "Enter" || e.nativeEvent.isComposing) return

  e.preventDefault()
  focusNext(target)
}
