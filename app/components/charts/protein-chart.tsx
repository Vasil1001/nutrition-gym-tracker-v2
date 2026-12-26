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
import { ChartMetric } from './chart-kpi-strip'
import { MacroEqualizerPanel } from './macro-equalizer-panel'

type ChartView = 'line' | 'equalizer'

const METRIC_CONFIG: Record<
  ChartMetric,
  { label: string; unit: string; color: string; badgeFill: string }
> = {
  protein: { label: 'Protein', unit: 'g', color: '#38BDF8', badgeFill: '#12304a' },
  calories: { label: 'Calories', unit: ' cal', color: '#FFB000', badgeFill: '#452b08' },
  carbs: { label: 'Carbs', unit: 'g', color: '#84E83B', badgeFill: '#1b3514' }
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

function formatYAxisTick(value: number, metric: ChartMetric): string {
  if (metric === 'calories') {
    if (value >= 1000) return `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`
    return `${Math.round(value)}`
  }
  return `${Math.round(value)}g`
}

const PixelNodeDot = ({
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
  const size = payload?.isSelected ? 10 : 7
  return (
    <rect
      x={cx - size / 2}
      y={cy - size / 2}
      width={size}
      height={size}
      fill={color}
      stroke={payload?.isSelected ? '#ffffff' : '#19191f'}
      strokeWidth={payload?.isSelected ? 2 : 1}
      style={{ shapeRendering: 'crispEdges' }}
    />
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
    <div className="rounded-lg border border-black/10 bg-popover px-3 py-2 font-mono text-xs shadow-lg dark:border-white/[0.12]">
      <p className="mb-0.5 text-[11px] text-muted-foreground">{label}</p>
      <p className="font-semibold tabular-nums">
        <span style={{ color: config.color }}>
          {formatted}
          {config.unit}
        </span>
        <span className="ml-1.5 font-normal text-muted-foreground">
          {config.label.toLowerCase()}
        </span>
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
  const [view, setView] = useState<ChartView>('line')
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

  const renderTargetLabel = ({
    viewBox
  }: {
    viewBox?: { x?: number; y?: number; width?: number }
  }) => {
    if (!viewBox || viewBox.y === undefined || viewBox.width === undefined) return <g />
    const x = (viewBox.x ?? 0) + viewBox.width / 2
    const y = viewBox.y
    const labelValue = `TARGET ${
      activeMetric === 'calories' ? activeTarget.toLocaleString() : activeTarget
    }${config.unit.toUpperCase()}`
    const rectWidth = labelValue.length * 6.8 + 16
    return (
      <g>
        <rect
          x={x - rectWidth / 2}
          y={y - 10}
          width={rectWidth}
          height={20}
          fill={config.badgeFill}
          stroke={config.color}
          strokeWidth={1}
          rx={3}
        />
        <text
          x={x}
          y={y + 3.5}
          textAnchor="middle"
          fill="#ffffff"
          fontSize={10}
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontWeight={600}>
          {labelValue}
        </text>
      </g>
    )
  }

  const dateRange =
    displayData.length > 0
      ? `${displayData[0].date} – ${displayData[displayData.length - 1].date}`
      : 'No data in this range'
  const yHeadroom = activeMetric === 'calories' ? 250 : 20

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-2.5',
          compact ? 'mx-4 mb-2 mt-3' : 'mb-3.5'
        )}>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <PixelBarsIcon width={14} height={14} animated={!compact} />
              <span>
                {compact
                  ? 'Protein History'
                  : view === 'equalizer'
                    ? '7-Day Macro Cadence'
                    : `${config.label} Trend`}
              </span>
            </h2>
            {!compact && view === 'line' && range !== 'all' && (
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
          {!compact && (
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              {effectiveLoading
                ? 'Loading history...'
                : view === 'equalizer'
                  ? 'Stacked daily macro cadence · click prev/next to browse weeks'
                  : `${dateRange} · ${displayData.length} logged ${displayData.length === 1 ? 'day' : 'days'}`}
            </p>
          )}
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center gap-2">
            {view === 'line' && (
              <div
                role="group"
                aria-label="Select nutrition metric"
                className="inline-flex items-center rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#19191f]">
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
                        'inline-flex items-center gap-1.5 rounded-[4px] px-2 py-1 font-mono text-[11px] font-medium transition-colors',
                        active
                          ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                          : 'text-muted-foreground hover:text-foreground'
                      )}>
                      {key === 'protein' ? (
                        <PixelProteinIcon width={11} height={11} />
                      ) : key === 'calories' ? (
                        <PixelFlameIcon width={10} height={11} />
                      ) : (
                        <PixelCarbIcon width={11} height={11} />
                      )}
                      {item.label}
                    </button>
                  )
                })}
              </div>
            )}

            <div
              role="group"
              aria-label="Select chart view"
              className="inline-flex items-center rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#19191f]">
              {(
                [
                  { key: 'line', label: 'Line' },
                  { key: 'equalizer', label: 'Equalizer' }
                ] as const
              ).map((option) => (
                <button
                  key={option.key}
                  type="button"
                  aria-pressed={view === option.key}
                  onClick={() => setView(option.key)}
                  className={cn(
                    'rounded-[4px] px-2 py-1 font-mono text-[11px] font-medium transition-colors',
                    view === option.key
                      ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {!compact && view === 'equalizer' ? (
        <MacroEqualizerPanel
          summaries={data}
          targets={{
            calories: targets.calories.target,
            protein: targets.protein.target
          }}
          isLoading={effectiveLoading}
          showHeader={false}
        />
      ) : effectiveLoading ? (
        <div className="flex h-[240px] items-end gap-4 overflow-hidden rounded-lg border border-black/[0.06] bg-white px-4 pb-6 pt-8 dark:border-white/[0.07] dark:bg-[#19191f]">
          {[45, 70, 55, 85, 60, 75, 50].map((height, index) => (
            <div
              key={index}
              className="flex-1 animate-pulse rounded-t bg-black/10 dark:bg-white/[0.08]"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      ) : displayData.length === 0 ? (
        <div className="flex h-[240px] items-center justify-center rounded-lg border border-black/[0.06] bg-white px-4 text-center font-mono text-xs text-muted-foreground dark:border-white/[0.07] dark:bg-[#19191f]">
          No saved days in this range yet.
        </div>
      ) : (
        <div
          className={cn(
            compact
              ? 'h-[220px] w-full'
              : 'h-[250px] w-full rounded-lg border border-black/[0.06] bg-white px-2 pb-2 pt-3 dark:border-white/[0.07] dark:bg-[#19191f]'
          )}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={displayData} margin={{ top: 14, right: 12, left: 0, bottom: 2 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#666"
                axisLine={{ stroke: 'rgba(255,255,255,0.09)' }}
                tickLine={false}
                fontSize={11}
                interval="preserveStartEnd"
                minTickGap={18}
                tick={({ x, y, payload }) => (
                  <g transform={`translate(${x},${y})`}>
                    <text
                      x={0}
                      y={0}
                      dy={15}
                      textAnchor="middle"
                      fontFamily="ui-monospace, SFMono-Regular, monospace"
                      fill={displayData[payload.index]?.isSelected ? config.color : '#888'}
                      fontSize={11}>
                      {payload.value}
                    </text>
                  </g>
                )}
              />
              <YAxis
                width={44}
                stroke="#666"
                axisLine={false}
                tickLine={false}
                fontSize={11}
                tickFormatter={(val: number) => formatYAxisTick(val, activeMetric)}
                tick={{ fontFamily: 'ui-monospace, SFMono-Regular, monospace', fill: '#888' }}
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
                  strokeDasharray="4 4"
                  isFront
                  ifOverflow="extendDomain"
                  label={renderTargetLabel}
                />
              )}
              <Line
                type="monotone"
                dataKey="value"
                stroke={config.color}
                strokeWidth={2}
                animationDuration={650}
                animationEasing="ease-out"
                dot={<PixelNodeDot color={config.color} />}
                activeDot={{ r: 5, fill: config.color, stroke: '#fff', strokeWidth: 2 }}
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
