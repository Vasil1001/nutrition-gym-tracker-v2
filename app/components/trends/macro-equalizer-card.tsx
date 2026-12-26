'use client'

import { FoodSummary } from '@/lib/types'
import { MacroEqualizerPanel } from '@/app/components/charts/macro-equalizer-panel'

interface MacroEqualizerCardProps {
  summaries: FoodSummary[]
  targets: {
    calories: number
    protein: number
  }
  isLoading?: boolean
  referenceDate?: Date
}

export function MacroEqualizerCard({
  summaries,
  targets,
  isLoading = false,
  referenceDate
}: MacroEqualizerCardProps) {
  return (
    <section
      aria-label="7-day macro cadence equalizer"
      className="rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-4 dark:border-white/[0.09] dark:bg-[#2e3039]">
      <MacroEqualizerPanel
        summaries={summaries}
        targets={targets}
        isLoading={isLoading}
        referenceDate={referenceDate}
        showHeader
      />
    </section>
  )
}
