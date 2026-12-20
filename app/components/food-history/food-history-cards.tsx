'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowRight, LayoutGrid, List, Search, Trash2 } from 'lucide-react'
import { FoodSummary } from '@/lib/types'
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

type HistoryFilter = 'all' | 'hit' | 'under'
type HistoryView = 'cards' | 'list'

interface FoodHistoryCardsProps {
  summaries: FoodSummary[]
  onDeleteSummary: (summaryId: string) => void
  isLoading?: boolean
}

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

      const dateText = format(new Date(summary.date), 'MMMM dd, yyyy MMM dd yyyy').toLowerCase()
      if (dateText.includes(query)) return true
      return (summary.foods || []).some((food) => food.name.toLowerCase().includes(query))
    })
  }, [summaries, filter, searchTerm, userTargets.protein])

  const hasActiveFilters = filter !== 'all' || searchTerm.trim().length > 0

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
                onClick={() => setFilter(option.value)}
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
              onChange={(e) => setSearchTerm(e.target.value)}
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
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex flex-col items-center gap-3 rounded-xl bg-[#f4f4f5] p-4 dark:bg-[#2e3039]">
              <div className="flex w-full items-center justify-between">
                <div className="h-3.5 w-14 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-4 w-4 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
              </div>
              <div className="h-20 w-20 animate-pulse rounded-full border-[5px] border-black/10 dark:border-white/[0.08]" />
              <div className="flex flex-col items-center gap-1.5">
                <div className="h-3.5 w-16 animate-pulse rounded bg-black/10 dark:bg-white/[0.08]" />
                <div className="h-3 w-12 animate-pulse rounded bg-black/[0.06] dark:bg-white/[0.05]" />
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
              }}>
              Clear filters
            </Button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        <div
          data-save-target="history-grid"
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredSummaries.map((summary) => (
            <FoodSummaryCard
              key={summary.id}
              summary={summary}
              userTargets={userTargets}
              isSelected={summary.id === selectedSummary?.id}
              onClick={() => setSelectedSummary(summary)}
              onDelete={onDeleteSummary}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/10 dark:bg-[#19191f]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead className="hidden sm:table-cell">Items</TableHead>
                <TableHead className="text-right">Calories</TableHead>
                <TableHead className="text-right">Protein</TableHead>
                <TableHead className="text-right">Carbs</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSummaries.map((summary) => {
                const hit = isProteinTargetHit(summary.totalProtein)
                return (
                  <TableRow
                    key={summary.id}
                    onClick={() => setSelectedSummary(summary)}
                    className={cn(
                      'cursor-pointer transition-colors hover:bg-black/[0.03] dark:hover:bg-[#2e3039]/70',
                      hit && 'bg-blue-500/5'
                    )}>
                    <TableCell className="font-medium">
                      {format(new Date(summary.date), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {summary.foods?.length || 0} items
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {Math.round(summary.totalCalories)} cal
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right tabular-nums',
                        hit ? 'font-semibold text-blue-500' : ''
                      )}>
                      {Number(summary.totalProtein).toFixed(0)}g
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {Math.round(summary.totalCarbs || 0)}g
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${format(new Date(summary.date), 'MMM dd, yyyy')}`}
                        className="h-7 w-7 p-0 hover:bg-destructive/10 hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          setDeleteConfirmation(summary.id)
                        }}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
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
