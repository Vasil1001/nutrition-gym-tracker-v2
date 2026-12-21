'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowRight, ChevronLeft, ChevronRight, LayoutGrid, List, Search, Trash2 } from 'lucide-react'
import { FoodSummary } from '@/lib/types'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import FoodSummaryCard from './food-summary-card'
import SummaryModal from './summary-modal'
import { ConsistencyMatrixCard } from './consistency-matrix-card'

type HistoryFilter = 'all' | 'hit' | 'under'
type HistoryView = 'cards' | 'list'

interface FoodHistoryCardsProps {
  summaries: FoodSummary[]
  onDeleteSummary: (summaryId: string) => void
  isLoading?: boolean
}

const PAGE_SIZE = 15

export default function FoodHistoryCards({
  summaries,
  onDeleteSummary,
  isLoading = false
}: FoodHistoryCardsProps) {
  const { session } = useAuth()
  const { targets } = useUserTargets(session)
  const [selectedSummary, setSelectedSummary] = useState<FoodSummary | null>(null)
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<HistoryView>('cards')
  const [page, setPage] = useState(1)
  const [hoveredDateKey, setHoveredDateKey] = useState<string | null>(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null)

  const userTargets = {
    calories: targets.calories.target,
    protein: targets.protein.target,
    carbs: targets.carbs.target
  }

  const isProteinTargetHit = (proteinAmount: number) => proteinAmount >= userTargets.protein

  const filteredSummaries = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return summaries.filter((summary) => {
      const hit = summary.totalProtein >= userTargets.protein
      if (filter === 'hit' && !hit) return false
      if (filter === 'under' && hit) return false
      if (!query) return true

      const dateText = format(
        parseSummaryDate(summary.date),
        'MMMM dd, yyyy MMM dd yyyy'
      ).toLowerCase()
      if (dateText.includes(query)) return true
      return (summary.foods || []).some((food) => food.name.toLowerCase().includes(query))
    })
  }, [summaries, filter, searchTerm, userTargets.protein])

  const hasActiveFilters = filter !== 'all' || searchTerm.trim().length > 0
  const totalPages = Math.max(1, Math.ceil(filteredSummaries.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * PAGE_SIZE
  const endIndex = Math.min(startIndex + PAGE_SIZE, filteredSummaries.length)
  const paginatedSummaries = filteredSummaries.slice(startIndex, endIndex)

  const handleConfirmDelete = () => {
    if (deleteConfirmation) {
      onDeleteSummary(deleteConfirmation)
      if (selectedSummary?.id === deleteConfirmation) {
        setSelectedSummary(null)
      }
    }
    setDeleteConfirmation(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">Food History</h1>
          {!isLoading && (
            <span className="rounded-full bg-[#f4f4f5] px-2.5 py-0.5 text-xs font-medium tabular-nums text-muted-foreground dark:bg-[#2e3039]">
              {summaries.length} {summaries.length === 1 ? 'day' : 'days'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-0 bg-[#f4f4f5] text-xs hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
            <Link href="/">Log Today</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-0 bg-[#f4f4f5] text-xs hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
            <Link href="/trends" className="inline-flex items-center gap-1">
              View Trends
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* 88-Day Consistency Streak Matrix (GitHub-style) */}
      {(isLoading || summaries.length > 0) && (
        <ConsistencyMatrixCard
          summaries={summaries}
          proteinTarget={userTargets.protein}
          isLoading={isLoading}
          highlightedDateKey={hoveredDateKey}
          onSelectSummary={(summary) => setSelectedSummary(summary)}
        />
      )}

      {/* Filter, Search & View Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#f4f4f5] p-2 dark:bg-[#2e3039]">
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter history by protein goal"
            className="inline-flex items-center gap-1 rounded-lg bg-black/5 p-1 dark:bg-[#19191f]">
            {(
              [
                { value: 'all', label: 'All' },
                { value: 'hit', label: 'Goal Hit' },
                { value: 'under', label: 'Under Target' }
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => {
                  setFilter(option.value)
                  setPage(1)
                }}
                className={cn(
                  'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
                  filter === option.value
                    ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                    : 'text-muted-foreground hover:text-foreground'
                )}>
                {option.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setPage(1)
              }}
              placeholder="Search by food or date..."
              aria-label="Search food history"
              className="h-8 rounded-lg border-0 bg-white pl-8 text-xs shadow-none dark:bg-[#19191f]"
            />
          </div>
        </div>

        <div
          role="group"
          aria-label="History view mode"
          className="inline-flex items-center gap-1 rounded-lg bg-black/5 p-1 dark:bg-[#19191f]">
          <button
            type="button"
            aria-pressed={viewMode === 'cards'}
            onClick={() => setViewMode('cards')}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              viewMode === 'cards'
                ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                : 'text-muted-foreground hover:text-foreground'
            )}>
            <LayoutGrid className="h-3.5 w-3.5" />
            Cards
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'list'}
            onClick={() => setViewMode('list')}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              viewMode === 'list'
                ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                : 'text-muted-foreground hover:text-foreground'
            )}>
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col gap-3 rounded-xl bg-[#f4f4f5] p-3.5 dark:bg-[#2e3039]">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-20 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-4 w-4 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              </div>
              <div className="space-y-2.5 rounded-lg bg-white p-2.5 dark:bg-[#19191f]">
                {[78, 92, 65].map((pct, barIdx) => (
                  <div key={barIdx} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="h-2.5 w-10 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.06]" />
                      <div className="h-2.5 w-12 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-[2px] bg-black/[0.06] dark:bg-white/[0.06]">
                      <div
                        className="h-full animate-pulse rounded-[2px] bg-black/10 dark:bg-white/10"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
                <div className="h-3 w-16 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              </div>
            </div>
          ))}
        </div>
      ) : summaries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#f4f4f5] px-4 py-14 text-center dark:bg-[#2e3039]">
          <p className="text-sm font-medium text-foreground">No saved days yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Log your meals on Today and click Save Day to build your history.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/">Go to Today</Link>
          </Button>
        </div>
      ) : filteredSummaries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl bg-[#f4f4f5] px-4 py-12 text-center dark:bg-[#2e3039]">
          <p className="text-sm font-medium text-foreground">No matching history days</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try clearing your search or switching the protein goal filter.
          </p>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => {
                setFilter('all')
                setSearchTerm('')
                setPage(1)
              }}>
              Clear filters
            </Button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        <div
          data-save-target="history-grid"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {paginatedSummaries.map((summary) => {
            const summaryDateKey = format(parseSummaryDate(summary.date), 'yyyy-MM-dd')
            return (
              <FoodSummaryCard
                key={summary.id}
                summary={summary}
                userTargets={userTargets}
                isSelected={summary.id === selectedSummary?.id}
                onClick={() => setSelectedSummary(summary)}
                onDelete={onDeleteSummary}
                onHoverChange={(hovering) =>
                  setHoveredDateKey(hovering ? summaryDateKey : null)
                }
              />
            )
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-black/5 bg-[#f4f4f5] p-2 dark:border-transparent dark:bg-[#2e3039]">
          <div className="overflow-hidden rounded-lg bg-white dark:bg-[#19191f]">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-black/10 hover:bg-transparent dark:border-white/10">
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
                {paginatedSummaries.map((summary) => {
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
                      onClick={() => setSelectedSummary(summary)}
                      onMouseEnter={() => setHoveredDateKey(summaryDateKey)}
                      onMouseLeave={() => setHoveredDateKey(null)}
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
                              className="block h-full rounded-[2px] bg-[#FF9800]"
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
                            setDeleteConfirmation(summary.id)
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
      )}

      {!isLoading && filteredSummaries.length > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f4f5] px-3 py-2 text-xs text-muted-foreground dark:bg-[#2e3039]">
          <span className="tabular-nums">
            Showing {startIndex + 1}–{endIndex} of {filteredSummaries.length} days
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 gap-1 border-0 bg-white px-2.5 text-xs hover:bg-black/5 dark:bg-[#19191f] dark:hover:bg-[#343742]">
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>
            <span className="min-w-[78px] text-center font-mono text-[11px] tabular-nums text-foreground">
              Page {currentPage} / {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="h-7 gap-1 border-0 bg-white px-2.5 text-xs hover:bg-black/5 dark:bg-[#19191f] dark:hover:bg-[#343742]">
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}

      <Dialog
        open={Boolean(deleteConfirmation)}
        onOpenChange={(open) => {
          if (!open) setDeleteConfirmation(null)
        }}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Food Summary</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this food summary? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmation(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <SummaryModal
        selectedSummary={selectedSummary}
        userTargets={userTargets}
        setSelectedSummary={setSelectedSummary}
        summaries={summaries}
        onDeleteSummary={onDeleteSummary}
      />
    </div>
  )
}
