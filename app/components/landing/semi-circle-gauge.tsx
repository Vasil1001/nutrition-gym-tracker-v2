'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

interface SemiCircleGaugeProps {
  value: number
  target: number
  label: string
  unit?: string
  color: string
  accentColor?: string
  size?: 'lg' | 'sm'
  showTicks?: boolean
  subtitle?: string
  className?: string
}

export function SemiCircleGauge({
  value,
  target,
  label,
  unit = '',
  color,
  accentColor,
  size = 'lg',
  showTicks = false,
  subtitle,
  className
}: SemiCircleGaugeProps) {
  const gradientId = useId()
  const percentage = target > 0 ? Math.min(100, Math.max(0, (value / target) * 100)) : 0

  const isLarge = size === 'lg'
  const radius = isLarge ? 84 : 46
  const strokeWidth = isLarge ? 11 : 7
  const cx = isLarge ? 110 : 60
  const cy = isLarge ? 104 : 56
  const viewBox = isLarge ? '0 0 220 122' : '0 0 120 68'

  const arcLength = Math.PI * radius
  const dashOffset = arcLength * (1 - percentage / 100)

  const startX = cx - radius
  const endX = cx + radius
  const arcPath = `M ${startX} ${cy} A ${radius} ${radius} 0 0 1 ${endX} ${cy}`

  // Outer precision tick marks for the hero gauge
  const ticks = showTicks
    ? Array.from({ length: 19 }, (_, idx) => {
        const angle = Math.PI + (idx / 18) * Math.PI
        const innerR = radius + 11
        const outerR = radius + (idx % 3 === 0 ? 17 : 14)
        return {
          x1: cx + Math.cos(angle) * innerR,
          y1: cy + Math.sin(angle) * innerR,
          x2: cx + Math.cos(angle) * outerR,
          y2: cy + Math.sin(angle) * outerR,
          major: idx % 3 === 0
        }
      })
    : []

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className={cn('relative w-full', isLarge ? 'max-w-[240px]' : 'max-w-[126px]')}>
        <svg viewBox={viewBox} className="w-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={accentColor ?? color} />
            </linearGradient>
          </defs>

          {ticks.map((tick, idx) => (
            <line
              key={idx}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke="rgba(255,255,255,0.22)"
              strokeOpacity={tick.major ? 0.55 : 0.25}
              strokeWidth={tick.major ? 1.4 : 1}
              strokeLinecap="round"
            />
          ))}

          {/* Obsidian track */}
          <path
            d={arcPath}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Soft glow layer */}
          <path
            d={arcPath}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeOpacity={0.28}
            strokeWidth={strokeWidth + (isLarge ? 6 : 3)}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={{
              filter: 'blur(5px)',
              transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          />

          {/* Crisp foreground progress arc */}
          <path
            d={arcPath}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          />
        </svg>

        {/* Centered numeric readout tucked inside the semi-circle */}
        <div
          className={cn(
            'pointer-events-none absolute inset-x-0 flex flex-col items-center text-center tabular-nums',
            isLarge ? 'bottom-1' : 'bottom-0'
          )}>
          {isLarge ? (
            <>
              <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-400">
                {label}
              </span>
              <span className="mt-0.5 text-3xl font-semibold tracking-tight text-white">
                {Math.round(value).toLocaleString()}
              </span>
              <span className="text-xs text-zinc-400">
                / {Math.round(target).toLocaleString()} {unit}
              </span>
            </>
          ) : (
            <>
              <span className="text-base font-semibold tracking-tight text-white">
                {Math.round(value)}
                {unit}
              </span>
              <span className="text-[10px] text-zinc-400">
                / {Math.round(target)}
                {unit}
              </span>
            </>
          )}
        </div>
      </div>

      {isLarge ? (
        subtitle && (
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
            {subtitle}
          </span>
        )
      ) : (
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-400">
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
          <span>{label}</span>
          <span className="tabular-nums text-zinc-500">{Math.round(percentage)}%</span>
        </div>
      )}
    </div>
  )
}
