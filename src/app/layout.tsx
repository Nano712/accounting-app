import type { Metadata } from "next"
import "@/index.css"
import "@/App.css"
import { Layout } from "@/components/Layout"
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "会計アプリ",
  icons: "/favicon.svg",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body>
        <Layout>{children}</Layout>
        <Toaster position="top-right" theme="light" />
      </body>
    </html>
  )
}
