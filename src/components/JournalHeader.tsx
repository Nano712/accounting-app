import { Label } from "@/components/ui/label"

// 仕訳入力の見出し（新規作成・編集の共通）
export const JournalHeader = () => (
  <div className="grid max-w-5xl grid-cols-7 gap-2 my-3 p-2 bg-gray-300">
    <Label>日付</Label>
    <Label>借方科目</Label>
    <Label>借方金額</Label>
    <Label>貸方科目</Label>
    <Label>貸方金額</Label>
    <Label className="col-span-2">摘要</Label>

    <Label>仕訳No.</Label>
    <Label>借方補助</Label>
    <Label>消費税額</Label>
    <Label>貸方補助</Label>
    <Label>消費税額</Label>
  </div>
)
