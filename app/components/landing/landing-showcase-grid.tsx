'use client'

import { useState } from 'react'
import { PixelFlameIcon } from '@/app/components/brand-mark'

const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'TDY'] as const
const PROTEIN_SERIES = [162, 144, 158, 166, 151, 170, 148] as const
const EQUALIZER_ROWS = [5, 3, 5, 6, 4, 6, 5] as const
const PROTEIN_TARGET = 155

const QUICK_MEALS = [
  { name: 'Chicken Breast', qty: 2, serving: '200g', pro: '62g', cal: '330 cal' },
  { name: 'Protein Shake', qty: 1, serving: '30g', pro: '19g', cal: '120 cal' },
  { name: 'Eggs', qty: 3, serving: '150g', pro: '18.9g', cal: '216 cal' }
] as const

const MATRIX_4X22 = [
  [1, 2, 4, 4, 3, 2, 3, 4, 2, 4, 4, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4],
  [4, 3, 1, 3, 4, 4, 2, 1, 3, 4, 3, 4, 4, 4, 2, 1, 3, 4, 3, 4, 4, 3],
  [2, 4, 4, 2, 1, 3, 4, 4, 3, 2, 4, 3, 4, 4, 3, 4, 4, 2, 3, 4, 2, 4],
  [3, 1, 2, 4, 3, 4, 4, 2, 3, 4, 1, 3, 4, 3, 4, 2, 4, 4, 3, 2, 4, 4]
] as const

const GREEN_LEVELS = ['#1a1b20', '#163826', '#1d6439', '#2ea84b', '#84E83B'] as const

