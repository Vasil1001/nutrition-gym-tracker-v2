'use client'

import { ArrowLeft, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MACRO_COLORS } from '@/lib/macro-colors'
import type { NormalizedFoodResult } from '@/lib/food-search-types'
import { getGrainPrepHint } from '@/lib/portion-presets'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

export interface FoodSearchDraft {
  name: string
  serving_size: string
  calories: string
  protein: string
  carbs: string
}

interface FoodSearchDetailViewProps {
  selected: NormalizedFoodResult
  selectedLabel: string
  gramsInput: string
  parsedGrams: number
  formattedServingSize: string
  scaled: { calories: number; protein: number; carbs: number }
  currentDraft: FoodSearchDraft | null
  isSubmitting: boolean
  onBack: () => void
  onSelectPortion: (label: string, grams: number) => void
  onGramsChange: (raw: string) => void
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<void>
  onCustomizeFood: (draft: FoodSearchDraft) => void
}

export function FoodSearchDetailView({
  selected,
  selectedLabel,
  gramsInput,
  parsedGrams,
  formattedServingSize,
  scaled,
  currentDraft,
  isSubmitting,
  onBack,
  onSelectPortion,
  onGramsChange,
  onAddFood,
  onCustomizeFood
}: FoodSearchDetailViewProps) {
  const prepHint = getGrainPrepHint(selected.name, selectedLabel)
  const isCustomGramsActive =
    selectedLabel === '' ||
    !selected.portions.some(
      (p) => Math.round(parsedGrams) === Math.round(p.grams) && selectedLabel === p.label
    )

  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="space-y-1.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to results
        </button>

        <div className="min-w-0 rounded-xl border border-hairline bg-surface-inset p-3.5">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{selected.name}</p>
              <p className="mt-0.5 truncate text-[11px] tabular-nums text-muted-foreground">
                {selected.brand ? `${selected.brand} · ` : ''}
                <span className="text-amber-600/90 dark:text-[#FFB000]/85">
                  {selected.per100g.calories} cal
                </span>
                {' · '}
                <span className="text-sky-600/90 dark:text-[#38BDF8]/90">
                  {selected.per100g.protein}g protein
                </span>
                {' · '}
                <span className="text-emerald-600/90 dark:text-macro-carbs/90">
                  {selected.per100g.carbs}g carbs
                </span>{' '}
                <span className="opacity-70">/ 100g</span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {prepHint && (
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-amber-600 dark:text-amber-300">
                  {prepHint}
                </span>
              )}
              <span className="rounded-md border border-hairline bg-black/[0.04] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground dark:bg-white/[0.04]">
                {selected.source === 'usda' ? 'USDA' : 'Branded'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-hairline bg-surface-inset p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-600 dark:text-zinc-300">
            Portion Size
          </span>
          <span className="font-mono text-[11px] tabular-nums text-zinc-500 dark:text-zinc-400">
            {formattedServingSize}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {selected.portions.map((portion) => {
            const isActive =
              Math.round(parsedGrams) === Math.round(portion.grams) &&
              selectedLabel === portion.label
            return (
              <button
                key={`${portion.label}-${portion.grams}`}
                type="button"
                onClick={() => onSelectPortion(portion.label, portion.grams)}
                className={cn(
                  'h-8 rounded-md border px-2.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:border-brand-lime dark:bg-brand-lime/15 dark:text-brand-lime'
                    : 'border-black/10 bg-surface text-zinc-900 hover:border-black/25 hover:bg-surface-hover dark:border-white/[0.12] dark:bg-[#23252d] dark:text-zinc-100 dark:hover:border-white/30 dark:hover:bg-[#2b2e38]'
                )}>
                <span>{portion.label}</span>
                <span
                  className={cn(
                    'ml-1.5 font-mono text-[10px] tabular-nums',
                    isActive
                      ? 'text-emerald-700/80 dark:text-brand-lime/80'
                      : 'text-zinc-500 dark:text-zinc-300/75'
                  )}>
                  {portion.grams}g
                </span>
              </button>
            )
          })}
          <label
            htmlFor="search-custom-grams"
            className={cn(
              'inline-flex h-8 cursor-text items-center rounded-md border px-2.5 transition-colors',
              isCustomGramsActive
                ? 'border-emerald-500 bg-emerald-500/15 dark:border-brand-lime dark:bg-brand-lime/15'
                : 'border-black/10 bg-surface focus-within:border-emerald-500 dark:border-white/[0.12] dark:bg-[#23252d] dark:focus-within:border-brand-lime'
            )}>
            <Input
              id="search-custom-grams"
              aria-label="Custom grams"
              type="number"
              min="1"
              max="2000"
              step="1"
              value={gramsInput}
              onChange={(e) => onGramsChange(e.target.value)}
              className="h-6 w-12 border-0 bg-transparent px-0 text-right font-mono text-xs font-semibold tabular-nums text-foreground shadow-none focus-visible:ring-0"
            />
            <span className="ml-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-300/80">
              g
            </span>
          </label>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-surface-inset px-4 py-3.5 tabular-nums">
        {[
          { label: 'Calories', value: `${scaled.calories}`, color: MACRO_COLORS.calories, align: 'items-start text-left' },
          { label: 'Protein', value: `${scaled.protein}g`, color: MACRO_COLORS.protein, align: 'items-center text-center' },
          { label: 'Carbs', value: `${scaled.carbs}g`, color: MACRO_COLORS.carbs, align: 'items-end text-right' }
        ].map((col) => (
          <div key={col.label} className={cn('flex flex-col space-y-0.5', col.align)}>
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
          title="Edit name, serving label, or macros in Custom tab"
          onClick={() => {
            if (currentDraft) onCustomizeFood(currentDraft)
          }}
          className="h-10 rounded-xl border-hairline bg-surface-inset px-3.5 text-xs font-semibold text-foreground hover:bg-surface-hover dark:border-white/[0.12] dark:text-zinc-100 dark:hover:border-white/25 dark:hover:bg-[#23252d]">
          <Pencil className="mr-1.5 h-3.5 w-3.5" />
          Edit &amp; Save
        </Button>
      </div>
    </div>
  )
}
