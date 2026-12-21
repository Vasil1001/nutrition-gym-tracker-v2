'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useAuth } from '@/app/context/AuthContext'
import { useFoodSummaries } from '@/hooks/useFoodSummaries'
import { useUserTargets } from '@/hooks/useUserTargets'

export function NavbarMomentum() {
  const { session, user } = useAuth()
  const { summaries, isLoadingSummaries } = useFoodSummaries(session)
  const { targets, isLoading: isLoadingTargets } = useUserTargets(session)

  const proteinTarget = targets.protein.target

  const hitStats = useMemo(() => {
    if (!summaries.length || proteinTarget <= 0) return null
    const sorted = [...summaries].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    const recent = sorted.slice(-7)
    const hitDays = recent.filter((item) => Number(item.totalProtein || 0) >= proteinTarget).length
    return { count: recent.length, hitDays }
  }, [summaries, proteinTarget])

  if (!user || isLoadingSummaries || isLoadingTargets || !hitStats) {
    return null
  }

  return (
    <Link
      href="/history"
      className="hidden items-center whitespace-nowrap border-l border-black/10 px-3.5 font-mono text-xs tabular-nums text-foreground transition-opacity hover:opacity-80 dark:border-white/[0.09] md:flex">
      {hitStats.hitDays}/{hitStats.count} HIT
    </Link>
  )
}
