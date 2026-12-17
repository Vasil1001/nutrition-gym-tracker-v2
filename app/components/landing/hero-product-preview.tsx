'use client'

import { useState } from 'react'
import { SemiCircleGauge } from './semi-circle-gauge'
import { cn } from '@/lib/utils'

type PreviewMode = 'training' | 'cut'

interface PreviewPreset {
  label: string
  calories: { current: number; target: number }
  protein: { current: number; target: number }
  carbs: { current: number; target: number }
  proteinDays: { day: string; value: number }[]
  meals: { name: string; servings: string; protein: string; calories: string }[]
  bmi: { value: number; status: string; positionPct: number }
}

const PREVIEW_PRESETS: Record<PreviewMode, PreviewPreset> = {
  training: {
    label: 'Training Day',
    calories: { current: 2140, target: 2550 },
    protein: { current: 148, target: 155 },
    carbs: { current: 238, target: 295 },
    proteinDays: [
      { day: 'Mon', value: 162 },
      { day: 'Tue', value: 144 },
      { day: 'Wed', value: 158 },
      { day: 'Thu', value: 166 },
      { day: 'Fri', value: 151 },
      { day: 'Sat', value: 170 },
      { day: 'Today', value: 148 }
    ],
    meals: [
      { name: 'Chicken Breast', servings: 'x2 · 200g', protein: '62g protein', calories: '330 cal' },
      { name: 'Salmon', servings: 'x1 · 113g', protein: '23g protein', calories: '206 cal' },
      { name: 'Greek Yogurt', servings: 'x2 · 340g', protein: '35g protein', calories: '200 cal' },
      { name: 'White Rice', servings: 'x3 · 300g', protein: '8g protein', calories: '387 cal' }
    ],
    bmi: { value: 23.1, status: 'Normal weight', positionPct: 40.5 }
  },
  cut: {
    label: 'Cut Day',
    calories: { current: 1620, target: 1900 },
    protein: { current: 142, target: 145 },
    carbs: { current: 132, target: 180 },
    proteinDays: [
      { day: 'Mon', value: 148 },
      { day: 'Tue', value: 136 },
      { day: 'Wed', value: 152 },
      { day: 'Thu', value: 146 },
      { day: 'Fri', value: 149 },
      { day: 'Sat', value: 155 },
      { day: 'Today', value: 142 }
    ],
    meals: [
      { name: 'Chicken Breast', servings: 'x2 · 200g', protein: '62g protein', calories: '330 cal' },
      { name: 'Eggs', servings: 'x3 · 150g', protein: '19g protein', calories: '216 cal' },
      { name: 'Greek Yogurt', servings: 'x2 · 340g', protein: '35g protein', calories: '200 cal' },
      { name: 'Broccoli', servings: 'x2 · 170g', protein: '5g protein', calories: '62 cal' }
    ],
    bmi: { value: 22.4, status: 'Normal weight', positionPct: 37 }
  }
}

