'use client'

import { useEffect, useRef, useState } from 'react'

const INITIAL_QUICK_MEALS = [
  { name: 'Chicken Breast', qty: 2, serving: '200g', protein: '62g protein', cal: '330 cal' },
  { name: 'Protein Shake', qty: 1, serving: '30g', protein: '19g protein', cal: '120 cal' },
  { name: 'Eggs', qty: 3, serving: '150g', protein: '18.9g protein', cal: '216 cal' }
] as const

export function LandingQuickMealsCard({ revealed }: { revealed: boolean }) {
  const [quantities, setQuantities] = useState<number[]>(() =>
    INITIAL_QUICK_MEALS.map((m) => m.qty)
  )
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [flashedIdx, setFlashedIdx] = useState<number | null>(null)
  const [hintLabel, setHintLabel] = useState<string>('1-CLICK LOG')
  const flashTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    }
  }, [])

  const handleLogMeal = (idx: number) => {
    const meal = INITIAL_QUICK_MEALS[idx]
    setQuantities((prev) => prev.map((q, i) => (i === idx ? q + 1 : q)))
    setFlashedIdx(idx)
    setHintLabel(`LOGGED ${meal.name.toUpperCase()} +1`)
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    flashTimerRef.current = window.setTimeout(() => {
      setFlashedIdx(null)
      setHintLabel('1-CLICK LOG')
    }, 900)
  }

  return (
    <div className="flex flex-col justify-between gap-3.5 p-5 transition-colors duration-200 hover:bg-white/[0.012] sm:p-6 md:col-span-7">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-zinc-400">04 / QUICK-LOGGED MEALS</span>
        <span
          className={[
            'transition-colors duration-150',
            flashedIdx !== null ? 'text-[#84E83B]' : 'text-zinc-500'
          ].join(' ')}>
          {hintLabel}
        </span>
      </div>

      <div className="space-y-2 text-xs" onMouseLeave={() => setHoveredIdx(null)}>
        {INITIAL_QUICK_MEALS.map((meal, idx) => {
          const isHovered = hoveredIdx === idx
          const isMuted = hoveredIdx !== null && !isHovered
          const isFlashed = flashedIdx === idx

          return (
            <button
              key={meal.name}
              type="button"
              onClick={() => handleLogMeal(idx)}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              style={{
                transitionDelay: !revealed ? '0ms' : hoveredIdx === null ? `${idx * 90}ms` : '0ms'
              }}
              className={[
                'relative flex w-full cursor-pointer select-none items-center justify-between gap-2 border px-3.5 py-2.5 text-left outline-none transition-all duration-200 ease-out focus-visible:ring-1 focus-visible:ring-[#84E83B]/50',
                !revealed ? 'translate-y-2.5 opacity-0' : '',
                isFlashed
                  ? 'border-[#84E83B]/65 bg-[#84E83B]/[0.08]'
                  : isHovered
                    ? 'z-10 translate-x-[3px] scale-[1.02] border-white/25 bg-[#18181f] shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
                    : 'border-white/10 bg-[#141419]',
                isMuted ? 'scale-[0.985] opacity-35' : ''
              ].join(' ')}>
              {/* Left lime accent bar on hover */}
              <span
                aria-hidden="true"
                className={[
                  'pointer-events-none absolute inset-y-0 left-0 w-[2.5px] bg-[#84E83B] transition-all duration-200 ease-out',
                  isHovered || isFlashed ? 'scale-y-100 opacity-100' : 'scale-y-30 opacity-0'
                ].join(' ')}
              />

              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={[
                    'shrink-0 font-mono font-bold text-[#84E83B] transition-transform duration-200',
                    isHovered ? 'scale-110' : ''
                  ].join(' ')}>
                  {quantities[idx]}×
                </span>
                <span className="truncate font-medium text-white">{meal.name}</span>
                <span className="hidden shrink-0 whitespace-nowrap font-mono text-zinc-500 sm:inline md:hidden xl:inline">
                  · {meal.serving}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2.5 font-mono tabular-nums lg:gap-3.5">
                <span
                  aria-hidden={!isHovered}
                  className={[
                    'hidden rounded border border-[#84E83B]/35 bg-[#84E83B]/10 px-1.5 py-0.5 text-[10px] tracking-wider text-[#84E83B] transition-all duration-200 lg:inline-block',
                    isHovered ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0'
                  ].join(' ')}>
                  + LOG
                </span>
                <span className="text-[#FFB000]">{meal.cal}</span>
                <span className="text-[#38BDF8]">{meal.protein}</span>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
