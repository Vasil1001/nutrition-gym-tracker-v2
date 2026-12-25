'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'
import { FlipMetric } from '@/app/components/ui/flip-metric'
import { PixelSparkle } from '@/app/components/ui/pixel-sparkle'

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
  const [isHovered, setIsHovered] = useState(false)
  const [sparkleKey, setSparkleKey] = useState(0)
  const percentage = target > 0 ? Math.min(100, Math.max(0, (current / target) * 100)) : 0
  const rawPct = target > 0 ? Math.round((current / target) * 100) : 0
  const prevPctRef = useRef(rawPct)

  // Fire a one-shot sparkle burst only when crossing 100% of a daily target
  useEffect(() => {
    if (prevPctRef.current < 100 && rawPct >= 100 && target > 0) {
      setSparkleKey((prev) => prev + 1)
    }
    prevPctRef.current = rawPct
  }, [rawPct, target])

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
  const remaining = Math.max(0, Math.round(target - current))
  const hoverPrimary = `${rawPct}%`
  const hoverSecondary =
    remaining > 0
      ? unit === 'cal'
        ? `${remaining.toLocaleString()} left`
        : `${remaining}g left`
      : 'Goal hit'

  return (
    <div
      className="group flex flex-col items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}>
      {!hideLabel && (
        <div className="mb-0.5">
          <MacroTooltip macro={macroKey} showIcon>
            <span className="text-xs font-semibold text-foreground xl:text-sm">{label}</span>
          </MacroTooltip>
        </div>
      )}

      <div className={`relative w-full ${maxWidthClass}`}>
        {sparkleKey > 0 && (
          <div
            key={sparkleKey}
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 right-1 z-10">
            <PixelSparkle
              size={10}
              color={macroKey === 'protein' ? '#38BDF8' : '#84E83B'}
              className="animate-gram-sparkle-burst"
            />
          </div>
        )}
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
            className="stroke-black/10 transition-colors duration-200 group-hover:stroke-black/15 dark:stroke-white/15 dark:group-hover:stroke-white/25"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Subtle glow layer */}
          {percentage > 0 && (
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeOpacity={isHovered ? 0.36 : 0.22}
              strokeWidth={strokeWidth + 4}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              style={{
                filter: 'blur(3px)',
                transition:
                  'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1), stroke-opacity 180ms ease-out'
              }}
            />
          )}

          {/* Crisp progress arc */}
          {percentage > 0 && (
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth={isHovered ? strokeWidth + 0.8 : strokeWidth}
              strokeLinecap="round"
              strokeDasharray={arcLength}
              strokeDashoffset={dashOffset}
              style={{
                transition:
                  'stroke-dashoffset 500ms cubic-bezier(0.22, 1, 0.36, 1), stroke-width 180ms ease-out'
              }}
            />
          )}
        </svg>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center leading-none">
          <FlipMetric
            primary={displayCurrent}
            secondary={hoverPrimary}
            flipped={isHovered && target > 0}
            align="center"
            className="text-[13px] font-bold tracking-[-0.02em] text-foreground xl:text-[14px]"
          />
          <FlipMetric
            primary={displayTarget}
            secondary={hoverSecondary}
            flipped={isHovered && target > 0}
            align="center"
            className="mt-0.5 text-[9.5px] font-medium text-muted-foreground xl:text-[10px]"
          />
        </div>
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
