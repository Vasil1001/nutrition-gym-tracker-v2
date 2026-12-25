'use client'

import { useMemo, useState } from 'react'
import { ArrowLeft, Loader2, Search, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useFoodSearch } from '@/hooks/useFoodSearch'
import { NormalizedFoodResult, scaleMacrosByGrams } from '@/lib/food-search-types'
import { getGrainPrepHint } from '@/lib/portion-presets'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

interface FoodSearchTabProps {
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<void>
  onCustomizeFood: (draft: {
    name: string
    serving_size: string
    calories: string
    protein: string
    carbs: string
  }) => void
  onSwitchToCustom: () => void
  isSubmitting: boolean
}

const SUGGESTED_QUERIES = ['Chicken breast', 'Banana', 'Greek yogurt', 'Sweet potato', 'Oats']

export function FoodSearchTab({
  onAddFood,
  onCustomizeFood,
  onSwitchToCustom,
  isSubmitting
}: FoodSearchTabProps) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<NormalizedFoodResult | null>(null)
  const [selectedLabel, setSelectedLabel] = useState('')
  const [gramsInput, setGramsInput] = useState('100')

  const { data, isFetching, isDebouncing, isError, error, debouncedQuery } = useFoodSearch(query)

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

  if (selected) {
    const prepHint = getGrainPrepHint(selected.name, selectedLabel)
    return (
      <div className="space-y-4 py-1">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to results
        </button>

        <div className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/[0.09] dark:bg-[#19191f]">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{selected.name}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                {selected.brand ? `${selected.brand} · ` : ''}
                {selected.per100g.calories} cal · {selected.per100g.protein}g protein ·{' '}
                {selected.per100g.carbs}g carbs per 100g
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {prepHint && (
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {prepHint}
                </span>
              )}
              <span className="rounded-md border border-black/10 bg-black/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground dark:border-white/[0.09] dark:bg-white/[0.04]">
                {selected.source === 'usda' ? 'USDA' : 'Branded'}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Portion Size</span>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {formattedServingSize}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {selected.portions.map((portion) => {
              const isActive =
                Math.round(parsedGrams) === Math.round(portion.grams) &&
                selectedLabel === portion.label
              return (
                <button
                  key={`${portion.label}-${portion.grams}`}
                  type="button"
                  onClick={() => {
                    setSelectedLabel(portion.label)
                    setGramsInput(String(portion.grams))
                  }}
                  className={cn(
                    'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-black/10 bg-white text-foreground hover:border-black/25 dark:border-white/[0.09] dark:bg-[#19191f] dark:hover:border-white/25'
                  )}>
                  <span>{portion.label}</span>
                  <span className="ml-1.5 font-mono text-[10px] tabular-nums opacity-70">
                    {portion.grams}g
                  </span>
                </button>
              )
            })}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <label
              htmlFor="search-custom-grams"
              className="text-xs font-medium text-muted-foreground">
              Custom grams
            </label>
            <Input
              id="search-custom-grams"
              type="number"
              min="1"
              max="2000"
              step="1"
              value={gramsInput}
              onChange={(e) => {
                setGramsInput(e.target.value)
                setSelectedLabel('')
              }}
              className="h-9 w-24 rounded-xl border border-black/10 bg-white px-3 text-sm font-semibold tabular-nums dark:border-white/15 dark:bg-[#19191f]"
            />
            <span className="text-xs text-muted-foreground">g</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 rounded-xl border border-black/10 bg-white p-3 text-left tabular-nums dark:border-white/[0.09] dark:bg-[#19191f]">
          {[
            { label: 'Calories', value: `${scaled.calories}`, color: '#FF9800' },
            { label: 'Protein', value: `${scaled.protein}g`, color: '#2196F3' },
            { label: 'Carbs', value: `${scaled.carbs}g`, color: '#4CAF50' }
          ].map((col) => (
            <div key={col.label} className="space-y-0.5">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: col.color }} />
                {col.label}
              </div>
              <div className="text-sm font-semibold text-foreground">{col.value}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <Button
            type="button"
            disabled={isSubmitting || parsedGrams <= 0}
            onClick={() =>
              onAddFood({
                name: selected.brand ? `${selected.name} (${selected.brand})` : selected.name,
                serving_size: formattedServingSize,
                calories: scaled.calories,
                protein: scaled.protein,
                carbs: scaled.carbs
              })
            }
            className="h-10 flex-1 rounded-xl font-semibold">
            {isSubmitting ? 'Adding...' : 'Add to My Foods'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              onCustomizeFood({
                name: selected.brand ? `${selected.name} (${selected.brand})` : selected.name,
                serving_size: formattedServingSize,
                calories: String(scaled.calories),
                protein: String(scaled.protein),
                carbs: String(scaled.carbs)
              })
            }
            className="h-10 rounded-xl border-black/10 bg-white px-3 text-xs font-medium dark:border-white/[0.09] dark:bg-[#19191f]">
            <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
            Customize
          </Button>
        </div>
      </div>
    )
  }

  const results = data?.results ?? []
  const bothDegraded = data?.sources.usda === 'degraded' && data?.sources.off === 'degraded'

  return (
    <div className="space-y-3 py-1">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          aria-label="Search USDA and branded foods"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search foods (e.g., chicken breast, banana, greek yogurt)..."
          className="h-10 rounded-xl border border-black/10 bg-white px-9 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
        />
        {(isFetching || isDebouncing) && (
          <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {query.trim().length < 2 && (
        <div className="space-y-2 pt-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            Quick lookups
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUERIES.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setQuery(term)}
                className="rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-black/25 hover:text-foreground dark:border-white/[0.09] dark:bg-[#19191f] dark:hover:border-white/25">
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
        <div className="rounded-xl border border-black/10 bg-white p-4 text-center text-xs text-muted-foreground dark:border-white/[0.09] dark:bg-[#19191f]">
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
        <div className="max-h-[260px] space-y-1.5 overflow-y-auto pr-1">
          {results.map((item) => (
            <button
              key={item.externalId}
              type="button"
              onClick={() => handleSelectResult(item)}
              className="group flex w-full items-center justify-between gap-3 rounded-xl border border-black/5 bg-white px-3 py-2.5 text-left transition-colors hover:border-primary/50 hover:bg-black/[0.02] dark:border-white/[0.09] dark:bg-[#19191f] dark:hover:border-primary/50 dark:hover:bg-[#23252d]">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-semibold text-foreground">
                    {item.name}
                  </span>
                  {item.brand && (
                    <span className="truncate text-[11px] text-muted-foreground">
                      · {item.brand}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                  {item.per100g.calories} cal · {item.per100g.protein}g protein ·{' '}
                  {item.per100g.carbs}g carbs <span className="opacity-70">/ 100g</span>
                </p>
              </div>
              <span className="shrink-0 rounded-md border border-black/10 bg-black/[0.03] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground dark:border-white/[0.09] dark:bg-white/[0.04]">
                {item.source === 'usda' ? 'USDA' : 'OFF'}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
