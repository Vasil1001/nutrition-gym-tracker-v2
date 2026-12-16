'use client'

import { Card, CardContent } from '@/components/ui/card'
import { ProgressCircle } from '../charts/progress-circle'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'

interface ProgressMetricsCardProps {
  totals: {
    protein: number
    calories: number
    carbs: number
  }
  targets: {
    calories: { current: number; target: number }
    protein: { current: number; target: number }
    carbs: { current: number; target: number }
  }
}

export default function ProgressMetricsCard({ totals, targets }: ProgressMetricsCardProps) {
  const nutrients: { key: MacroKey; label: string; color: string }[] = [
    { key: 'calories', label: 'Calories', color: '#FF9800' },
    { key: 'protein', label: 'Protein', color: '#2196F3' },
    { key: 'carbs', label: 'Carbs', color: '#4CAF50' }
  ]

  return (
    <Card className="border-black/10 bg-[#f4f4f5] dark:border-white/[0.08] dark:bg-[#1c1d24]">
      <CardContent className="p-4">
        <div className="grid grid-cols-3 gap-3">
          {nutrients.map(({ key, label, color }) => (
            <ProgressCircle
              key={key}
              current={totals[key]}
              target={targets[key].target}
              label={label}
              color={color}
              labelSlot={
                <MacroTooltip macro={key} showIcon>
                  <span className="text-xs font-semibold text-foreground lg:text-sm">{label}</span>
                </MacroTooltip>
              }
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
