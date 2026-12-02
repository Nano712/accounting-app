import type { Metadata } from "next"
import "@/index.css"
import "@/App.css"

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
      <body>{children}</body>
    </html>
  )
}
