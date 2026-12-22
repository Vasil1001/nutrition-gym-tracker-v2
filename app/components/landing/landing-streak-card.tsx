'use client'

import { useState } from 'react'
import { PixelFlameIcon } from '@/app/components/brand-mark'

const MATRIX_4X22 = [
  [1, 2, 4, 4, 3, 2, 3, 4, 2, 4, 4, 3, 2, 4, 3, 4, 2, 3, 4, 4, 3, 4],
  [4, 3, 1, 3, 4, 4, 2, 1, 3, 4, 3, 4, 4, 4, 2, 1, 3, 4, 3, 4, 4, 3],
  [2, 4, 4, 2, 1, 3, 4, 4, 3, 2, 4, 3, 4, 4, 3, 4, 4, 2, 3, 4, 2, 4],
  [3, 1, 2, 4, 3, 4, 4, 2, 3, 4, 1, 3, 4, 3, 4, 2, 4, 4, 3, 2, 4, 4]
] as const

const GREEN_LEVELS = ['#1a1b20', '#163826', '#1d6439', '#2ea84b', '#84E83B'] as const
const LEVEL_LABELS = [
  'REST / UNLOGGED',
  'PARTIAL · 62%',
  'ON TRACK · 78%',
  'CLOSE · 92%',
  'GOAL HIT · 100%'
] as const

export function LandingStreakCard({ revealed }: { revealed: boolean }) {
  const [hoveredCell, setHoveredCell] = useState<{ day: number; lvl: number } | null>(null)
  const [streakHovered, setStreakHovered] = useState(false)

  const readoutText = streakHovered
    ? 'ACTIVE 12-DAY STREAK · DAYS 77–88'
    : hoveredCell
      ? `DAY ${hoveredCell.day} · ${LEVEL_LABELS[hoveredCell.lvl]}`
      : 'LAST 88 DAYS'

  return (
    <div className="flex flex-col justify-between gap-3 p-5 transition-colors duration-200 hover:bg-white/[0.012] sm:p-6 md:col-span-7">
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-zinc-400">02 / CONSISTENCY STREAK</span>
        <div className="flex items-center gap-2">
          <span
            onMouseEnter={() => setStreakHovered(true)}
            onMouseLeave={() => setStreakHovered(false)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-0.5 text-[#FFB000] transition-colors hover:bg-[#FFB000]/15">
            <PixelFlameIcon className="animate-gram-flame" width={11} height={13} />
            <span>12D STREAK</span>
          </span>
          <span className="text-zinc-600">·</span>
          <span className="text-[#84E83B]">89% HIT RATE</span>
        </div>
      </div>

      <div className="my-auto space-y-1.5" onMouseLeave={() => setHoveredCell(null)}>
        {MATRIX_4X22.map((row, rIdx) => (
          <div
            key={rIdx}
            className="grid gap-1.5"
            style={{ gridTemplateColumns: 'repeat(22, minmax(0, 1fr))' }}>
            {row.map((lvl, cIdx) => {
              const bg = GREEN_LEVELS[lvl]
              const day = rIdx * 22 + cIdx + 1
              const isDimmed = streakHovered && day <= 76
              const isStreakDay = streakHovered && day > 76
              const isHovered = hoveredCell?.day === day
              const diagDelayMs = Math.round(60 + (cIdx + rIdx * 1.6) * 32)

              return (
                <div
                  key={cIdx}
                  onMouseEnter={() => setHoveredCell({ day, lvl })}
                  className={[
                    'aspect-square cursor-pointer rounded-[2px] transition-[transform,opacity,box-shadow,filter] duration-150 ease-out',
                    revealed ? 'animate-gram-matrix-cell-in' : 'scale-[0.76] opacity-10',
                    isDimmed ? 'opacity-20' : '',
                    isHovered ? 'z-10 scale-[1.13] brightness-[1.18]' : ''
                  ].join(' ')}
                  style={{
                    backgroundColor: bg,
                    animationDelay: revealed ? `${diagDelayMs}ms` : undefined,
                    boxShadow: isHovered
                      ? lvl === 4
                        ? '0 0 0 1px rgba(255,255,255,0.75), 0 0 10px rgba(132,232,59,0.45)'
                        : '0 0 0 1px rgba(255,255,255,0.65)'
                      : isStreakDay
                        ? '0 0 8px rgba(132,232,59,0.34)'
                        : lvl === 4
                          ? '0 0 7px rgba(132,232,59,0.24)'
                          : undefined,
                    filter: isStreakDay && !isHovered ? 'brightness(1.14)' : undefined
                  }}
                />
              )
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
        <span
          className={[
            'tabular-nums transition-colors duration-150',
            hoveredCell || streakHovered ? 'text-[#84E83B]' : ''
          ].join(' ')}>
          {readoutText}
        </span>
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
  )
}
