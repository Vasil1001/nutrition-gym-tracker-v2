'use client'

import { useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getServingQuickChipsForName } from '@/lib/portion-presets'
import { cn } from '@/lib/utils'

export type FoodFormState = {
  name: string
  serving_size: string
  protein: string
  calories: string
  carbs: string
}

interface CustomFoodFormProps {
  value: FoodFormState
  onChange: (next: FoodFormState) => void
  onSubmit: (e: React.FormEvent) => void
  error: string | null
  isSubmitting: boolean
}

export function CustomFoodForm({
  value,
  onChange,
  onSubmit,
  error,
  isSubmitting
}: CustomFoodFormProps) {
  const servingQuickChips = useMemo(
    () => getServingQuickChipsForName(value.name),
    [value.name]
  )

  return (
    <form onSubmit={onSubmit} className="grid gap-5 py-2">
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="grid gap-4">
        <div className="grid gap-1.5">
          <label htmlFor="name" className="text-xs font-medium text-muted-foreground">
            Food Name
          </label>
          <Input
            id="name"
            value={value.name}
            onChange={(e) => onChange({ ...value, name: e.target.value })}
            className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
            placeholder="e.g., Greek Yogurt"
            required
          />
        </div>
        <div className="grid gap-2">
          <label htmlFor="serving" className="text-xs font-medium text-muted-foreground">
            Serving Size
          </label>
          <Input
            id="serving"
            value={value.serving_size}
            onChange={(e) => onChange({ ...value, serving_size: e.target.value })}
            className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
            required
            placeholder="e.g., 1 large egg (50g), 1 scoop (30g)"
          />
          <div className="flex flex-wrap gap-1.5">
            {servingQuickChips.map((chip) => {
              const isSelected = value.serving_size.trim() === chip
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChange({ ...value, serving_size: chip })}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-black/5 text-muted-foreground hover:bg-black/10 hover:text-foreground dark:bg-[#19191f] dark:hover:bg-[#23252d]'
                  )}>
                  {chip}
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="grid gap-1.5">
          <label
            htmlFor="calories"
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-[#FF9800]" />
            Calories
          </label>
          <Input
            id="calories"
            value={value.calories}
            onChange={(e) => onChange({ ...value, calories: e.target.value })}
            className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
            required
            type="number"
            min="0"
            placeholder="0"
          />
        </div>
        <div className="grid gap-1.5">
          <label
            htmlFor="protein"
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-[#2196F3]" />
            Protein (g)
          </label>
          <Input
            id="protein"
            value={value.protein}
            onChange={(e) => onChange({ ...value, protein: e.target.value })}
            className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
            required
            type="number"
            min="0"
            step="0.1"
            placeholder="0"
          />
        </div>
        <div className="grid gap-1.5">
          <label
            htmlFor="carbs"
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <span className="h-2 w-2 rounded-full bg-[#4CAF50]" />
            Carbs (g)
          </label>
          <Input
            id="carbs"
            value={value.carbs}
            onChange={(e) => onChange({ ...value, carbs: e.target.value })}
            className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
            required
            type="number"
            min="0"
            step="0.1"
            placeholder="0"
          />
        </div>
      </div>
      <Button
        type="submit"
        className="mt-2 h-10 w-full rounded-xl font-semibold"
        disabled={isSubmitting}>
        {isSubmitting ? 'Adding...' : 'Add Food'}
      </Button>
    </form>
  )
}

