import { describe, it, expect } from "vitest"
import { getCalendarYear, parseFiscalDate } from "./parseFiscalDate"

describe("getCalendarYear", () => {
  it("期首月より前の月は、翌年になる", () => {
    expect(getCalendarYear("03/31", 2026, 4)).toBe(2027)
  })

  it("期首月と同じ月は、その年のまま", () => {
    expect(getCalendarYear("04/01", 2026, 4)).toBe(2026)
  })

  it("期首月が1月なら、12月もその年のまま", () => {
    expect(getCalendarYear("12/31", 2026, 1)).toBe(2026)
  })
})




describe("parseFiscalDate", () => {
  it("年をまたぐ日付を、正しい年の Date にする", () => {
    expect(parseFiscalDate("03/31", 2026, 4)).toEqual(new Date(2027, 2, 31))
  })

  it("うるう年の2月29日は、正しい日付になる", () => {
    // 2027年度（期首4月）の2月は、2028年（うるう年）
    expect(parseFiscalDate("02/29", 2027, 4)).toEqual(new Date(2028, 1, 29))
  })

  it("うるう年でない2月29日は、undefined になる", () => {
    // 2026年度（期首4月）の2月は、2027年（うるう年ではない）
    expect(parseFiscalDate("02/29", 2026, 4)).toBeUndefined()
  })

  it("存在しない月は、undefined になる", () => {
    expect(parseFiscalDate("13/01", 2026, 4)).toBeUndefined()
  })

  it("空の入力は、undefined になる", () => {
    expect(parseFiscalDate("", 2026, 4)).toBeUndefined()
  })
})