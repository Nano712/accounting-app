import { parse, isValid } from "date-fns"

// 実際の年を求める（期首月より前の月は翌年）
export const getCalendarYear = (
  text: string,
  fiscalYear: number,
  startMonth: number,
): number => {
  const month = Number(text.split("/")[0])
  return month < startMonth ? fiscalYear + 1 : fiscalYear
}

// "MM/dd" の入力を Date にする
export const parseFiscalDate = (
  text: string,
  fiscalYear: number,
  startMonth: number,
): Date | undefined => {
  const year = getCalendarYear(text, fiscalYear, startMonth)
  const parsed = parse(`${year}/${text}`, "yyyy/MM/dd", new Date())
  return isValid(parsed) ? parsed : undefined
}
