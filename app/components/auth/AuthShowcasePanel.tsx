'use client'

import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import { PixelFlameIcon } from '@/app/components/brand-mark'

export type AuthShowcaseSlide = 'cadence' | 'sandbox' | 'mosaic'

const SLIDE_DURATION_MS = 8000

const CADENCE_DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'TDY'] as const
const CADENCE_BLOCKS = [5, 3, 5, 6, 4, 6, 5] as const
const CADENCE_PROTEIN = [162, 144, 158, 166, 151, 170, 148] as const
const PROTEIN_TARGET = 155

const SANDBOX_FOODS = [
  { name: 'Steak', detail: '150g · 38g protein', cal: 270, pro: 38, carb: 0 },
  { name: 'Shake', detail: '30g · 24g protein', cal: 120, pro: 24, carb: 3 },
  { name: 'Berries', detail: '120g · 18g carbs', cal: 70, pro: 1, carb: 18 },
  { name: 'Oats', detail: '60g · 38g carbs', cal: 220, pro: 8, carb: 38 }
] as const

const INITIAL_SANDBOX = { cal: 1760, pro: 118, carb: 196 }
const SANDBOX_TARGETS = { cal: 2550, pro: 155, carb: 295 }

const MOSAIC_LEVELS = ['#1a1b20', '#163826', '#1d6439', '#2ea84b', '#84E83B'] as const
const LEVEL_LABELS = ['Rest', 'Partial · 62%', 'On Track · 78%', 'Close · 92%', 'Goal Hit · 100%'] as const
const MOSAIC_5X14 = [
  [2, 3, 4, 2, 1, 3, 4, 4, 3, 2, 4, 3, 4, 3],
  [1, 2, 4, 4, 3, 2, 3, 4, 2, 4, 4, 3, 2, 4],
  [4, 3, 1, 3, 4, 4, 2, 1, 3, 4, 3, 4, 4, 4],
  [2, 4, 4, 2, 1, 3, 4, 4, 3, 2, 4, 3, 4, 4],
  [3, 1, 2, 4, 3, 4, 4, 2, 3, 4, 4, 4, 4, 4]
] as const

const SLIDE_LABELS: Record<AuthShowcaseSlide, string> = {
  cadence: '7-DAY CADENCE',
  sandbox: '1-CLICK SANDBOX',
  mosaic: 'CONSISTENCY'
}

function SparkleNumber({ value, className }: { value: string; className?: string }) {
  return (
    <span className="group/kcal relative inline-flex cursor-default items-baseline">
      <svg
        width="8"
        height="8"
        viewBox="0 0 5 5"
        aria-hidden="true"
        style={{ shapeRendering: 'crispEdges' }}
        className="pointer-events-none absolute -right-2 -top-1 scale-50 opacity-0 transition-all duration-200 group-hover/kcal:scale-100 group-hover/kcal:opacity-100">
        <rect x="2" y="0" width="1" height="5" fill="#84E83B" />
        <rect x="0" y="2" width="5" height="1" fill="#FFB000" />
        <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
      </svg>
      <svg
        width="6"
        height="6"
        viewBox="0 0 5 5"
        aria-hidden="true"
        style={{ shapeRendering: 'crispEdges' }}
        className="pointer-events-none absolute -left-1.5 bottom-0.5 scale-50 opacity-0 transition-all delay-75 duration-200 group-hover/kcal:scale-100 group-hover/kcal:opacity-100">
        <rect x="2" y="0" width="1" height="5" fill="#FFB000" />
        <rect x="0" y="2" width="5" height="1" fill="#84E83B" />
        <rect x="2" y="2" width="1" height="1" fill="#FFFFFF" />
      </svg>
      <span
        className={[
          'transition-all duration-200 group-hover/kcal:text-white group-hover/kcal:drop-shadow-[0_0_14px_rgba(255,176,0,0.4)]',
          className
        ].join(' ')}>
        {value}
      </span>
    </span>
  )
}

