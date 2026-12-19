'use client'

import { useState } from 'react'
import { Minus, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { FoodCardProps } from '@/lib/types'
import { cn } from '@/lib/utils'

const MEAL_BENCHMARKS = {
  protein: 40,
  carbs: 60,
  calories: 500
} as const

const MACRO_COLORS = {
  protein: '#2196F3',
  carbs: '#4CAF50',
  calories: '#FF9800'
} as const

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

export default function FoodCard({
  food,
  count,
  onAdd,
  onRemove,
  onRemoveFoodCard,
  activeSortMetric = null
}: FoodCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const isSelected = count > 0

  const handleConfirmDelete = () => {
    onRemoveFoodCard()
    setShowDeleteDialog(false)
  }

  const macroCols = [
    {
      key: 'protein' as const,
      label: 'Protein',
      value: `${formatMacro(food.protein)}g`,
      fill: Math.min(100, (food.protein / MEAL_BENCHMARKS.protein) * 100),
      color: MACRO_COLORS.protein
    },
    {
      key: 'carbs' as const,
      label: 'Carbs',
      value: `${formatMacro(food.carbs)}g`,
      fill: Math.min(100, (food.carbs / MEAL_BENCHMARKS.carbs) * 100),
      color: MACRO_COLORS.carbs
    },
    {
      key: 'calories' as const,
      label: 'Calories',
      value: `${Math.round(food.calories)}`,
      fill: Math.min(100, (food.calories / MEAL_BENCHMARKS.calories) * 100),
      color: MACRO_COLORS.calories
    }
  ]

  return (
    <div>
      <Card
        className={cn(
          'group relative flex h-full cursor-pointer select-none flex-col justify-between rounded-xl border p-3.5 transition-all duration-150 focus-within:ring-1 focus-within:ring-inset focus-within:ring-primary/50 active:scale-[0.985]',
          isSelected
            ? 'border-primary dark:border-primary dark:bg-[#323540]'
            : 'border-transparent hover:bg-[#eaeaee] dark:border-transparent dark:hover:bg-[#343742]'
        )}>
        {/* Top-right corner: Trash on hover when unselected; subtle [−] xN when selected */}
        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1">
          {isSelected ? (
            <>
              <button
                type="button"
                aria-label={`Remove one ${food.name}`}
                onClick={onRemove}
                className="flex h-6 w-6 items-center justify-center rounded-md bg-black/5 text-foreground opacity-100 transition-opacity hover:bg-black/10 focus-visible:opacity-100 dark:bg-[#23252d] dark:hover:bg-[#3b3e4a] sm:opacity-0 sm:group-hover:opacity-100">
                <Minus className="h-3 w-3" />
              </button>
              <button
                type="button"
                aria-label={`Add one ${food.name}`}
                onClick={onAdd}
                className="flex h-6 items-center rounded-md bg-primary/15 px-1.5 text-xs font-semibold tabular-nums text-primary transition-colors hover:bg-primary/25">
                x{count}
              </button>
            </>
          ) : (
            <button
              type="button"
              aria-label={`Delete ${food.name}`}
              onClick={() => setShowDeleteDialog(true)}
              className="rounded-md p-1 text-muted-foreground opacity-100 transition-opacity hover:bg-black/5 hover:text-destructive focus-visible:opacity-100 dark:hover:bg-white/10 sm:opacity-0 sm:group-hover:opacity-100">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Header with full-card keyboard/pointer trigger */}
        <div className={cn('mb-3.5 space-y-0.5', isSelected ? 'pr-16' : 'pr-8')}>
          <h3 className="truncate text-sm font-semibold text-foreground">
            <button
              type="button"
              onClick={onAdd}
              aria-label={isSelected ? `Add another ${food.name}` : `Add ${food.name}`}
              className="w-full truncate text-left after:absolute after:inset-0 focus-visible:outline-none">
              {food.name}
            </button>
          </h3>
          <p className="truncate font-supreme text-xs tabular-nums text-muted-foreground">
            {food.serving_size}
            {isSelected ? ` · ${Math.round(food.calories * count)} cal` : ' serving'}
          </p>
        </div>

        {/* 3-Col Left-Aligned Value-over-Label Macro Bars */}
        <div className="grid grid-cols-3 gap-2.5 text-left tabular-nums">
          {macroCols.map((col) => (
            <div key={col.key} className="min-w-0 space-y-1">
              <div className="text-sm font-semibold leading-tight text-foreground">
                {col.value}
              </div>
              <div
                className={cn(
                  'text-[11px] leading-tight',
                  activeSortMetric === col.key
                    ? 'font-semibold text-foreground'
                    : 'text-muted-foreground'
                )}>
                {col.label}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                <div
                  className="h-full rounded-[2px] transition-all duration-300"
                  style={{ width: `${col.fill.toFixed(0)}%`, backgroundColor: col.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Food Card</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {food.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
