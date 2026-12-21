'use client'

import { useId } from 'react'
import { Card, CardContent } from '@/components/ui/card'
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
  embedded?: boolean
}

export interface DashboardSemiGaugeProps {
  macroKey: MacroKey
  label: string
  current: number
  target: number
  unit: 'cal' | 'g'
  color: string
  accentColor: string
  maxWidthClass?: string
  hideLabel?: boolean
}

export function DashboardSemiGauge({
  macroKey,
  label,
  current,
  target,
  unit,
  color,
  accentColor,
  maxWidthClass = 'max-w-[120px]',
  hideLabel = false
}: DashboardSemiGaugeProps) {
  const gradientId = useId()
  const percentage = target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0

  const radius = 48
  const strokeWidth = 8
  const cx = 60
  const cy = 57
  const arcLength = Math.PI * radius
  const dashOffset = arcLength * (1 - percentage / 100)
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`

  const displayCurrent =
    unit === 'cal' ? Math.round(current).toLocaleString() : `${Math.round(current)}g`
  const displayTarget =
    unit === 'cal' ? `/ ${Math.round(target).toLocaleString()}` : `/ ${Math.round(target)}g`

  return (
    <div className="flex flex-col items-center">
      {!hideLabel && (
        <div className="mb-0.5">
          <MacroTooltip macro={macroKey} showIcon>
            <span className="text-xs font-semibold text-foreground xl:text-sm">{label}</span>
          </MacroTooltip>
        </div>
      )}

      <div className={`relative w-full ${maxWidthClass}`}>
        <svg viewBox="0 0 120 64" className="w-full overflow-visible">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={accentColor} />
            </linearGradient>
          </defs>

          {/* Dark gray track */}
          <path
            d={arcPath}
            fill="none"
            className="stroke-black/10 dark:stroke-white/15"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Subtle glow layer */}
          {percentage > 0 && (
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeOpacity={0.22}
              strokeWidth={strokeWidth + 4}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              style={{
                filter: 'blur(3px)',
                transition: 'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            />
          )}

          {/* Crisp progress arc */}
          {percentage > 0 && (
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1)'
              }}
            />
          )}

          <text
            x={cx}
            y="46.5"
            textAnchor="middle"
            fontSize="15.5"
            fontWeight="700"
            style={{ letterSpacing: '-0.02em' }}
            className="fill-foreground font-bold tabular-nums">
            {displayCurrent}
          </text>
          <text
            x={cx}
            y="60"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="500"
            className="fill-muted-foreground font-medium tabular-nums">
            {displayTarget}
          </text>
        </svg>
      </div>
    </div>
  )
}

export default function ProgressMetricsCard({
  totals,
  targets,
  embedded = false
}: ProgressMetricsCardProps) {
  const nutrients: {
    key: MacroKey
    label: string
    unit: 'cal' | 'g'
    color: string
    accentColor: string
  }[] = [
    { key: 'calories', label: 'Calories', unit: 'cal', color: '#FF9800', accentColor: '#FBBF24' },
    { key: 'protein', label: 'Protein', unit: 'g', color: '#2196F3', accentColor: '#38BDF8' },
    { key: 'carbs', label: 'Carbs', unit: 'g', color: '#4CAF50', accentColor: '#34D399' }
  ]

  const gauges = (
    <div className="grid grid-cols-3 gap-2">
      {nutrients.map(({ key, label, unit, color, accentColor }) => (
        <DashboardSemiGauge
          key={key}
          macroKey={key}
          label={label}
          current={totals[key]}
          target={targets[key].target}
          unit={unit}
          color={color}
          accentColor={accentColor}
          hideLabel={embedded}
        />
      ))}
    </div>
  )

  if (embedded) {
    return <div className="px-3 pb-3.5 pt-1">{gauges}</div>
  }

  return (
    <Card>
      <CardContent className="px-3 py-4">{gauges}</CardContent>
    </Card>
  )
}
