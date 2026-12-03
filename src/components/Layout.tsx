"use client"

import { useEffect, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useYearStore } from "@/store/useYearStore"
import { useJournalStore } from "@/store/useJournalStore"

const navItems = [
  { to: "/", label: "ホーム" },
  { to: "/journal", label: "仕訳" },
  { to: "/journal/list", label: "仕訳日記帳" },
  { to: "/ledger", label: "元帳" },
  { to: "/trial-balance", label: "試算表" },
  { to: "/pl", label: "損益計算書（P/L）" },
  { to: "/bs", label: "貸借対照表（B/S）" },
  { to: "/settings", label: "設定" },
]

export const Layout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname()

  const fiscalYear = useYearStore((state) => state.fiscalYear)
  const setFiscalYear = useYearStore((state) => state.setFiscalYear)
  const startMonth = useYearStore((state) => state.startMonth)
  const years = useYearStore((state) => state.years)

  const yearHydrated = useYearStore((state) => state.hydrated)
  const journalHydrated = useJournalStore((state) => state.hydrated)

  useEffect(() => {
    useYearStore.getState().hydrate()
    useJournalStore.getState().hydrate()
  }, [])

  const endYear = startMonth === 1 ? fiscalYear : fiscalYear + 1
  const endMonth = startMonth === 1 ? 12 : startMonth - 1

  if (!yearHydrated || !journalHydrated) return null

  return (
    // ここから下はそのまま
    <SidebarProvider>
      <Sidebar>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.to}>
                <SidebarMenuButton
                  render={<Link href={item.to} />}
                  isActive={pathname === item.to}
                >
                  {item.label}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex items-center gap-4 border-b p-2">
          <SidebarTrigger className="cursor-pointer" />

          <Select
            value={String(fiscalYear)}
            onValueChange={(value) => setFiscalYear(Number(value))}
          >
            <SelectTrigger className="w-28 cursor-pointer">
              <SelectValue>{fiscalYear}年度</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem
                  key={year}
                  value={String(year)}
                  className={"cursor-pointer"}
                >
                  {year}年度
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="@container w-full min-w-0 flex-1">
            <span className="hidden @[300px]:inline">
              会計期間：{fiscalYear}年{startMonth}月 ～ {endYear}年{endMonth}月
            </span>
            <span className="@[300px]:hidden text-sm">
              {fiscalYear}/{String(startMonth).padStart(2, "0")} ～ {endYear}/
              {String(endMonth).padStart(2, "0")}
            </span>
          </div>
        </header>
        <main className="p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
