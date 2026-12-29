'use client'

import { format } from 'date-fns'
import { ChevronDown } from 'lucide-react'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import type { HistoryGroup } from '@/lib/history-groups'
import type { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'
import FoodSummaryCard from './food-summary-card'
import { HistoryListTable } from './history-list-table'

interface HistoryGroupSectionProps {
  group: HistoryGroup
  isExpanded: boolean
  onToggle: () => void
  viewMode: 'cards' | 'list'
  userTargets: {
    calories: number
    protein: number
    carbs: number
  }
  selectedSummaryId?: string | null
  onSelectSummary: (summary: FoodSummary) => void
  onDeleteSummary: (summaryId: string) => void
  onRequestListDelete: (summaryId: string) => void
  onHoverDateChange: (dateKey: string | null) => void
}

export function HistoryGroupSection({
  group,
  isExpanded,
  onToggle,
  viewMode,
  userTargets,
  selectedSummaryId,
  onSelectSummary,
  onDeleteSummary,
  onRequestListDelete,
  onHoverDateChange
}: HistoryGroupSectionProps) {
  const hitRatioText = `${group.hitDays}/${group.loggedDays} HIT`

  return (
    <section aria-label={group.label} className="space-y-3">
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="group/hdr flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-lg border border-black/[0.08] bg-[#f4f4f5] px-3.5 py-2 text-left transition-colors hover:bg-[#eaeaee] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#84E83B]/50 dark:border-white/[0.09] dark:bg-[#24262f] dark:hover:bg-[#2e3039]">
        <div className="flex min-w-0 items-center gap-2">
          <ChevronDown
            className={cn(
              'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
              !isExpanded && '-rotate-90'
            )}
          />
          <span className="font-mono text-xs font-semibold tracking-wider text-foreground">
            {group.label}
          </span>
          {group.dateRangeLabel && (
            <span className="font-mono text-[11px] text-muted-foreground">
              · {group.dateRangeLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] tabular-nums text-muted-foreground">
          <span>{group.loggedDays}d logged</span>
          <span aria-hidden="true" className="text-black/20 dark:text-white/15">
            ·
          </span>
          <span className="text-sky-600 dark:text-[#38BDF8]">
            avg {group.avgProtein}g protein
          </span>
          <span aria-hidden="true" className="hidden text-black/20 dark:text-white/15 sm:inline">
            ·
          </span>
          <span className="hidden sm:inline">
            avg {group.avgCalories.toLocaleString()} cal
          </span>
          <span aria-hidden="true" className="text-black/20 dark:text-white/15">
            ·
          </span>
          <span
            className={cn(
              'font-semibold',
              group.hitDays > 0
                ? 'text-emerald-600 dark:text-[#84E83B]'
                : 'text-muted-foreground'
            )}>
            {hitRatioText}
          </span>
        </div>
      </button>

      {isExpanded &&
        (viewMode === 'cards' ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {group.summaries.map((summary) => {
              const summaryDateKey = format(parseSummaryDate(summary.date), 'yyyy-MM-dd')
              return (
                <FoodSummaryCard
                  key={summary.id}
                  summary={summary}
                  userTargets={userTargets}
                  isSelected={summary.id === selectedSummaryId}
                  onClick={() => onSelectSummary(summary)}
                  onDelete={onDeleteSummary}
                  onHoverChange={(hovering) =>
                    onHoverDateChange(hovering ? summaryDateKey : null)
                  }
                />
              )
            })}
          </div>
        ) : (
          <HistoryListTable
            summaries={group.summaries}
            userTargets={userTargets}
            onSelect={onSelectSummary}
            onHoverDateChange={onHoverDateChange}
            onRequestDelete={onRequestListDelete}
          />
        ))}
    </section>
  )
}