export function AuthShowcasePanel({ initialSlide = 'cadence' }: { initialSlide?: AuthShowcaseSlide }) {
  const order: AuthShowcaseSlide[] =
    initialSlide === 'mosaic' ? ['mosaic', 'sandbox', 'cadence'] : ['cadence', 'sandbox', 'mosaic']

  const [stepIndex, setStepIndex] = useState(0)
  const [slideKey, setSlideKey] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const remainingRef = useRef(SLIDE_DURATION_MS)
  const startedAtRef = useRef(Date.now())

  const [hoveredBar, setHoveredBar] = useState<number | null>(null)
  const [sandbox, setSandbox] = useState(INITIAL_SANDBOX)
  const [flashedFood, setFlashedFood] = useState<string | null>(null)
  const [hoveredMacro, setHoveredMacro] = useState<'pro' | 'carb' | null>(null)
  const [hoveredCell, setHoveredCell] = useState<{ day: number; lvl: number } | null>(null)
  const [streakSpotlight, setStreakSpotlight] = useState(false)

  const activeSlide = order[stepIndex]

  const goToIndex = (nextIdx: number) => {
    const wrapped = (nextIdx + order.length) % order.length
    remainingRef.current = SLIDE_DURATION_MS
    startedAtRef.current = Date.now()
    setStepIndex(wrapped)
    setSlideKey((k) => k + 1)
    setHoveredBar(null)
    setHoveredCell(null)
    setStreakSpotlight(false)
  }

  useEffect(() => {
    if (isPaused) return
    startedAtRef.current = Date.now()
    const timeout = window.setTimeout(() => {
      remainingRef.current = SLIDE_DURATION_MS
      setStepIndex((prev) => (prev + 1) % order.length)
      setSlideKey((k) => k + 1)
    }, remainingRef.current)

    return () => {
      window.clearTimeout(timeout)
      const elapsed = Date.now() - startedAtRef.current
      remainingRef.current = Math.max(250, remainingRef.current - elapsed)
    }
  }, [isPaused, stepIndex, slideKey, order.length])

  const calPct = Math.min(100, Math.round((sandbox.cal / SANDBOX_TARGETS.cal) * 100))
  const calLeft = Math.max(0, SANDBOX_TARGETS.cal - sandbox.cal)
  const proPct = Math.min(100, Math.round((sandbox.pro / SANDBOX_TARGETS.pro) * 100))
  const proLeft = Math.max(0, SANDBOX_TARGETS.pro - sandbox.pro)
  const carbPct = Math.min(100, Math.round((sandbox.carb / SANDBOX_TARGETS.carb) * 100))
  const carbLeft = Math.max(0, SANDBOX_TARGETS.carb - sandbox.carb)

  const handleLogFood = (food: (typeof SANDBOX_FOODS)[number]) => {
    setSandbox((prev) => ({
      cal: prev.cal + food.cal,
      pro: prev.pro + food.pro,
      carb: prev.carb + food.carb
    }))
    setFlashedFood(food.name)
    window.setTimeout(() => setFlashedFood((cur) => (cur === food.name ? null : cur)), 550)
  }

  return (
    <aside
      aria-label="Gram interactive product preview"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false)
        setHoveredBar(null)
        setHoveredCell(null)
        setHoveredMacro(null)
        setStreakSpotlight(false)
      }}
      className="relative hidden flex-col justify-between bg-[#101014] p-7 lg:flex lg:p-8">
      {/* Top Controls Bar: Slide label + inline pill progress bar + < > steppers */}
      <div className="mb-4 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em]">
        <div className="flex items-center gap-2 text-zinc-500">
          <span className="text-zinc-300">{SLIDE_LABELS[activeSlide]}</span>
          {isPaused && <span className="text-[#84E83B]/80">· PAUSED</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="mr-1 flex items-center gap-1.5">
            {order.map((slide, idx) => {
              const active = idx === stepIndex
              return (
                <button
                  key={slide}
                  type="button"
                  aria-label={`Show ${SLIDE_LABELS[slide]}`}
                  onClick={() => goToIndex(idx)}
                  className={[
                    'relative h-1.5 overflow-hidden rounded-full transition-all duration-200',
                    active ? 'w-7 bg-white/15' : 'w-1.5 bg-white/20 hover:bg-white/45'
                  ].join(' ')}>
                  {active && (
                    <span
                      key={slideKey}
                      className="animate-gram-timer-fill absolute inset-0 block rounded-full bg-[#84E83B]"
                      style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
                    />
                  )}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            aria-label="Previous preview"
            onClick={() => goToIndex(stepIndex - 1)}
            className="flex h-6 w-6 items-center justify-center rounded border border-white/10 bg-[#141419] text-zinc-400 transition-colors hover:border-white/25 hover:text-white">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next preview"
            onClick={() => goToIndex(stepIndex + 1)}
            className="flex h-6 w-6 items-center justify-center rounded border border-white/10 bg-[#141419] text-zinc-400 transition-colors hover:border-white/25 hover:text-white">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Slide Content */}
      <div key={slideKey} className="animate-gram-auth-slide-in flex flex-1 flex-col justify-between gap-4">
        {activeSlide === 'cadence' && (
          <>
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                Gram Workspace
              </div>
              <p className="text-[22px] font-bold leading-[1.2] tracking-[-0.03em] text-white">
                Log a full day of <span className="text-[#FFB000]">calories</span>,{' '}
                <span className="text-[#38BDF8]">protein</span>, and{' '}
                <span className="text-[#84E83B]">carbs</span> in under 30 seconds.
              </p>
            </div>

            <div className="border border-white/[0.08] bg-[#141419] p-4">
              <div className="mb-6 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                <span className="text-zinc-500">7-Day Cadence</span>
                <div className="flex items-center gap-2.5 text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-[#FFB000]" />
                    Cal
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-1.5 bg-[#38BDF8]" />
                    Protein
                  </span>
                  <span className="text-[#84E83B]">5/7 HIT</span>
                </div>
              </div>
              <div
                className="flex h-[94px] items-end justify-between gap-2"
                onMouseLeave={() => setHoveredBar(null)}>
                {CADENCE_BLOCKS.map((count, colIdx) => {
                  const pro = CADENCE_PROTEIN[colIdx]
                  const delta = pro - PROTEIN_TARGET
                  const hit = delta >= 0
                  const isHovered = hoveredBar === colIdx
                  const isDimmed = hoveredBar !== null && !isHovered

                  return (
                    <div
                      key={CADENCE_DAYS[colIdx]}
                      onMouseEnter={() => setHoveredBar(colIdx)}
                      className={[
                        'relative flex flex-1 cursor-default flex-col-reverse gap-1 transition-all duration-150',
                        isDimmed ? 'opacity-35' : 'opacity-100',
                        isHovered ? '-translate-y-0.5 brightness-110' : ''
                      ].join(' ')}>
                      <div
                        className={[
                          'pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded border bg-[#121216] px-1.5 py-0.5 font-mono text-[10px] tabular-nums shadow-lg transition-all duration-150',
                          hit
                            ? 'border-[#84E83B]/40 text-[#84E83B]'
                            : 'border-[#FFB000]/40 text-[#FFB000]',
                          isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                        ].join(' ')}>
                        <span className="font-semibold text-white">{pro}g</span> ·{' '}
                        {hit ? `+${delta}g` : `${delta}g`}
                      </div>
                      {Array.from({ length: count }).map((_, rowIdx) => {
                        let color = '#FFB000'
                        if (rowIdx === count - 1 && hit) color = '#84E83B'
                        else if (rowIdx >= Math.floor(count / 2)) color = '#38BDF8'
                        const riseDelayMs = 160 + colIdx * 52 + rowIdx * 48
                        const pulseDelayMs = 1180 + colIdx * 220
                        return (
                          <div
                            key={rowIdx}
                            className="animate-gram-eq-vu-rise h-2.5 w-full"
                            style={
                              {
                                backgroundColor: color,
                                '--eq-rise-delay': `${riseDelayMs}ms`,
                                '--eq-pulse-delay': `${pulseDelayMs}ms`
                              } as CSSProperties
                            }
                          />
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              <div className="mt-2.5 grid grid-cols-7 gap-2 text-center font-mono text-[10px] text-zinc-600">
                {CADENCE_DAYS.map((day, idx) => (
                  <span
                    key={day}
                    className={
                      hoveredBar === idx
                        ? 'font-semibold text-[#84E83B]'
                        : idx === 6
                          ? 'font-semibold text-zinc-200'
                          : undefined
                    }>
                    {day}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between border border-white/[0.08] bg-[#141419] px-3.5 py-2.5 font-mono text-[11px] tabular-nums">
                <span className="text-zinc-400">7-DAY AVG PROTEIN</span>
                <span className="text-[#84E83B]">157g · +2g OVER GOAL</span>
              </div>
              <div className="flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.06em]">
                <span className="border border-white/[0.08] bg-[#141419] px-2.5 py-1.5 text-zinc-200">
                  1-Click Log
                </span>
                <span className="border border-white/[0.08] bg-[#141419] px-2.5 py-1.5 text-zinc-200">
                  Custom BMI Goals
                </span>
                <span className="border border-[#84E83B]/30 bg-[#84E83B]/10 px-2.5 py-1.5 text-[#84E83B]">
                  Guest Demo
                </span>
              </div>
            </div>
          </>
        )}

        {activeSlide === 'sandbox' && (
          <>
            <div className="border border-white/[0.08] bg-[#141419] p-4 tabular-nums">
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="text-zinc-400">DAILY ENERGY</span>
                <div className="flex items-center gap-2">
                  <span className="text-[#FFB000]">
                    {calLeft > 0 ? `${calPct}% · ${calLeft} left` : `${calPct}% · Goal hit!`}
                  </span>
                  {sandbox.cal !== INITIAL_SANDBOX.cal && (
                    <button
                      type="button"
                      aria-label="Reset sandbox"
                      onClick={() => setSandbox(INITIAL_SANDBOX)}
                      className="text-zinc-500 transition-colors hover:text-white">
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <SparkleNumber
                  value={sandbox.cal.toLocaleString()}
                  className="text-3xl font-bold tracking-tight text-white"
                />
                <span className="font-mono text-xs text-zinc-500">/ 2,550 kcal</span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-white/[0.08]">
                <div
                  className="h-full bg-gradient-to-r from-[#FF7A00] via-[#FFB000] to-[#FACC15] transition-all duration-300"
                  style={{ width: `${calPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-500">
                <span>Tap +1 to log food</span>
                {flashedFood && <span className="text-[#84E83B]">LOGGED {flashedFood.toUpperCase()} +1</span>}
              </div>
              {SANDBOX_FOODS.map((food) => {
                const isFlashed = flashedFood === food.name
                return (
                  <button
                    key={food.name}
                    type="button"
                    onClick={() => handleLogFood(food)}
                    className={[
                      'flex w-full items-center justify-between gap-2 border px-3 py-2 text-left text-xs transition-all duration-150 active:scale-[0.99]',
                      isFlashed
                        ? 'border-[#84E83B]/65 bg-[#84E83B]/10'
                        : 'border-white/[0.08] bg-[#141419] hover:border-[#84E83B]/45 hover:bg-[#181820]'
                    ].join(' ')}>
                    <div className="min-w-0 truncate">
                      <span className="font-medium text-white">{food.name}</span>
                      <span className="ml-2 font-mono text-[10px] text-zinc-500">{food.detail}</span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap rounded bg-[#84E83B]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#84E83B]">
                      +1 · {food.cal} cal
                    </span>
                  </button>
                )
              })}
            </div>

            <div
              className="grid grid-cols-2 gap-3 border border-white/[0.08] bg-[#141419] p-3.5 tabular-nums"
              onMouseLeave={() => setHoveredMacro(null)}>
              <div
                onMouseEnter={() => setHoveredMacro('pro')}
                className={[
                  'cursor-default transition-opacity duration-150',
                  hoveredMacro === 'carb' ? 'opacity-40' : 'opacity-100'
                ].join(' ')}>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-zinc-400">PROTEIN</span>
                  <span className="text-[#38BDF8]">
                    {hoveredMacro === 'pro'
                      ? `${proLeft}g left · ${proPct}%`
                      : `${sandbox.pro}/${SANDBOX_TARGETS.pro}g`}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-white/[0.08]">
                  <div
                    className="h-full bg-[#38BDF8] transition-all duration-300"
                    style={{ width: `${proPct}%` }}
                  />
                </div>
              </div>
              <div
                onMouseEnter={() => setHoveredMacro('carb')}
                className={[
                  'cursor-default transition-opacity duration-150',
                  hoveredMacro === 'pro' ? 'opacity-40' : 'opacity-100'
                ].join(' ')}>
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-zinc-400">CARBS</span>
                  <span className="text-[#84E83B]">
                    {hoveredMacro === 'carb'
                      ? `${carbLeft}g left · ${carbPct}%`
                      : `${sandbox.carb}/${SANDBOX_TARGETS.carb}g`}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden bg-white/[0.08]">
                  <div
                    className="h-full bg-[#84E83B] transition-all duration-300"
                    style={{ width: `${carbPct}%` }}
                  />
                </div>
              </div>
            </div>
          </>
        )}

        {activeSlide === 'mosaic' && (
          <>
            <div>
              <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.08em]">
                <span className="text-zinc-500">Consistency Momentum</span>
                <button
                  type="button"
                  onMouseEnter={() => setStreakSpotlight(true)}
                  onMouseLeave={() => setStreakSpotlight(false)}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#84E83B] transition-colors hover:bg-[#84E83B]/15">
                  <PixelFlameIcon width={9} height={11} className="animate-gram-flame" />
                  <span>89% HIT RATE</span>
                </button>
              </div>
              <div className="text-3xl font-bold tracking-[-0.03em] text-white">
                12-day <span className="text-[#84E83B]">streak</span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Every day you hit protein and calorie targets lights up your grid.
              </p>
            </div>

            <div className="border border-white/[0.08] bg-[#141419] p-4">
              <div className="space-y-1.5" onMouseLeave={() => setHoveredCell(null)}>
                {MOSAIC_5X14.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="grid gap-1.5"
                    style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}>
                    {row.map((lvl, cIdx) => {
                      const day = rIdx * 14 + cIdx + 1
                      const isStreakDay = day > 58
                      const dimmed = streakSpotlight && !isStreakDay
                      const delayMs = Math.round(50 + (cIdx + rIdx * 1.6) * 28)
                      return (
                        <div
                          key={cIdx}
                          onMouseEnter={() => setHoveredCell({ day, lvl })}
                          className={[
                            'animate-gram-matrix-cell-in aspect-square cursor-pointer rounded-[2px] transition-all duration-150 hover:z-10 hover:scale-125 hover:ring-1 hover:ring-white/70',
                            dimmed ? 'opacity-20' : ''
                          ].join(' ')}
                          style={{
                            backgroundColor: MOSAIC_LEVELS[lvl],
                            animationDelay: `${delayMs}ms`,
                            boxShadow: lvl === 4 ? '0 0 6px rgba(132,232,59,0.28)' : undefined
                          }}
                        />
                      )
                    })}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em]">
                <span className={hoveredCell || streakSpotlight ? 'text-[#84E83B]' : 'text-zinc-500'}>
                  {streakSpotlight
                    ? 'ACTIVE 12-DAY STREAK'
                    : hoveredCell
                      ? `DAY ${hoveredCell.day} · ${LEVEL_LABELS[hoveredCell.lvl]}`
                      : 'LAST 70 DAYS'}
                </span>
                <span className="text-[#84E83B]">GOAL HIT</span>
              </div>
            </div>

            <div className="space-y-3 border border-white/[0.08] bg-[#141419] p-4 tabular-nums">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-500">Daily Energy</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5 font-mono text-sm">
                    <SparkleNumber value="2,140" className="font-bold text-white" />
                    <span className="text-[11px] text-zinc-500">/ 2,550 kcal</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[10px] uppercase text-zinc-500">Best Streak</div>
                  <div className="mt-0.5 font-mono text-sm font-bold text-[#84E83B]">19 days</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-2.5">
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[10px]">
                    <span className="text-zinc-400">PROTEIN</span>
                    <span className="text-[#38BDF8]">148/155g</span>
                  </div>
                  <div className="h-1 w-full bg-white/[0.08]">
                    <div className="h-full bg-[#38BDF8]" style={{ width: '95%' }} />
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between font-mono text-[10px]">
                    <span className="text-zinc-400">CARBS</span>
                    <span className="text-[#84E83B]">238/295g</span>
                  </div>
                  <div className="h-1 w-full bg-white/[0.08]">
                    <div className="h-full bg-[#84E83B]" style={{ width: '81%' }} />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  )
}
