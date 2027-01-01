'use client'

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
import { cn } from '@/lib/utils'
import { ChartMetric } from './chart-kpi-strip'

export const METRIC_CONFIG: Record<
  ChartMetric,
  { label: string; unit: string; color: string; badgeFill: string }
> = {
  protein: { label: 'Protein', unit: 'g', color: '#38BDF8', badgeFill: '#12304a' },
  calories: { label: 'Calories', unit: ' cal', color: '#FFB000', badgeFill: '#452b08' },
  carbs: { label: 'Carbs', unit: 'g', color: '#84E83B', badgeFill: '#1b3514' }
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
    <div className="rounded-lg border border-hairline bg-popover px-3 py-2 font-mono text-xs shadow-lg">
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

interface ProteinLineCanvasProps {
  displayData: Array<{ date: string; value: number; isSelected: boolean }>
  activeMetric: ChartMetric
  activeTarget: number
  compact: boolean
}

export function ProteinLineCanvas({
  displayData,
  activeMetric,
  activeTarget,
  compact
}: ProteinLineCanvasProps) {
  const config = METRIC_CONFIG[activeMetric]
  const yHeadroom = activeMetric === 'calories' ? 250 : 20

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

  return (
    <div
      className={cn(
        compact
          ? 'h-[220px] w-full'
          : 'h-[250px] w-full rounded-lg border border-black/[0.06] bg-surface-inset px-2 pb-2 pt-3 dark:border-white/[0.07]'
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
  )
}
