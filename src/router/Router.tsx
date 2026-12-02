import { Route, Routes } from "react-router-dom"
import { Layout } from "../components/Layout"
import { Home } from "../screens/Home"
import { JournalEdit } from "../screens/JournalEdit"
import { JournalList } from "@/screens/JournalList"
import { Ledger } from "../screens/Ledger"
import { TrialBalance } from "../screens/TrialBalance"
import { Settings } from "../screens/Settings"
import { Page404 } from "../screens/Page404"
import { BalanceSheet } from "@/screens/BalanceSheet"
import { IncomeStatement } from "@/screens/IncomeStatement"
import { JournalRoute } from "@/screens/JournalRoute"
import { QuickJournal } from "@/screens/QuickJournal"

export const Router = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />

        <Route path="/journal" element={<JournalRoute />} />
        <Route path="/journal/edit/:id" element={<JournalEdit />} />
        <Route path="/journal/quick" element={<QuickJournal />} />

        <Route path="/journal/list" element={<JournalList />} />
        <Route path="/ledger" element={<Ledger />} />
        <Route path="/trial-balance" element={<TrialBalance />} />
        <Route path="/pl" element={<IncomeStatement />} />
        <Route path="/bs" element={<BalanceSheet />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Page404 />} />
    </Routes>
  )
}