export function HeroProductPreview() {
  const [mode, setMode] = useState<PreviewMode>('training')
  const preset = PREVIEW_PRESETS[mode]

  const calPct = Math.round((preset.calories.current / preset.calories.target) * 100)
  const proteinTarget = preset.protein.target

  // Build crisp SVG polyline coordinates for the 7-day protein trend
  const chartW = 320
  const chartH = 92
  const padX = 14
  const padY = 12
  const minVal = 110
  const maxVal = 185

  const points = preset.proteinDays.map((entry, idx) => {
    const x = padX + (idx / (preset.proteinDays.length - 1)) * (chartW - padX * 2)
    const normalized = (entry.value - minVal) / (maxVal - minVal)
    const y = chartH - padY - Math.max(0, Math.min(1, normalized)) * (chartH - padY * 2)
    return { ...entry, x, y, hit: entry.value >= proteinTarget }
  })

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ')

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH} L ${points[0].x.toFixed(1)} ${chartH} Z`

  const targetNormalized = (proteinTarget - minVal) / (maxVal - minVal)
  const targetY = chartH - padY - Math.max(0, Math.min(1, targetNormalized)) * (chartH - padY * 2)
  const hitCount = points.filter((p) => p.hit).length

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Delicate ambient rim glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-6 -top-6 h-40 rounded-full bg-gradient-to-r from-blue-500/15 via-emerald-500/15 to-amber-500/15 blur-3xl"
      />

      {/* Sleek obsidian frame */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0a0a0e]/95 shadow-[0_28px_90px_rgba(0,0,0,0.9)] backdrop-blur-xl">
        {/* Top specular highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
        />

        {/* Minimal preview header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="text-xs font-medium tracking-tight text-zinc-300">
              Live Daily Macro Dashboard
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Preview nutrition day preset"
            className="inline-flex items-center rounded-full border border-white/[0.08] bg-white/[0.03] p-0.5 text-[11px]">
            {(['training', 'cut'] as const).map((key) => {
              const active = mode === key
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(key)}
                  className={cn(
                    'rounded-full px-3 py-1 font-medium transition-colors',
                    active
                      ? 'bg-white text-black shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  )}>
                  {PREVIEW_PRESETS[key].label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Preview body */}
        <div className="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-12">
          {/* Left focal module: Hero semi-circle calorie gauge + paired protein/carbs semi-circles */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 md:col-span-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="font-medium text-zinc-200">Daily Energy</span>
              <span className="tabular-nums text-zinc-500">
                {Math.max(0, preset.calories.target - preset.calories.current)} kcal left
              </span>
            </div>

            <div className="my-4 flex justify-center">
              <SemiCircleGauge
                value={preset.calories.current}
                target={preset.calories.target}
                label="Calories"
                unit="kcal"
                color="#FF9800"
                accentColor="#FBBF24"
                size="lg"
                showTicks
                subtitle={`${calPct}% of daily goal`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-4">
              <SemiCircleGauge
                value={preset.protein.current}
                target={preset.protein.target}
                label="Protein"
                unit="g"
                color="#2196F3"
                accentColor="#38BDF8"
                size="sm"
              />
              <SemiCircleGauge
                value={preset.carbs.current}
                target={preset.carbs.target}
                label="Carbs"
                unit="g"
                color="#4CAF50"
                accentColor="#34D399"
                size="sm"
              />
            </div>
          </div>

          {/* Right column: 7-Day Protein Trend + Logged Foods & BMI bar */}
          <div className="flex flex-col gap-4 md:col-span-7">
            {/* 7-Day Protein History Sparkline */}
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-zinc-200">7-Day Protein Consistency</p>
                  <p className="text-[11px] text-zinc-500">
                    Target {proteinTarget}g / day · Personalized daily goal
                  </p>
                </div>
                <span className="rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-blue-300">
                  {hitCount}/7 days hit
                </span>
              </div>

              <svg
                viewBox={`0 0 ${chartW} ${chartH + 18}`}
                className="h-[112px] w-full overflow-visible"
                aria-hidden="true">
                <defs>
                  <linearGradient id="previewProteinFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2196F3" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#2196F3" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Target reference line */}
                <line
                  x1={padX}
                  y1={targetY}
                  x2={chartW - padX}
                  y2={targetY}
                  stroke="#38BDF8"
                  strokeOpacity="0.4"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />

                {/* Area gradient */}
                <path d={areaPath} fill="url(#previewProteinFill)" />

                {/* Trend line */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data dots + day labels */}
                {points.map((pt) => (
                  <g key={pt.day}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={pt.day === 'Today' ? 4.5 : 3.2}
                      fill={pt.hit ? '#38BDF8' : '#18181b'}
                      stroke="#38BDF8"
                      strokeWidth={pt.day === 'Today' ? 2 : 1.5}
                    />
                    <text
                      x={pt.x}
                      y={chartH + 14}
                      textAnchor="middle"
                      fill={pt.day === 'Today' ? '#e4e4e7' : '#71717a'}
                      fontSize="9.5"
                      fontWeight={pt.day === 'Today' ? 600 : 400}>
                      {pt.day}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Logged Today + BMI strip */}
            <div className="flex flex-1 flex-col justify-between rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-200">Quick-Logged Meals</span>
                <span className="text-[11px] text-zinc-500">Same-day auto-merge</span>
              </div>

              <div className="space-y-2">
                {preset.meals.map((meal) => (
                  <div
                    key={meal.name}
                    className="flex items-center justify-between rounded-xl border border-white/[0.05] bg-white/[0.02] px-3 py-2 text-xs">
                    <div className="flex items-center gap-2.5 truncate">
                      <span className="font-medium text-zinc-100">{meal.name}</span>
                      <span className="text-[11px] text-zinc-500">{meal.servings}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 tabular-nums">
                      <span className="font-medium text-sky-400">{meal.protein}</span>
                      <span className="text-zinc-400">{meal.calories}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compact BMI bar */}
              <div className="mt-4 border-t border-white/[0.06] pt-3">
                <div className="mb-1.5 flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">BMI Indicator</span>
                  <span className="font-medium tabular-nums text-emerald-400">
                    {preset.bmi.value.toFixed(1)} · {preset.bmi.status}
                  </span>
                </div>
                <div className="relative h-1.5 w-full rounded-full bg-white/[0.06]">
                  <div className="flex h-full w-full overflow-hidden rounded-full opacity-80">
                    <div className="h-full w-[17.5%] bg-blue-500" />
                    <div className="h-full w-[32.5%] bg-emerald-500" />
                    <div className="h-full w-[25%] bg-orange-500" />
                    <div className="h-full w-[25%] bg-red-500" />
                  </div>
                  <span
                    className="absolute top-1/2 h-3 w-1 -translate-y-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)] transition-all duration-500"
                    style={{ left: `${preset.bmi.positionPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
