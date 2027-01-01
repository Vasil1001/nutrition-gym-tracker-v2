'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useFoodSearch } from '@/hooks/useFoodSearch'
import { NormalizedFoodResult, scaleMacrosByGrams } from '@/lib/food-search-types'
import type { Food } from '@/lib/types'
import { FoodSearchDetailView, type FoodSearchDraft } from './food-search-detail-view'

interface FoodSearchTabProps {
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<void>
  onSelectedDraftChange?: (draft: FoodSearchDraft | null) => void
  onCustomizeFood: (draft: FoodSearchDraft) => void
  onSwitchToCustom: () => void
  isSubmitting: boolean
}

const SUGGESTED_QUERIES = ['Chicken breast', 'Banana', 'Greek yogurt', 'Sweet potato', 'Oats']

export function FoodSearchTab({
  onAddFood,
  onSelectedDraftChange,
  onCustomizeFood,
  onSwitchToCustom,
  isSubmitting
}: FoodSearchTabProps) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<NormalizedFoodResult | null>(null)
  const [selectedLabel, setSelectedLabel] = useState('')
  const [gramsInput, setGramsInput] = useState('100')

  const { data, isFetching, isDebouncing, isError, error, debouncedQuery } = useFoodSearch(
    query,
    page
  )

  const handleQueryChange = (next: string) => {
    setQuery(next)
    setPage(1)
  }

  const handleSelectResult = (item: NormalizedFoodResult) => {
    const firstPortion = item.portions[0] ?? { label: '100g', grams: 100 }
    setSelected(item)
    setSelectedLabel(firstPortion.label)
    setGramsInput(String(firstPortion.grams))
  }

  const parsedGrams = useMemo(() => {
    const num = Number(gramsInput)
    return Number.isFinite(num) && num > 0 ? num : 0
  }, [gramsInput])

  const scaled = useMemo(() => {
    if (!selected || parsedGrams <= 0) return { calories: 0, protein: 0, carbs: 0 }
    return scaleMacrosByGrams(selected.per100g, parsedGrams)
  }, [selected, parsedGrams])

  const formattedServingSize = useMemo(() => {
    if (!selected || parsedGrams <= 0) return '100g'
    const roundedGrams = Math.round(parsedGrams)
    if (!selectedLabel || /^100\s*g$/i.test(selectedLabel)) {
      return `${roundedGrams}g`
    }
    if (selectedLabel.toLowerCase().includes(`${roundedGrams}g`)) {
      return selectedLabel
    }
    return `${selectedLabel} (${roundedGrams}g)`
  }, [selected, selectedLabel, parsedGrams])

  const currentDraft = useMemo(() => {
    if (!selected || parsedGrams <= 0) return null
    return {
      name: selected.brand ? `${selected.name} (${selected.brand})` : selected.name,
      serving_size: formattedServingSize,
      calories: String(scaled.calories),
      protein: String(scaled.protein),
      carbs: String(scaled.carbs)
    }
  }, [selected, parsedGrams, formattedServingSize, scaled])

  useEffect(() => {
    onSelectedDraftChange?.(currentDraft)
  }, [currentDraft, onSelectedDraftChange])

  if (selected) {
    return (
      <FoodSearchDetailView
        selected={selected}
        selectedLabel={selectedLabel}
        gramsInput={gramsInput}
        parsedGrams={parsedGrams}
        formattedServingSize={formattedServingSize}
        scaled={scaled}
        currentDraft={currentDraft}
        isSubmitting={isSubmitting}
        onBack={() => setSelected(null)}
        onSelectPortion={(label, grams) => {
          setSelectedLabel(label)
          setGramsInput(String(grams))
        }}
        onGramsChange={(raw) => {
          setGramsInput(raw)
          setSelectedLabel('')
        }}
        onAddFood={onAddFood}
        onCustomizeFood={onCustomizeFood}
      />
    )
  }

  const results = data?.results ?? []
  const bothDegraded = data?.sources.usda === 'degraded' && data?.sources.off === 'degraded'

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="relative min-w-0">
        <span className="pointer-events-none absolute left-3 top-1/2 flex -translate-y-1/2 items-center justify-center">
          <Search className="h-4 w-4 text-muted-foreground" />
        </span>
        <Input
          aria-label="Search USDA and branded foods"
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search foods (e.g., chicken breast, banana)..."
          className="h-10 w-full rounded-xl border border-black/10 bg-surface-inset px-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15"
        />
        {isFetching || isDebouncing ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </span>
        ) : query.length > 0 ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => handleQueryChange('')}
            className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {query.trim().length < 2 && (
        <div className="space-y-2 pt-1">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-600 dark:text-zinc-300">
            Quick lookups
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQueryChange(term)}
                className="rounded-md border border-hairline bg-surface-inset px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition-colors hover:border-black/25 hover:text-foreground dark:border-white/[0.12] dark:text-zinc-200 dark:hover:border-white/30 dark:hover:bg-[#23252d]">
                {term}
              </button>
            ))}
          </div>
        </div>
      )}

      {(isError || bothDegraded) && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300">
          <p className="font-medium">
            {isError && error instanceof Error
              ? error.message
              : 'Live food databases are temporarily unreachable.'}
          </p>
          <button
            type="button"
            onClick={onSwitchToCustom}
            className="mt-1.5 font-semibold underline underline-offset-2">
            Switch to Custom tab to add manually
          </button>
        </div>
      )}

      {debouncedQuery.length >= 2 && !isFetching && !isError && results.length === 0 && (
        <div className="rounded-xl border border-hairline bg-surface-inset p-4 text-center text-xs text-muted-foreground">
          No matches found for &ldquo;{debouncedQuery}&rdquo;.{' '}
          <button
            type="button"
            onClick={onSwitchToCustom}
            className="font-semibold text-foreground underline underline-offset-2">
            Add custom food
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-2.5">
          <div className="max-h-[340px] min-w-0 space-y-1.5 overflow-y-auto overflow-x-hidden pr-1">
            {results.map((item) => (
              <button
                key={item.externalId}
                type="button"
                onClick={() => handleSelectResult(item)}
                className="group flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-black/5 bg-surface-inset px-3 py-2.5 text-left transition-colors hover:border-primary/50 hover:bg-black/[0.02] dark:border-hairline dark:hover:border-primary/50 dark:hover:bg-[#23252d]">
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-foreground">
                      {item.name}
                    </span>
                    {item.brand && (
                      <span className="truncate text-[11px] text-muted-foreground">
                        · {item.brand}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">
                    <span className="text-amber-600/90 dark:text-[#FFB000]/85">
                      {item.per100g.calories} cal
                    </span>
                    {' · '}
                    <span className="text-sky-600/90 dark:text-[#38BDF8]/90">
                      {item.per100g.protein}g protein
                    </span>
                    {' · '}
                    <span className="text-emerald-600/90 dark:text-macro-carbs/90">
                      {item.per100g.carbs}g carbs
                    </span>{' '}
                    <span className="opacity-70">/ 100g</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-md border border-hairline bg-black/[0.03] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground dark:bg-white/[0.04]">
                  {item.source === 'usda' ? 'USDA' : 'OFF'}
                </span>
              </button>
            ))}
          </div>

          {(page > 1 || data?.hasMore) && (
            <nav
              aria-label="Search results pagination"
              className="flex items-center justify-between border-t border-hairline pt-2.5 text-xs tabular-nums">
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                Page {page} · {results.length} results
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={page <= 1 || isFetching}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-7 gap-1 rounded-md border border-hairline bg-surface-inset px-2 text-xs font-medium text-foreground hover:bg-surface-hover disabled:opacity-40 dark:border-white/[0.12] dark:hover:bg-[#23252d]">
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!data?.hasMore || isFetching}
                  onClick={() => setPage((p) => p + 1)}
                  className="h-7 gap-1 rounded-md border border-hairline bg-surface-inset px-2 text-xs font-medium text-foreground hover:bg-surface-hover disabled:opacity-40 dark:border-white/[0.12] dark:hover:bg-[#23252d]">
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </nav>
          )}
        </div>
      )}
    </div>
  )
}
