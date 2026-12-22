'use client'

import { useEffect, useRef, useState } from 'react'
import { LandingDailyEnergyCard } from './landing-daily-energy-card'
import { LandingStreakCard } from './landing-streak-card'
import { LandingProteinTrendCard } from './landing-protein-trend-card'
import { LandingQuickMealsCard } from './landing-quick-meals-card'

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'TDY'] as const
const PROTEIN_SERIES = [162, 144, 158, 166, 151, 170, 148] as const
const EQUALIZER_ROWS = [5, 3, 5, 6, 4, 6, 5] as const
const PROTEIN_TARGET = 155

const CAPABILITIES = [
  { title: '1-Click Log', sub: 'Fast daily logging', highlight: false, accent: '#ffffff' },
  { title: 'Live Rings', sub: 'Real-time deltas', highlight: false, accent: '#FFB000' },
  { title: '7-Day Streak', sub: 'Protein chart', highlight: false, accent: '#38BDF8' },
  { title: 'Personal BMI', sub: 'Custom goals', highlight: false, accent: '#ffffff' },
  { title: 'Guest Mode', sub: 'Zero signup wall', highlight: true, accent: '#84E83B' }
] as const

export function HeroMacroEqualizer() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  return (
    <div className="relative z-20 mx-auto mt-11 w-full max-w-[740px]">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <span className="tracking-wider text-zinc-500">7-DAY MACRO CADENCE</span>
        <div className="flex items-center gap-3.5 text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-[#FFB000]" />
            Calories
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-[#38BDF8]" />
            Protein
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 bg-[#84E83B]" />
            Goal Hit
          </span>
        </div>
      </div>

      <div
        className="flex h-[108px] items-end justify-between gap-2 sm:gap-4"
        onMouseLeave={() => setHoveredIdx(null)}>
        {EQUALIZER_ROWS.map((count, colIdx) => {
          const protein = PROTEIN_SERIES[colIdx]
          const delta = protein - PROTEIN_TARGET
          const hit = delta >= 0
          const isHovered = hoveredIdx === colIdx
          const isDimmed = hoveredIdx !== null && !isHovered

          return (
            <div
              key={DAYS[colIdx]}
              tabIndex={0}
              aria-label={`${DAYS[colIdx]}: ${protein}g protein, ${hit ? `+${delta}g over goal` : `${Math.abs(delta)}g to goal`}`}
              onMouseEnter={() => setHoveredIdx(colIdx)}
              onFocus={() => setHoveredIdx(colIdx)}
              onBlur={() => setHoveredIdx(null)}
              className={[
                'relative flex flex-1 cursor-default flex-col-reverse items-stretch gap-1 rounded-sm outline-none transition-all duration-200 focus-visible:ring-1 focus-visible:ring-[#84E83B]/50 sm:gap-1.5',
                isDimmed ? 'opacity-40' : 'opacity-100',
                isHovered ? '-translate-y-0.5 brightness-110' : ''
              ].join(' ')}>
              {/* Floating hover tooltip */}
              <div
                aria-hidden={!isHovered}
                className={[
                  'pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded border px-2 py-1 font-mono text-[10px] tabular-nums shadow-[0_8px_24px_rgba(0,0,0,0.55)] transition-all duration-150',
                  hit
                    ? 'border-[#84E83B]/35 bg-[#121216] text-[#84E83B]'
                    : 'border-[#FFB000]/35 bg-[#121216] text-[#FFB000]',
                  isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                ].join(' ')}>
                <span className="font-semibold text-white">{protein}g</span>
                <span className="mx-1 text-zinc-600">·</span>
                <span>{hit ? `+${delta}g over goal` : `${Math.abs(delta)}g to goal`}</span>
              </div>

              {Array.from({ length: count }).map((_, rowIdx) => {
                let color = '#FFB000'
                if (rowIdx === count - 1 && hit) color = '#84E83B'
                else if (rowIdx >= Math.floor(count / 2)) color = '#38BDF8'
                return (
                  <div
                    key={rowIdx}
                    className="animate-gram-eq h-3 w-full transition-shadow duration-150 sm:h-3.5"
                    style={{
                      backgroundColor: color,
                      animationDelay: `${(colIdx * 0.24).toFixed(2)}s`,
                      boxShadow: isHovered ? `0 0 10px ${color}33` : undefined
                    }}
                  />
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-7 gap-2 pb-1 pt-2.5 text-center font-mono text-[11px] tabular-nums text-zinc-500 sm:gap-4">
        {DAYS.map((day, idx) => (
          <span
            key={day}
            className={[
              'transition-colors duration-150',
              hoveredIdx === idx
                ? 'font-semibold text-[#84E83B]'
                : idx === 6
                  ? 'font-semibold text-white'
                  : ''
            ].join(' ')}>
            {day}
            <span className="hidden sm:inline"> · {PROTEIN_SERIES[idx]}g</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function LandingShowcaseGrid() {
  const row1Ref = useRef<HTMLDivElement | null>(null)
  const row2Ref = useRef<HTMLDivElement | null>(null)
  const [row1Revealed, setRow1Revealed] = useState(false)
  const [row2Revealed, setRow2Revealed] = useState(false)

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setRow1Revealed(true)
      setRow2Revealed(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          if (entry.target === row1Ref.current) setRow1Revealed(true)
          if (entry.target === row2Ref.current) setRow2Revealed(true)
        })
      },
      { threshold: 0.25 }
    )

    if (row1Ref.current) observer.observe(row1Ref.current)
    if (row2Ref.current) observer.observe(row2Ref.current)

    return () => observer.disconnect()
  }, [])

  return (
    <>
      {/* 5-Cell Capability Strip (Full-bleed horizontal top hairline) */}
      <section
        id="features"
        aria-label="Core capabilities"
        className="relative z-20 border-t border-white/[0.09] bg-[#0f0f12] text-center">
        <div className="mx-auto grid max-w-[1360px] grid-cols-2 sm:grid-cols-5">
          {CAPABILITIES.map((cap, idx) => (
            <div
              key={cap.title}
              className={[
                'group relative flex cursor-default flex-col items-center justify-center gap-1 overflow-hidden border-white/[0.09] px-3 py-4 transition-colors duration-200 hover:bg-white/[0.025] sm:py-5',
                idx < 4 ? 'border-b sm:border-b-0' : 'col-span-2 sm:col-span-1',
                idx === 0 || idx === 2 ? 'border-r' : '',
                idx === 1 || idx === 3 ? 'sm:border-r' : ''
              ].join(' ')}>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-[1.5px] w-0 -translate-x-1/2 opacity-0 transition-all duration-200 ease-out group-hover:w-[68%] group-hover:opacity-100"
                style={{ backgroundColor: cap.accent }}
              />
              <span
                className="text-xs font-semibold uppercase tracking-wider transition-transform duration-200 ease-out group-hover:-translate-y-px"
                style={{ color: cap.highlight ? '#84E83B' : '#ffffff' }}>
                {cap.title}
              </span>
              <span className="text-xs text-zinc-500 transition-colors duration-200 group-hover:text-zinc-400">
                {cap.sub}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2x2 Architectural Product Preview (Full-bleed horizontal dividers between rows) */}
      <section id="preview" aria-label="Product preview" className="relative z-20 bg-[#0f0f12]">
        {/* Row 1: 01 / DAILY ENERGY + 02 / CONSISTENCY STREAK */}
        <div ref={row1Ref} className="border-t border-white/[0.09]">
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 md:grid-cols-12">
            <LandingDailyEnergyCard revealed={row1Revealed} />
            <LandingStreakCard revealed={row1Revealed} />
          </div>
        </div>

        {/* Row 2: 03 / 7-DAY PROTEIN TREND + 04 / QUICK-LOGGED MEALS */}
        <div ref={row2Ref} className="border-t border-white/[0.09]">
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 md:grid-cols-12">
            <LandingProteinTrendCard revealed={row2Revealed} />
            <LandingQuickMealsCard revealed={row2Revealed} />
          </div>
        </div>
      </section>
    </>
  )
}
