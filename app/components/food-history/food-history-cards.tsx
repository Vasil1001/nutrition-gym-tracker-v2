'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import { LayoutGrid, List, Search } from 'lucide-react'
import { FoodSummary } from '@/lib/types'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import { groupHistorySummaries } from '@/lib/history-groups'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import { useSearchShortcut } from '@/hooks/useSearchShortcut'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog'
import SummaryModal from './summary-modal'
import { ConsistencyMatrixCard } from './consistency-matrix-card'
import { HistoryKpiRow } from './history-kpi-row'
import { HistoryGroupSection } from './history-group-section'
import { HistoryCardGridSkeleton } from './history-card-skeleton'

type HistoryFilter = 'all' | 'hit' | 'under'
type HistoryView = 'cards' | 'list'

interface FoodHistoryCardsProps {
  summaries: FoodSummary[]
  onDeleteSummary: (summaryId: string) => void
  onLogDayAgain?: (summary: FoodSummary) => boolean | void
  isLoadingFoods?: boolean
  isLoading?: boolean
}

export default function FoodHistoryCards({
  summaries,
  onDeleteSummary,
  onLogDayAgain,
  isLoadingFoods = false,
  isLoading = false
}: FoodHistoryCardsProps) {
  const { session } = useAuth()
  const { targets } = useUserTargets(session)
  const [selectedSummary, setSelectedSummary] = useState<FoodSummary | null>(null)
  const [filter, setFilter] = useState<HistoryFilter>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<HistoryView>('cards')
  const [expandedOverrides, setExpandedOverrides] = useState<Record<string, boolean>>({})
  const [hoveredDateKey, setHoveredDateKey] = useState<string | null>(null)
  const [deleteConfirmation, setDeleteConfirmation] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  useSearchShortcut(searchInputRef)

  const userTargets = {
    calories: targets.calories.target,
    protein: targets.protein.target,
    carbs: targets.carbs.target
  }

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

  const groups = useMemo(
    () => groupHistorySummaries(filteredSummaries, userTargets.protein),
    [filteredSummaries, userTargets.protein]
  )

  const isGroupExpanded = (groupId: string, defaultExpanded: boolean) => {
    if (groupId in expandedOverrides) return expandedOverrides[groupId]
    if (hasActiveFilters) return true
    return defaultExpanded
  }

  const toggleGroup = (groupId: string, currentlyExpanded: boolean) => {
    setExpandedOverrides((prev) => ({ ...prev, [groupId]: !currentlyExpanded }))
  }

  const hasCollapsibleGroups = groups.some((g) => !g.defaultExpanded)
  const allExpanded = groups.every((g) => isGroupExpanded(g.id, g.defaultExpanded))

  const handleToggleAllPastMonths = () => {
    const next: Record<string, boolean> = {}
    for (const g of groups) {
      next[g.id] = allExpanded ? g.defaultExpanded : true
    }
    setExpandedOverrides(next)
  }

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
    <div>
      <HistoryKpiRow summaries={summaries} targets={userTargets} isLoading={isLoading} />

      <div className="space-y-4 pt-4">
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
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-hairline bg-surface p-2">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter history by protein goal"
              className="inline-flex h-8 items-center rounded-md border border-hairline bg-surface p-0.5 dark:bg-surface-inset">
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
                    'h-full rounded-[4px] px-2.5 font-mono text-[11px] font-medium transition-colors',
                    filter === option.value
                      ? 'bg-white text-foreground shadow-sm dark:bg-surface'
                      : 'text-muted-foreground hover:text-foreground'
                  )}>
                  {option.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-60">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    if (searchTerm) setSearchTerm('')
                    else e.currentTarget.blur()
                  }
                }}
                placeholder="Search by food or date... (/)"
                aria-label="Search food history"
                className="h-8 rounded-md border border-hairline bg-surface-inset pl-8 font-mono text-xs shadow-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!hasActiveFilters && hasCollapsibleGroups && (
              <button
                type="button"
                onClick={handleToggleAllPastMonths}
                className="h-8 rounded-md border border-hairline bg-surface-inset px-2.5 font-mono text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground">
                {allExpanded ? 'Collapse older' : 'Expand all'}
              </button>
            )}

            <div
              role="group"
              aria-label="History view mode"
              className="inline-flex h-8 items-center rounded-md border border-hairline bg-surface p-0.5 dark:bg-surface-inset">
              <button
                type="button"
                aria-pressed={viewMode === 'cards'}
                onClick={() => setViewMode('cards')}
                className={cn(
                  'inline-flex h-full items-center gap-1 rounded-[4px] px-2.5 font-mono text-[11px] font-medium transition-colors',
                  viewMode === 'cards'
                    ? 'bg-white text-foreground shadow-sm dark:bg-surface'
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
                  'inline-flex h-full items-center gap-1 rounded-[4px] px-2.5 font-mono text-[11px] font-medium transition-colors',
                  viewMode === 'list'
                    ? 'bg-white text-foreground shadow-sm dark:bg-surface'
                    : 'text-muted-foreground hover:text-foreground'
                )}>
                <List className="h-3.5 w-3.5" />
                List
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <HistoryCardGridSkeleton />
        ) : summaries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-hairline bg-surface px-4 py-14 text-center">
            <p className="text-sm font-medium text-foreground">No saved days yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Log your meals on Today and click Save Day to build your history.
            </p>
            <Button asChild size="sm" className="mt-4">
              <Link href="/">Go to Today</Link>
            </Button>
          </div>
        ) : filteredSummaries.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-hairline bg-surface px-4 py-12 text-center">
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
        ) : (
          <div data-save-target="history-grid" className="space-y-5">
            {groups.map((group) => {
              const expanded = isGroupExpanded(group.id, group.defaultExpanded)
              return (
                <HistoryGroupSection
                  key={group.id}
                  group={group}
                  isExpanded={expanded}
                  onToggle={() => toggleGroup(group.id, expanded)}
                  viewMode={viewMode}
                  userTargets={userTargets}
                  selectedSummaryId={selectedSummary?.id}
                  onSelectSummary={setSelectedSummary}
                  onDeleteSummary={onDeleteSummary}
                  onRequestListDelete={setDeleteConfirmation}
                  onHoverDateChange={setHoveredDateKey}
                />
              )
            })}
          </div>
        )}

        <ConfirmDeleteDialog
          open={Boolean(deleteConfirmation)}
          onOpenChange={(open) => {
            if (!open) setDeleteConfirmation(null)
          }}
          title="Delete Food Summary"
          description="Are you sure you want to delete this food summary? You can undo this right after deleting."
          onConfirm={handleConfirmDelete}
        />

        <SummaryModal
          selectedSummary={selectedSummary}
          userTargets={userTargets}
          setSelectedSummary={setSelectedSummary}
          summaries={summaries}
          onDeleteSummary={onDeleteSummary}
          onLogDayAgain={
            onLogDayAgain
              ? (summary) => {
                  if (onLogDayAgain(summary) !== false) {
                    setSelectedSummary(null)
                  }
                }
              : undefined
          }
          isLoadingFoods={isLoadingFoods}
        />
      </div>
    </div>
  )
}
