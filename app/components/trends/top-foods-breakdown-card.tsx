'use client'

import { useMemo, useState } from 'react'
import { buildTopFoodsBreakdown } from '@/lib/nutrition-analytics'
import { formatPortionCount } from '@/lib/portion-utils'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import { PixelTrophyIcon } from '@/app/components/pixel-icons'

interface TopFoodsBreakdownCardProps {
  summaries: FoodSummary[]
  rangeLabel: string
  isLoading?: boolean
}

type BreakdownTab = 'protein' | 'frequency'

export function TopFoodsBreakdownCard({
  summaries,
  rangeLabel,
  isLoading = false
}: TopFoodsBreakdownCardProps) {
  const [tab, setTab] = useState<BreakdownTab>('protein')

  const breakdown = useMemo(() => buildTopFoodsBreakdown(summaries, 6), [summaries])
  const entries = tab === 'protein' ? breakdown.byProtein : breakdown.byFrequency
  const maxBarValue = useMemo(() => {
    if (entries.length === 0) return 1
    return tab === 'protein'
      ? Math.max(1, ...entries.map((entry) => entry.totalProtein))
      : Math.max(1, ...entries.map((entry) => entry.daysLogged))
  }, [entries, tab])

  return (
    <section className="flex flex-col rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-4 dark:border-white/[0.09] dark:bg-[#2e3039]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <PixelTrophyIcon width={13} height={13} />
            <span>Top Foods &amp; Protein Sources</span>
          </h2>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
            {rangeLabel} · {breakdown.totalUniqueFoods} unique foods logged
          </p>
        </div>

        <div
          role="group"
          aria-label="Sort top foods breakdown"
          className="inline-flex items-center rounded-md border border-black/10 bg-[#f4f4f5] p-0.5 dark:border-white/10 dark:bg-[#19191f]">
          {(
            [
              { key: 'protein', label: 'Top Protein' },
              { key: 'frequency', label: 'Most Logged' }
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={tab === option.key}
              onClick={() => setTab(option.key)}
              className={cn(
                'rounded-[4px] px-2 py-1 font-mono text-[11px] font-medium transition-colors',
                tab === option.key
                  ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                  : 'text-muted-foreground hover:text-foreground'
              )}>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2 rounded-lg border border-black/[0.06] bg-white p-3 dark:border-white/[0.07] dark:bg-[#19191f]">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-10 animate-pulse rounded bg-black/5 dark:bg-white/5" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <div className="flex h-28 flex-1 items-center justify-center rounded-lg border border-black/[0.06] bg-white font-mono text-xs text-muted-foreground dark:border-white/[0.07] dark:bg-[#19191f]">
          No foods logged in this range yet.
        </div>
      ) : (
        <div className="flex-1 space-y-2 rounded-lg border border-black/[0.06] bg-white p-3 dark:border-white/[0.07] dark:bg-[#19191f]">
          {entries.map((entry, idx) => {
            const widthPct =
              tab === 'protein'
                ? Math.max(4, Math.round((entry.totalProtein / maxBarValue) * 100))
                : Math.max(4, Math.round((entry.daysLogged / maxBarValue) * 100))

            return (
              <div
                key={entry.key}
                className="rounded-md border border-black/[0.04] bg-[#f4f4f5]/70 px-3 py-2 transition-colors duration-150 hover:bg-[#eaeaee] dark:border-white/[0.05] dark:bg-[#24262f] dark:hover:bg-[#2d303c]">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-black/5 font-mono text-[10px] font-semibold tabular-nums text-muted-foreground dark:bg-white/[0.08]">
                      {idx + 1}
                    </span>
                    <span className="truncate font-semibold text-foreground">{entry.name}</span>
                    <span className="hidden shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground sm:inline">
                      {entry.daysLogged}d · {formatPortionCount(entry.totalCount)}x
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 font-mono tabular-nums">
                    {tab === 'protein' ? (
                      <>
                        <span className="font-semibold text-sky-600 dark:text-[#38BDF8]">
                          {entry.totalProtein}g
                        </span>
                        <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-600 dark:text-[#38BDF8]">
                          {entry.proteinSharePct}%
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold text-emerald-600 dark:text-[#84E83B]">
                          {entry.daysLogged} {entry.daysLogged === 1 ? 'day' : 'days'}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {formatPortionCount(entry.totalCount)}x
                        </span>
                      </>
                    )}
                    <span className="hidden text-[10px] text-muted-foreground md:inline">
                      {entry.totalCalories.toLocaleString()} cal
                    </span>
                  </div>
                </div>

                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                  <div
                    className={cn(
                      'h-full transition-all duration-300',
                      tab === 'protein'
                        ? 'bg-[#38BDF8]'
                        : 'bg-emerald-500 dark:bg-[#84E83B]'
                    )}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
