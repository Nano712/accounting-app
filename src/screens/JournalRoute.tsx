"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useIsMobile } from "@/hooks/use-mobile"
import { Journal } from "@/screens/Journal"

export const JournalRoute = () => {
  const isMobile = useIsMobile()
  const router = useRouter()

  useEffect(() => {
    if (isMobile) router.replace("/journal/quick")
  }, [isMobile, router])

  if (isMobile !== false) return null

  return <Journal />
}
