import { BrowserRouter } from "react-router-dom"
import { Router } from "./router/Router"
import { Toaster } from "@/components/ui/sonner"

export const App = () => {
  return (
    <BrowserRouter>
      <Router />
      <Toaster position="top-right" theme="light" />
    </BrowserRouter>
  )
}
