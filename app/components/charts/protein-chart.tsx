'use client'

import { useEffect, useMemo, useState } from 'react'
import { format, subDays } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { filterSummariesByRange, TrendRange } from '@/lib/nutrition-analytics'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  PixelBarsIcon,
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon
} from '@/app/components/pixel-icons'
import { ChartKpiStrip, ChartMetric } from './chart-kpi-strip'

const METRIC_CONFIG: Record<
  ChartMetric,
  { label: string; unit: string; color: string; badgeFill: string }
> = {
  protein: { label: 'Protein', unit: 'g', color: '#2196F3', badgeFill: '#1e3a5f' },
  calories: { label: 'Calories', unit: ' cal', color: '#FF9800', badgeFill: '#4a2e0b' },
  carbs: { label: 'Carbs', unit: 'g', color: '#4CAF50', badgeFill: '#173f24' }
}

interface ProteinChartProps {
  data: FoodSummary[]
  selectedSummaryId?: string
  className?: string
  isLoading?: boolean
  compact?: boolean
  range?: TrendRange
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

const CustomDot = ({
  cx,
  cy,
  payload,
  color
}: {
  cx?: number
  cy?: number
  payload?: { isSelected?: boolean }
  color: string
}) => {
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

const CustomTooltip = ({
  active,
  payload,
  label,
  metric
}: {
  active?: boolean
  payload?: Array<{ value?: number | string }>
  label?: string
  metric: ChartMetric
}) => {
  if (!active || !payload || !payload.length) return null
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
        <span className="ml-1.5 text-xs text-muted-foreground">{config.label.toLowerCase()}</span>
      </p>
    </div>
  )
}

export function ProteinChart({
  data,
  selectedSummaryId,
  className = '',
  isLoading = false,
  compact = false,
  range = '7d'
}: ProteinChartProps) {
  const { session } = useAuth()
  const { targets, isLoading: isLoadingTargets } = useUserTargets(session)
  const [metric, setMetric] = useState<ChartMetric>('protein')
  const [pageOffset, setPageOffset] = useState(0)
  const [rangeOffset, setRangeOffset] = useState(0)
  const entriesPerPage = 7
  const effectiveLoading = isLoading || isLoadingTargets

  useEffect(() => {
    setRangeOffset(0)
  }, [range])

  const activeMetric: ChartMetric = compact ? 'protein' : metric
  const config = METRIC_CONFIG[activeMetric]
  const activeTarget = Math.round(targets[activeMetric].target)
  const rangeDays = range === '7d' ? 7 : range === '14d' ? 14 : range === '30d' ? 30 : 0

  const allSortedData = useMemo(
    () =>
      compact
        ? [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        : filterSummariesByRange(
            data,
            range,
            rangeDays > 0 && rangeOffset > 0
              ? subDays(new Date(), rangeOffset * rangeDays)
              : new Date()
          ),
    [data, compact, range, rangeDays, rangeOffset]
  )

  const maxPages = Math.ceil(allSortedData.length / entriesPerPage)
  const safePageOffset = Math.min(pageOffset, Math.max(0, maxPages - 1))
  const startIndex = compact
    ? Math.max(0, allSortedData.length - entriesPerPage - safePageOffset * entriesPerPage)
    : 0
  const endIndex = compact
    ? Math.min(allSortedData.length, allSortedData.length - safePageOffset * entriesPerPage)
    : allSortedData.length

  const windowedSummaries = allSortedData.slice(Math.max(0, startIndex), endIndex)
  const displayData = windowedSummaries.map((summary) => ({
    date: format(new Date(summary.date), 'MMM dd'),
    value: getSummaryMetricValue(summary, activeMetric),
    isSelected: summary.id === selectedSummaryId
  }))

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

  const renderTargetLabel = ({
    viewBox
  }: {
    viewBox?: { x?: number; y?: number; width?: number }
  }) => {
    if (!viewBox || viewBox.y === undefined || viewBox.width === undefined) return <g />
    const x = (viewBox.x ?? 0) + viewBox.width / 2
    const y = viewBox.y
    const labelValue = `Target ${
      activeMetric === 'calories' ? activeTarget.toLocaleString() : activeTarget
    }${config.unit}`
    const rectWidth = labelValue.length * 7.4 + 18

    return (
      <g>
        <rect
          x={x - rectWidth / 2}
          y={y - 11}
          width={rectWidth}
          height={22}
          fill={config.badgeFill}
          stroke={config.color}
          strokeWidth={1}
          rx={5}
        />
        <text x={x} y={y + 4} textAnchor="middle" fill="#ffffff" fontSize={12} fontWeight={500}>
          {labelValue}
        </text>
      </g>
    )
  }

  const dateRange =
    displayData.length > 0
      ? `${displayData[0].date} - ${displayData[displayData.length - 1].date}`
      : 'No data in this range'
  const yHeadroom = activeMetric === 'calories' ? 250 : 20

  return (
    <div className={`w-full ${className}`}>
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3',
          compact ? 'mx-4 mb-2 mt-3' : 'mb-4'
        )}>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
              <span>{compact ? 'Protein History' : 'Metric Trend'}</span>
              {!compact && <PixelBarsIcon width={15} height={15} animated />}
            </h4>
            {!compact && range !== 'all' && (
              <div className="inline-flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Previous period"
                  onClick={() => setRangeOffset((prev) => prev + 1)}
                  className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground dark:hover:bg-white/10">
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Next period"
                  disabled={rangeOffset === 0}
                  onClick={() => setRangeOffset((prev) => Math.max(0, prev - 1))}
                  className="inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-black/10 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35 dark:hover:bg-white/10">
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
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
                  {key === 'protein' ? (
                    <PixelProteinIcon width={12} height={12} />
                  ) : key === 'calories' ? (
                    <PixelFlameIcon width={11} height={12} />
                  ) : (
                    <PixelCarbIcon width={12} height={12} />
                  )}
                  {item.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {!compact && (
        <ChartKpiStrip
          activeMetric={activeMetric}
          color={config.color}
          activeTarget={activeTarget}
          latestSummary={latestSummary}
          latestValue={latestValue}
          roundedLatestVsPrevPct={roundedLatestVsPrevPct}
          displayData={displayData}
          windowAverage={windowAverage}
          roundedAvgVsTargetPct={roundedAvgVsTargetPct}
          isAvgOnTarget={isAvgOnTarget}
          hitDays={hitDays}
          isGoalHit={isGoalHit}
          isLoading={effectiveLoading}
          formatMetricValue={formatMetricValue}
        />
      )}

      {effectiveLoading ? (
        <div className="flex h-[240px] items-end gap-4 overflow-hidden rounded-xl bg-black/5 px-4 pb-6 pt-8 dark:bg-[#19191f]">
          {[45, 70, 55, 85, 60, 75, 50].map((height, index) => (
            <div
              key={index}
              className="flex-1 animate-pulse rounded-t bg-black/10 dark:bg-white/[0.08]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center rounded-xl bg-black/5 px-4 text-center text-sm text-muted-foreground dark:bg-[#19191f]">
          No saved days in this range yet.
        </div>
      ) : (
        <div className={compact ? 'h-[220px] w-full' : 'h-[260px] w-full'}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={displayData} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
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
                width={38}
                stroke="#666"
                fontSize={12}
                domain={[
                  0,
                  (dataMax: number) => Math.ceil(Math.max(dataMax || 0, activeTarget) + yHeadroom)
                ]}
              />
              <Tooltip
                cursor={{ stroke: 'rgba(255,255,255,0.22)', strokeDasharray: '2 3' }}
                content={<CustomTooltip metric={activeMetric} />}
              />
              {activeTarget > 0 && (
                <ReferenceLine
                  y={activeTarget}
                  stroke={config.color}
                  strokeDasharray="3 3"
                  isFront={true}
                  ifOverflow="extendDomain"
                  label={renderTargetLabel}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                stroke={config.color}
                strokeWidth={2.2}
                animationDuration={750}
                animationEasing="ease-out"
                dot={<CustomDot color={config.color} />}
                activeDot={{ r: 7, fill: config.color, stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {compact && allSortedData.length > entriesPerPage && (
        <div className="my-2 flex items-center justify-center gap-4 pt-1">
          <button
            type="button"
            onClick={() => startIndex > 0 && setPageOffset(safePageOffset + 1)}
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
            onClick={() => safePageOffset > 0 && setPageOffset(Math.max(0, safePageOffset - 1))}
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