const CAPABILITIES = [
  { title: '1-Click Log', sub: 'Fast daily logging', highlight: false },
  { title: 'Live Rings', sub: 'Real-time deltas', highlight: false },
  { title: '7-Day Streak', sub: 'Protein chart', highlight: false },
  { title: 'Personal BMI', sub: 'Custom goals', highlight: false },
  { title: 'Guest Mode', sub: 'Zero signup wall', highlight: true }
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
                  isHovered
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-1 opacity-0'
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

function MinimalSideArc({ percent }: { percent: number }) {
  const r = 38
  const cx = 56
  const cy = 48
  const circ = Math.PI * r
  const offset = circ * (1 - percent / 100)

  const ticks = Array.from({ length: 9 }, (_, i) => {
    const angle = Math.PI + (i / 8) * Math.PI
    return {
      x1: cx + Math.cos(angle) * (r + 7),
      y1: cy + Math.sin(angle) * (r + 7),
      x2: cx + Math.cos(angle) * (r + 11),
      y2: cy + Math.sin(angle) * (r + 11)
    }
  })

  return (
    <svg
      viewBox="0 0 112 58"
      className="h-[54px] w-[104px] shrink-0 overflow-visible"
      aria-hidden="true">
      <defs>
        <linearGradient id="gramSideArcGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#FF7A00" />
          <stop offset="55%" stopColor="#FFB000" />
          <stop offset="100%" stopColor="#FACC15" />
        </linearGradient>
        <filter id="gramSideArcGlow" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {ticks.map((t, idx) => (
        <line
          key={idx}
          x1={t.x1.toFixed(1)}
          y1={t.y1.toFixed(1)}
          x2={t.x2.toFixed(1)}
          y2={t.y2.toFixed(1)}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      ))}
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="rgba(255,255,255,0.11)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
        fill="none"
        stroke="url(#gramSideArcGrad)"
        strokeWidth="7"
        strokeLinecap="round"
        filter="url(#gramSideArcGlow)"
        strokeDasharray={circ.toFixed(1)}
        strokeDashoffset={offset.toFixed(1)}
      />
    </svg>
  )
}

function ProteinSkylineSVG() {
  const w = 440
  const h = 92
  const px = 20
  const py = 14
  const min = 125
  const max = 180

  const pts = PROTEIN_SERIES.map((val, i) => ({
    x: px + (i / 6) * (w - px * 2),
    y: h - py - ((val - min) / (max - min)) * (h - py * 2),
    val,
    hit: val >= PROTEIN_TARGET
  }))

  const line = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')
  const area = `${line} L ${pts[6].x.toFixed(1)} ${h} L ${pts[0].x.toFixed(1)} ${h} Z`
  const targetY = h - py - ((PROTEIN_TARGET - min) / (max - min)) * (h - py * 2)

  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} className="h-[126px] w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="gramSkyFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line
        x1={px}
        y1={targetY.toFixed(1)}
        x2={w - px}
        y2={targetY.toFixed(1)}
        stroke="#84E83B"
        strokeOpacity="0.45"
        strokeDasharray="4 4"
        strokeWidth="1"
      />
      <path d={area} fill="url(#gramSkyFill)" />
      <path d={line} fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinejoin="round" />
      {pts.map((p, idx) => (
        <g key={DAYS[idx]}>
          <rect
            x={(p.x - 4).toFixed(1)}
            y={(p.y - 4).toFixed(1)}
            width="8"
            height="8"
            fill={p.hit ? '#84E83B' : '#FFB000'}
            stroke="#0f0f12"
            strokeWidth="1.8"
          />
          <text
            x={p.x.toFixed(1)}
            y={(p.y - 9).toFixed(1)}
            textAnchor="middle"
            fill={p.hit ? '#e4e4e7' : '#a1a1aa'}
            fontSize="9.5"
            fontFamily="ui-monospace,monospace">
            {p.val}
          </text>
          <text
            x={p.x.toFixed(1)}
            y={h + 16}
            textAnchor="middle"
            fill={idx === 6 ? '#ffffff' : '#71717a'}
            fontSize="9.5"
            fontFamily="ui-monospace,monospace">
            {DAYS[idx]}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function LandingShowcaseGrid() {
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
                'flex flex-col items-center justify-center gap-1 border-white/[0.09] px-3 py-4 sm:py-5',
                idx < 4 ? 'border-b sm:border-b-0' : 'col-span-2 sm:col-span-1',
                idx === 0 || idx === 2 ? 'border-r' : '',
                idx === 1 || idx === 3 ? 'sm:border-r' : ''
              ].join(' ')}>
              <span
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: cap.highlight ? '#84E83B' : '#ffffff' }}>
                {cap.title}
              </span>
              <span className="text-xs text-zinc-500">{cap.sub}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 2x2 Architectural Product Preview (Full-bleed horizontal dividers between rows) */}
      <section id="preview" aria-label="Product preview" className="relative z-20 bg-[#0f0f12]">
        {/* Row 1: 01 / DAILY ENERGY + 02 / CONSISTENCY STREAK */}
        <div className="border-t border-white/[0.09]">
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 md:grid-cols-12">
          <div
            id="targets"
            className="flex flex-col justify-between border-b border-white/[0.09] p-5 sm:p-6 md:col-span-5 md:border-b-0 md:border-r">
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col justify-between gap-5">
                <span className="font-mono text-xs text-zinc-400">01 / DAILY ENERGY</span>
                <div className="flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-4xl font-bold tracking-tight text-white">2,140</span>
                  <span className="font-mono text-xs text-zinc-500">/ 2,550 kcal</span>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-center gap-3">
                <span className="whitespace-nowrap font-mono text-xs text-[#FFB000]">
                  410 kcal left · 84%
                </span>
                <MinimalSideArc percent={84} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 border-t border-white/[0.09] pt-3.5 tabular-nums">
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-400">Protein</span>
                  <span className="font-mono text-[#38BDF8]">148 / 155g</span>
                </div>
                <div className="h-1.5 w-full bg-white/10">
                  <div className="h-full bg-[#38BDF8]" style={{ width: '95%' }} />
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex justify-between text-xs">
                  <span className="text-zinc-400">Carbs</span>
                  <span className="font-mono text-[#84E83B]">238 / 295g</span>
                </div>
                <div className="h-1.5 w-full bg-white/10">
                  <div className="h-full bg-[#84E83B]" style={{ width: '81%' }} />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 p-5 sm:p-6 md:col-span-7">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-zinc-400">02 / CONSISTENCY STREAK</span>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[#FFB000]">
                  <PixelFlameIcon className="animate-gram-flame" width={11} height={13} />
                  <span>12D STREAK</span>
                </span>
                <span className="text-zinc-600">·</span>
                <span className="text-[#84E83B]">89% HIT RATE</span>
              </div>
            </div>

            <div className="my-auto space-y-1.5">
              {MATRIX_4X22.map((row, rIdx) => (
                <div
                  key={rIdx}
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: 'repeat(22, minmax(0, 1fr))' }}>
                  {row.map((lvl, cIdx) => {
                    const bg = GREEN_LEVELS[lvl]
                    return (
                      <div
                        key={cIdx}
                        className="aspect-square rounded-[2px] transition-transform duration-150 hover:scale-110"
                        style={{
                          backgroundColor: bg,
                          boxShadow: lvl === 4 ? '0 0 7px rgba(132,232,59,0.26)' : undefined
                        }}
                      />
                    )
                  })}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
              <span>LAST 88 DAYS</span>
              <div className="flex items-center gap-1">
                <span>Less</span>
                {GREEN_LEVELS.map((color) => (
                  <span
                    key={color}
                    className="inline-block h-2.5 w-2.5 rounded-[2px]"
                    style={{ backgroundColor: color }}
                  />
                ))}
                <span>Goal Hit</span>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Row 2: 03 / 7-DAY PROTEIN TREND + 04 / QUICK-LOGGED MEALS */}
        <div className="border-t border-white/[0.09]">
          <div className="mx-auto grid max-w-[1360px] grid-cols-1 md:grid-cols-12">
          <div className="flex flex-col justify-between gap-3 border-b border-white/[0.09] p-5 sm:p-6 md:col-span-5 md:border-b-0 md:border-r">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-zinc-400">03 / 7-DAY PROTEIN TREND</span>
              <span className="text-[#84E83B]">5/7 HIT · +3%</span>
            </div>
            <ProteinSkylineSVG />
          </div>

          <div className="flex flex-col justify-between gap-3.5 p-5 sm:p-6 md:col-span-7">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="text-zinc-400">04 / QUICK-LOGGED MEALS</span>
              <span className="text-zinc-500">1-CLICK LOG</span>
            </div>
            <div className="space-y-2 text-xs">
              {QUICK_MEALS.map((meal) => (
                <div
                  key={meal.name}
                  className="flex items-center justify-between border border-white/10 bg-[#141419] px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="font-mono font-bold text-[#84E83B]">{meal.qty}×</span>
                    <span className="truncate font-medium text-white">{meal.name}</span>
                    <span className="hidden font-mono text-zinc-500 sm:inline">
                      · {meal.serving}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3.5 font-mono tabular-nums">
                    <span className="text-[#FFB000]">{meal.cal}</span>
                    <span className="text-[#38BDF8]">{meal.pro} P</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      </section>
    </>
  )
}
