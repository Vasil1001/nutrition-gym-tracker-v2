'use client'

import { format } from 'date-fns'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import { FoodSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

interface HistoryListTableProps {
  summaries: FoodSummary[]
  userTargets: {
    calories: number
    protein: number
    carbs: number
  }
  onSelect: (summary: FoodSummary) => void
  onHoverDateChange: (dateKey: string | null) => void
  onRequestDelete: (summaryId: string) => void
}

export function HistoryListTable({
  summaries,
  userTargets,
  onSelect,
  onHoverDateChange,
  onRequestDelete
}: HistoryListTableProps) {
  const isProteinTargetHit = (proteinAmount: number) =>
    userTargets.protein > 0 && proteinAmount >= userTargets.protein

  return (
    <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-[#f4f4f5] p-2 dark:border-white/[0.09] dark:bg-[#2e3039]">
      <div className="overflow-hidden rounded-lg border border-black/[0.06] bg-white dark:border-white/[0.07] dark:bg-[#19191f]">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-black/10 hover:bg-transparent dark:border-white/[0.09]">
              <TableHead className="h-9 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Date
              </TableHead>
              <TableHead className="hidden h-9 font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:table-cell">
                Items
              </TableHead>
              <TableHead className="h-9 text-right font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Calories
              </TableHead>
              <TableHead className="h-9 text-right font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Protein
              </TableHead>
              <TableHead className="h-9 text-right font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Carbs
              </TableHead>
              <TableHead className="h-9 w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {summaries.map((summary) => {
              const hit = isProteinTargetHit(summary.totalProtein)
              const summaryDateKey = format(parseSummaryDate(summary.date), 'yyyy-MM-dd')
              const calPct =
                userTargets.calories > 0
                  ? Math.min(100, Math.round((summary.totalCalories / userTargets.calories) * 100))
                  : 0
              const proPct =
                userTargets.protein > 0
                  ? Math.min(100, Math.round((summary.totalProtein / userTargets.protein) * 100))
                  : 0
              const carbPct =
                userTargets.carbs > 0
                  ? Math.min(100, Math.round(((summary.totalCarbs || 0) / userTargets.carbs) * 100))
                  : 0

              return (
                <TableRow
                  key={summary.id}
                  onClick={() => onSelect(summary)}
                  onMouseEnter={() => onHoverDateChange(summaryDateKey)}
                  onMouseLeave={() => onHoverDateChange(null)}
                  className={cn(
                    'group cursor-pointer border-b border-black/[0.06] transition-colors last:border-b-0 hover:bg-[#f4f4f5] dark:border-white/[0.06] dark:hover:bg-[#2e3039]/80',
                    hit && 'bg-emerald-500/[0.03] dark:bg-[#84E83B]/[0.03]'
                  )}>
                  <TableCell className="py-2.5 font-mono text-xs font-semibold text-foreground">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'h-4 w-0.5 shrink-0 rounded-full',
                          hit ? 'bg-emerald-500 dark:bg-[#84E83B]' : 'bg-transparent'
                        )}
                      />
                      <span>{format(parseSummaryDate(summary.date), 'MMM dd, yyyy')}</span>
                      {hit && (
                        <span className="hidden rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold leading-none text-emerald-600 dark:text-[#84E83B] sm:inline-block">
                          HIT
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden py-2.5 font-mono text-xs tabular-nums text-muted-foreground sm:table-cell">
                    {summary.foods?.length || 0} items
                  </TableCell>
                  <TableCell className="py-2.5 text-right font-mono text-xs tabular-nums">
                    <div className="ml-auto flex w-24 flex-col items-end gap-1">
                      <span className="font-semibold text-foreground">
                        {Math.round(summary.totalCalories)} cal
                      </span>
                      <span className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                        <span
                          className="block h-full rounded-[2px] bg-[#FFB000]"
                          style={{ width: `${calPct}%` }}
                        />
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5 text-right font-mono text-xs tabular-nums">
                    <div className="ml-auto flex w-20 flex-col items-end gap-1">
                      <span
                        className={cn(
                          'font-semibold',
                          hit ? 'text-sky-600 dark:text-[#38BDF8]' : 'text-foreground'
                        )}>
                        {Number(summary.totalProtein).toFixed(0)}g
                      </span>
                      <span className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                        <span
                          className="block h-full rounded-[2px] bg-[#38BDF8]"
                          style={{ width: `${proPct}%` }}
                        />
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5 text-right font-mono text-xs tabular-nums">
                    <div className="ml-auto flex w-20 flex-col items-end gap-1">
                      <span className="text-foreground">
                        {Math.round(summary.totalCarbs || 0)}g
                      </span>
                      <span className="h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-white/10">
                        <span
                          className="block h-full rounded-[2px] bg-emerald-500 dark:bg-[#84E83B]"
                          style={{ width: `${carbPct}%` }}
                        />
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-2.5 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Delete ${format(parseSummaryDate(summary.date), 'MMM dd, yyyy')}`}
                      className="h-7 w-7 p-0 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRequestDelete(summary.id)
                      }}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
