'use client'

import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  LineChart,
  Line,
  ReferenceLine,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis
} from 'recharts'
import { FoodSummary } from '@/lib/types'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { cn } from '@/lib/utils'

type ChartMetric = 'protein' | 'calories' | 'carbs'

const METRIC_CONFIG: Record<
  ChartMetric,
  {
    label: string
    unit: string
    color: string
    badgeFill: string
  }
> = {
  protein: {
    label: 'Protein',
    unit: 'g',
    color: '#2196F3',
    badgeFill: '#1e3a5f'
  },
  calories: {
    label: 'Calories',
    unit: ' cal',
    color: '#FF9800',
    badgeFill: '#4a2e0b'
  },
  carbs: {
    label: 'Carbs',
    unit: 'g',
    color: '#4CAF50',
    badgeFill: '#173f24'
  }
}

interface ProteinChartProps {
  data: FoodSummary[]
  selectedSummaryId?: string
  className?: string
  isLoading?: boolean
  compact?: boolean
}

interface TooltipPayloadEntry {
  value?: number | string
}

interface CustomTooltipProps {
  active?: boolean
  payload?: TooltipPayloadEntry[]
  label?: string
  metric: ChartMetric
}

interface CustomDotProps {
  cx?: number
  cy?: number
  payload?: { isSelected?: boolean }
  color: string
}

const CustomDot = ({ cx, cy, payload, color }: CustomDotProps) => {
  if (cx === undefined || cy === undefined) return <g />
  if (payload?.isSelected) {
    return (
      <svg x={cx - 6} y={cy - 6} width="12" height="12" fill="currentColor">
        <circle cx="6" cy="6" r="6" fill={color} stroke="white" strokeWidth="2" />
      </svg>
    )
  }
  return (
    <svg x={cx - 4} y={cy - 4} width="8" height="8" fill="currentColor">
      <circle cx="4" cy="4" r="4" fill={color} />
    </svg>
  )
}

interface ReferenceLabelProps {
  viewBox?: { x?: number; y?: number; width?: number }
}

const CustomTooltip = ({ active, payload, label, metric }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const config = METRIC_CONFIG[metric]
    const rawValue = Number(payload[0].value ?? 0)
    const formatted =
      metric === 'calories'
        ? Math.round(rawValue).toLocaleString()
        : Number(rawValue.toFixed(1)).toString()
    return (
      <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
        <p className="mb-1 text-xs text-muted-foreground">{label}</p>
        <p className="font-medium tabular-nums">
          <span style={{ color: config.color }}>
            {formatted}
            {config.unit}
          </span>
          <span className="ml-1.5 text-xs text-muted-foreground">
            {config.label.toLowerCase()}
          </span>
        </p>
      </div>
    )
  }
  return null
}

function getSummaryMetricValue(summary: FoodSummary, metric: ChartMetric): number {
  if (metric === 'calories') return Number(summary.totalCalories || 0)
  if (metric === 'carbs') return Number(summary.totalCarbs || 0)
  return Number(summary.totalProtein || 0)
}

function formatMetricValue(value: number, metric: ChartMetric): string {
  if (metric === 'calories') return `${Math.round(value).toLocaleString()} cal`
  return `${Number(value.toFixed(1))}g`
}

