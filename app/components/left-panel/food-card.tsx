'use client'

import { useState } from 'react'
import { ChevronDown, Minus, SlidersHorizontal, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog'
import { TruncatedText } from '@/components/ui/truncated-text'
import { formatPortionCount } from '@/lib/portion-utils'
import { FoodCardProps } from '@/lib/types'
import { cn } from '@/lib/utils'
import { MacroBarGrid } from './macro-bar-grid'

const MEAL_BENCHMARKS = {
  calories: 500,
  protein: 40,
  carbs: 60
} as const

export default function FoodCard({
  food,
  count,
  onAdd,
  onRemove,
  onRemoveFoodCard,
  onOpenDetail,
  activeSortMetric = null,
  isNew = false,
  onDismissNew
}: FoodCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const isSelected = count > 0
  const servingLabel = `${food.serving_size}${isSelected ? ` · ${Math.round(food.calories * count)} cal` : ' serving'}`

  const handleConfirmDelete = () => {
    onRemoveFoodCard()
    setShowDeleteDialog(false)
  }

  return (
    <div>
      <Card
        onMouseLeave={() => {
          if (isNew) onDismissNew?.()
        }}
        className={cn(
          'group relative flex h-full cursor-pointer select-none flex-col justify-between rounded-xl border-0 p-3 transition-all duration-150 active:scale-[0.985]',
          isSelected
            ? 'ring-[2px] ring-inset ring-primary dark:bg-[#323540]'
            : 'ring-1 ring-inset ring-black/5 hover:bg-surface-hover dark:ring-transparent'
        )}>
        {isNew && (
          <span
            aria-label="Newly added food"
            className="pointer-events-none absolute left-1.5 top-1 z-20 -rotate-12 rounded-[4px] bg-[#FF7A00] px-1.5 py-0.5 font-mono text-[9px] font-extrabold uppercase leading-none tracking-wider text-[#0f0f12] shadow-sm transition-opacity duration-200 group-hover:opacity-0">
            NEW
          </span>
        )}
        {/* Uniform 4-corner flex header: name + serving left, xN/Trash stacked over Edit right */}
        <div className="mb-3.5 flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-col items-start">
            <h3 className="w-full truncate text-sm font-semibold leading-5 text-foreground">
              <TruncatedText
                text={food.name}
                subtitle={food.serving_size}
                renderTrigger={({ measureRef, onCheckTruncation }) => (
                  <button
                    ref={measureRef as React.RefObject<HTMLButtonElement>}
                    type="button"
                    onMouseEnter={onCheckTruncation}
                    onFocus={onCheckTruncation}
                    onClick={onAdd}
                    aria-label={isSelected ? `Add another ${food.name}` : `Add ${food.name}`}
                    className="w-full truncate text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                    {food.name}
                  </button>
                )}
              />
            </h3>
            {onOpenDetail ? (
              <button
                type="button"
                aria-label={`Choose portion size for ${food.name}`}
                onClick={onOpenDetail}
                className="relative z-10 mt-0.5 flex max-w-full items-center gap-1 rounded px-0 text-xs tabular-nums leading-4 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                <TruncatedText text={servingLabel} className="min-w-0 truncate" />
                <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />
              </button>
            ) : (
              <TruncatedText
                text={servingLabel}
                className="mt-0.5 w-full text-xs tabular-nums leading-4 text-muted-foreground"
              />
            )}
          </div>

          <div className="relative z-10 flex shrink-0 flex-col items-end gap-1">
            <div className="flex h-6 items-center gap-1">
              {isSelected ? (
                <>
                  <button
                    type="button"
                    aria-label={`Remove one ${food.name}`}
                    onClick={onRemove}
                    className="flex h-6 w-6 items-center justify-center rounded-md bg-black/5 text-foreground opacity-100 transition-all hover:bg-black/10 hover:text-red-500 focus-visible:opacity-100 active:scale-90 dark:bg-[#23252d] dark:hover:bg-[#3b3e4a] dark:hover:text-red-400 sm:opacity-0 sm:group-hover:opacity-100">
                    <Minus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Add one ${food.name}`}
                    onClick={onAdd}
                    className="flex h-6 items-center rounded-md bg-primary/15 px-1.5 text-xs font-semibold tabular-nums text-primary transition-all hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary active:scale-95">
                    x{formatPortionCount(count)}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  aria-label={`Delete ${food.name}`}
                  onClick={() => setShowDeleteDialog(true)}
                  className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground opacity-100 transition-all hover:bg-black/5 hover:text-destructive focus-visible:opacity-100 active:scale-90 dark:hover:bg-white/10 sm:opacity-0 sm:group-hover:opacity-100">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {onOpenDetail && (
              <button
                type="button"
                aria-label={`Edit or adjust portion for ${food.name}`}
                title="Portions & Edit"
                onClick={onOpenDetail}
                className="flex h-5 w-6 items-center justify-center rounded-md text-muted-foreground opacity-55 transition-all hover:bg-black/5 hover:text-foreground hover:opacity-100 focus-visible:opacity-100 active:scale-90 dark:hover:bg-white/10 sm:group-hover:opacity-100">
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <MacroBarGrid
          calories={food.calories}
          protein={food.protein}
          carbs={food.carbs}
          benchmarks={MEAL_BENCHMARKS}
          activeSortMetric={activeSortMetric}
          dimZeroGrams
        />
      </Card>

      <ConfirmDeleteDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Food Card"
        description={`Are you sure you want to delete ${food.name}? You can undo this right after deleting.`}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