export function ProteinChart({
  data,
  selectedSummaryId,
  className = '',
  isLoading = false,
  compact = false
}: ProteinChartProps) {
  const { session } = useAuth()
  const { targets, isLoading: isLoadingTargets } = useUserTargets(session)
  const [metric, setMetric] = useState<ChartMetric>('protein')
  const [pageOffset, setPageOffset] = useState(0)
  const entriesPerPage = 7
  const effectiveLoading = isLoading || isLoadingTargets

  const activeMetric: ChartMetric = compact ? 'protein' : metric
  const config = METRIC_CONFIG[activeMetric]
  const activeTarget = Math.round(targets[activeMetric].target)

  const allSortedData = useMemo(
    () =>
      [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
    [data]
  )

  const maxPages = Math.ceil(allSortedData.length / entriesPerPage)
  const safePageOffset = Math.min(pageOffset, Math.max(0, maxPages - 1))
  const startIndex = Math.max(
    0,
    allSortedData.length - entriesPerPage - safePageOffset * entriesPerPage
  )
  const endIndex = Math.min(
    allSortedData.length,
    allSortedData.length - safePageOffset * entriesPerPage
  )

  const windowedSummaries = allSortedData.slice(Math.max(0, startIndex), endIndex)
  const displayData = windowedSummaries.map((summary) => ({
    date: format(new Date(summary.date), 'MMM dd'),
    value: getSummaryMetricValue(summary, activeMetric),
    isSelected: summary.id === selectedSummaryId
  }))

  // KPI computations for full dashboard mode
  const latestSummary = allSortedData[allSortedData.length - 1]
  const previousSummary = allSortedData[allSortedData.length - 2]
  const latestValue = latestSummary ? getSummaryMetricValue(latestSummary, activeMetric) : 0
  const prevValue = previousSummary ? getSummaryMetricValue(previousSummary, activeMetric) : 0
  const rawLatestVsPrevPct =
    previousSummary && prevValue > 0 ? ((latestValue - prevValue) / prevValue) * 100 : undefined
  const roundedLatestVsPrevPct =
    rawLatestVsPrevPct !== undefined ? Math.round(rawLatestVsPrevPct) || 0 : undefined

  const windowAverage =
    displayData.length > 0
      ? displayData.reduce((sum, item) => sum + item.value, 0) / displayData.length
      : 0
  const rawAvgVsTargetPct =
    activeTarget > 0 && displayData.length > 0
      ? ((windowAverage - activeTarget) / activeTarget) * 100
      : undefined
  const roundedAvgVsTargetPct =
    rawAvgVsTargetPct !== undefined ? Math.round(rawAvgVsTargetPct) || 0 : undefined

  const latestProgressPct =
    activeTarget > 0 ? Math.min(100, Math.max(0, (latestValue / activeTarget) * 100)) : 0
  const avgProgressPct =
    activeTarget > 0 ? Math.min(100, Math.max(0, (windowAverage / activeTarget) * 100)) : 0

  const isAvgOnTarget =
    roundedAvgVsTargetPct !== undefined &&
    (activeMetric === 'calories'
      ? Math.abs(roundedAvgVsTargetPct) <= 15
      : roundedAvgVsTargetPct >= 0)

  const isGoalHit = (val: number) => {
    if (activeTarget <= 0) return false
    if (activeMetric === 'calories') {
      return val >= activeTarget * 0.85 && val <= activeTarget * 1.15
    }
    return val >= activeTarget
  }
  const hitDays = displayData.filter((d) => isGoalHit(d.value)).length

  const showOlderData = () => {
    if (startIndex > 0) {
      setPageOffset(safePageOffset + 1)
    }
  }

  const showNewerData = () => {
    if (safePageOffset > 0) {
      setPageOffset(Math.max(0, safePageOffset - 1))
    }
  }

  const renderCustomizedLabel = ({ viewBox }: ReferenceLabelProps) => {
    if (!viewBox || viewBox.y === undefined || viewBox.width === undefined) return <g />
    const x = (viewBox.x ?? 0) + viewBox.width / 2
    const y = viewBox.y
    const labelValue = `Target ${
      activeMetric === 'calories' ? activeTarget.toLocaleString() : activeTarget
    }${config.unit}`
    const rectWidth = labelValue.length * 7.4 + 18
    const rectHeight = 22

    return (
      <g>
        <rect
          x={x - rectWidth / 2}
          y={y - rectHeight / 2}
          width={rectWidth}
          height={rectHeight}
          fill={config.badgeFill}
          stroke={config.color}
          strokeWidth={1}
          rx={5}
        />
        <text
          x={x}
          y={y + 4}
          dy={0}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={12}
          fontWeight={500}>
          {labelValue}
        </text>
      </g>
    )
  }

  const dateRange =
    displayData.length > 0
      ? `${displayData[0].date} - ${displayData[displayData.length - 1].date}`
      : 'No data'

  const yHeadroom = activeMetric === 'calories' ? 250 : 20

  return (
    <div className={`w-full ${className}`}>
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3',
          compact ? 'mx-4 mb-2 mt-3' : 'mb-4'
        )}>
        <div>
          <h4 className="text-base font-semibold tracking-tight text-foreground">
            {compact ? 'Protein History' : 'Nutrition Trends'}
          </h4>
          <p className="text-xs text-muted-foreground">
            {effectiveLoading ? 'Loading history...' : dateRange}
          </p>
        </div>

        {!compact && (
          <div
            role="group"
            aria-label="Select nutrition metric"
            className="inline-flex items-center gap-1 rounded-xl bg-black/5 p-1 dark:bg-[#19191f]">
            {(['protein', 'calories', 'carbs'] as const).map((key) => {
              const item = METRIC_CONFIG[key]
              const active = activeMetric === key
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMetric(key)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                    active
                      ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* KPI Summary Strip above chart */}
      {!compact && !effectiveLoading && allSortedData.length > 0 && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Card 1: Latest Day + vs prev */}
          <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Latest Logged Day</span>
              {latestSummary && (
                <span className="tabular-nums">
                  {format(new Date(latestSummary.date), 'MMM dd')}
                </span>
              )}
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-xl font-bold tabular-nums text-foreground">
                {formatMetricValue(latestValue, activeMetric)}
              </span>
              {roundedLatestVsPrevPct !== undefined && (
                <span
                  className={cn(
                    'text-xs font-medium tabular-nums',
                    roundedLatestVsPrevPct > 0
                      ? 'text-emerald-500'
                      : roundedLatestVsPrevPct < 0
                        ? 'text-red-500'
                        : 'text-muted-foreground'
                  )}>
                  vs prev {roundedLatestVsPrevPct > 0 ? '+' : ''}
                  {roundedLatestVsPrevPct}%
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#2e3039]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${latestProgressPct}%`,
                  backgroundColor: config.color
                }}
              />
            </div>
          </div>

          {/* Card 2: Window Average vs Target */}
          <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{displayData.length}-Day Average</span>
              <span className="tabular-nums">
                {activeTarget > 0
                  ? `Target ${formatMetricValue(activeTarget, activeMetric)}`
                  : 'No target set'}
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-xl font-bold tabular-nums text-foreground">
                {formatMetricValue(windowAverage, activeMetric)}
              </span>
              {roundedAvgVsTargetPct !== undefined && (
                <span
                  className={cn(
                    'text-xs font-medium tabular-nums',
                    isAvgOnTarget ? 'text-emerald-500' : 'text-amber-500'
                  )}>
                  {roundedAvgVsTargetPct > 0 ? '+' : ''}
                  {roundedAvgVsTargetPct}% vs target
                </span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#2e3039]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${avgProgressPct}%`,
                  backgroundColor: config.color
                }}
              />
            </div>
          </div>

          {/* Card 3: Goal Consistency */}
          <div className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Goal Consistency</span>
              <span>{activeMetric === 'calories' ? 'Within ±15%' : 'On or above'}</span>
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-xl font-bold tabular-nums text-foreground">
                {hitDays} / {displayData.length} days
              </span>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {displayData.length > 0 ? Math.round((hitDays / displayData.length) * 100) : 0}%
              </span>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              {displayData.map((entry, idx) => {
                const hit = isGoalHit(entry.value)
                return (
                  <span
                    key={`${entry.date}-${idx}`}
                    title={`${entry.date}: ${formatMetricValue(entry.value, activeMetric)}`}
                    className={cn(
                      'h-2 flex-1 rounded-full transition-colors',
                      !hit && 'bg-black/10 dark:bg-[#2e3039]'
                    )}
                    style={hit ? { backgroundColor: config.color } : undefined}
                  />
                )
              })}
            </div>
          </div>
        </div>
      )}

      {effectiveLoading ? (
        <>
          {!compact && (
            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-black/5 p-3 dark:bg-[#19191f]">
                  <div className="flex items-center justify-between">
                    <div className="h-3 w-24 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                    <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <div className="h-6 w-16 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                    <div className="h-3 w-14 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                  </div>
                  <div className="mt-2.5 h-1.5 w-full animate-pulse rounded-full bg-black/10 dark:bg-[#2e3039]" />
                </div>
              ))}
            </div>
          )}
          <div className="flex h-[220px] items-end gap-4 overflow-hidden rounded-xl bg-black/5 px-4 pb-6 pt-8 dark:bg-[#19191f]">
            {[45, 70, 55, 85, 60, 75, 50].map((height, index) => (
              <div
                key={index}
                className="flex-1 animate-pulse rounded-t bg-black/10 dark:bg-white/[0.08]"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </>
      ) : displayData.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center rounded-xl bg-black/5 px-4 text-center text-sm text-muted-foreground dark:bg-[#19191f]">
          Log and save your first day to see nutrition trends.
        </div>
      ) : (
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={displayData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
              <XAxis
                dataKey="date"
                stroke="#666"
                fontSize={12}
                interval="preserveStartEnd"
                minTickGap={16}
                tick={({ x, y, payload }) => (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={16}
                      textAnchor="middle"
                      fill={displayData[payload.index]?.isSelected ? config.color : '#888'}
                      fontSize={12}>
                      {payload.value}
                    </text>
                  </g>
                )}
              />
              <YAxis
                stroke="#666"
                fontSize={12}
                domain={[
                  0,
                  (dataMax: number) => Math.ceil(Math.max(dataMax || 0, activeTarget) + yHeadroom)
                ]}
              />
              <Tooltip content={<CustomTooltip metric={activeMetric} />} />
              {activeTarget > 0 && (
                <ReferenceLine
                  y={activeTarget}
                  stroke={config.color}
                  strokeDasharray="3 3"
                  isFront={true}
                  ifOverflow="extendDomain"
                  label={renderCustomizedLabel}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                stroke={config.color}
                strokeWidth={2.2}
                dot={<CustomDot color={config.color} />}
                activeDot={{ r: 7, fill: config.color, stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {allSortedData.length > entriesPerPage && (
        <div className="my-2 flex items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={showOlderData}
            disabled={startIndex <= 0}
            className={`flex items-center rounded-md border px-2 py-1 text-xs ${
              startIndex <= 0 ? 'cursor-not-allowed opacity-50' : 'hover:bg-accent'
            }`}>
            <ChevronLeft className="mr-1 h-3 w-3" />
            Older
          </button>

          <span className="text-xs text-muted-foreground">
            Page {safePageOffset + 1} of {Math.max(1, maxPages)}
          </span>

          <button
            type="button"
            onClick={showNewerData}
            disabled={safePageOffset <= 0}
            className={`flex items-center rounded-md border px-2 py-1 text-xs ${
              safePageOffset <= 0 ? 'cursor-not-allowed opacity-50' : 'hover:bg-accent'
            }`}>
            Newer
            <ChevronRight className="ml-1 h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  )
}
