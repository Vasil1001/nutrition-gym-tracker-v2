'use client'

import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Search, X } from 'lucide-react'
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
import { TruncatedText } from '@/components/ui/truncated-text'
import { summarizeItems } from '@/lib/food-summary-utils'
import {
  hydrateMealWithLiveFoods,
  type HydratedMealItem,
  type NewMealPayload
} from '@/lib/meal-utils'
import { formatHumanPortion, formatPortionCount, roundPortionCount } from '@/lib/portion-utils'
import type { UpdateMealInput } from '@/hooks/useMeals'
import type { Food, MealItem, SavedMeal } from '@/lib/types'
import { cn } from '@/lib/utils'

interface EditMealModalProps {
  meal: SavedMeal | null
  isCreating?: boolean
  foods: Food[]
  onClose: () => void
  onUpdateMeal: (input: UpdateMealInput) => Promise<SavedMeal>
  onCreateMeal?: (payload: NewMealPayload) => Promise<SavedMeal>
}

function scaleFromUnit(item: HydratedMealItem, nextCount: number): HydratedMealItem {
  return {
    ...item,
    count: nextCount,
    protein: Number((item.unitProtein * nextCount).toFixed(2)),
    calories: Number((item.unitCalories * nextCount).toFixed(2)),
    carbs: Number((item.unitCarbs * nextCount).toFixed(2))
  }
}

function toCleanMealItem(item: HydratedMealItem): MealItem {
  return {
    ...(item.food_id !== undefined ? { food_id: item.food_id } : {}),
    name: item.name,
    ...(item.serving_size ? { serving_size: item.serving_size } : {}),
    count: item.count,
    protein: item.protein,
    calories: item.calories,
    carbs: item.carbs
  }
}

const formatMacro = (value: number) => Number(value.toFixed(1)).toString()
const matchesFood = (item: MealItem, food: Food) =>
  food.id !== undefined && item.food_id !== undefined
    ? item.food_id === food.id
    : item.name.toLowerCase() === food.name.toLowerCase()

export function EditMealModal({
  meal,
  isCreating = false,
  foods,
  onClose,
  onUpdateMeal,
  onCreateMeal
}: EditMealModalProps) {
  const isOpen = Boolean(meal) || isCreating
  const [name, setName] = useState('')
  const [items, setItems] = useState<HydratedMealItem[]>([])
  const [foodQuery, setFoodQuery] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    if (meal) {
      setName(meal.name)
      setItems(hydrateMealWithLiveFoods(meal, foods).hydratedItems)
    } else {
      setName('')
      setItems([])
    }
    setFoodQuery('')
    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, meal?.id, isCreating])

  const totals = useMemo(() => summarizeItems(items), [items])

  const matchingCatalogFoods = useMemo(() => {
    const q = foodQuery.trim().toLowerCase()
    const list = q ? foods.filter((food) => food.name.toLowerCase().includes(q)) : foods
    return list.slice(0, 8)
  }, [foods, foodQuery])

  const getExistingItemCount = (food: Food) => items.find((item) => matchesFood(item, food))?.count ?? 0

  const handleAdjustItem = (index: number, delta: number) => {
    setItems((prev) =>
      prev.flatMap((item, idx) => {
        if (idx !== index) return [item]
        const nextCount = roundPortionCount(item.count + delta)
        return nextCount <= 0 ? [] : [scaleFromUnit(item, nextCount)]
      })
    )
  }

  const handleRemoveItem = (index: number) => setItems((prev) => prev.filter((_, idx) => idx !== index))

  const handleAddCatalogFood = (food: Food) => {
    setItems((prev) => {
      const existingIdx = prev.findIndex((item) => matchesFood(item, food))
      if (existingIdx >= 0) {
        return prev.map((item, idx) => (idx === existingIdx ? scaleFromUnit(item, roundPortionCount(item.count + 1)) : item))
      }
      const [unitProtein, unitCalories, unitCarbs] = [Number(food.protein), Number(food.calories), Number(food.carbs)]
      return [...prev, {
        ...(food.id !== undefined ? { food_id: food.id } : {}),
        name: food.name,
        serving_size: food.serving_size,
        count: 1,
        protein: Number(unitProtein.toFixed(2)),
        calories: Number(unitCalories.toFixed(2)),
        carbs: Number(unitCarbs.toFixed(2)),
        isMissing: false,
        unitProtein,
        unitCalories,
        unitCarbs
      }]
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Please enter a meal name.')
      return
    }
    if (items.length === 0) {
      setError('Add at least one food to save this meal.')
      return
    }

    try {
      setIsSaving(true)
      setError(null)
      const cleanItems = items.map(toCleanMealItem)
      if (isCreating || !meal) {
        if (!onCreateMeal) throw new Error('Creating meals is unavailable')
        await onCreateMeal({ name: trimmed, items: cleanItems, ...totals })
      } else {
        await onUpdateMeal({ id: meal.id, name: trimmed, items: cleanItems, ...totals })
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save meal')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[480px] sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle>{isCreating ? 'New Meal' : 'Edit Meal'}</DialogTitle>
          <DialogDescription>
            {isCreating
              ? 'Name your meal and pick foods to log together in 1 tap.'
              : 'Rename your meal, adjust portions, or add more foods.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="edit-meal-name" className="text-xs font-medium text-muted-foreground">
              Meal Name
            </label>
            <Input
              id="edit-meal-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Post-Workout Chicken & Rice"
              className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm dark:border-white/15 dark:bg-[#19191f]"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-muted-foreground">Ingredients ({items.length})</span>
              <span className="flex items-center gap-2.5 font-semibold tabular-nums">
                <span className="text-[#FF9800]">{Math.round(totals.totalCalories)} cal</span>
                <span className="text-[#2196F3]">{formatMacro(totals.totalProtein)}g protein</span>
                <span className="text-[#4CAF50]">{formatMacro(totals.totalCarbs)}g carbs</span>
              </span>
            </div>

            {items.length === 0 ? (
              <p className="rounded-xl bg-white px-3.5 py-4 text-center text-xs text-muted-foreground dark:bg-[#19191f]">
                No ingredients yet. Add foods below.
              </p>
            ) : (
              <div className="max-h-48 divide-y divide-black/5 overflow-y-auto rounded-xl bg-white dark:divide-white/[0.06] dark:bg-[#19191f]">
                {items.map((item, idx) => (
                  <div
                    key={`${item.food_id ?? item.name}-${idx}`}
                    className="flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <TruncatedText
                          text={item.name}
                          className="text-sm font-medium text-foreground"
                        />
                        {item.isMissing && (
                          <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                            Deleted
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatHumanPortion(item.serving_size, item.count)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => handleAdjustItem(idx, -0.25)} className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent bg-black/5 text-foreground transition-all duration-100 hover:border-black/15 hover:bg-black/10 hover:text-red-500 active:scale-90 dark:bg-[#2e3039] dark:hover:border-white/20 dark:hover:bg-[#383b46] dark:hover:text-red-400">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-[34px] text-center text-xs font-semibold tabular-nums text-foreground">
                        x{formatPortionCount(item.count)}
                      </span>
                      <button type="button" aria-label={`Increase ${item.name}`} onClick={() => handleAdjustItem(idx, 0.25)} className="flex h-7 w-7 items-center justify-center rounded-md border border-transparent bg-black/5 text-foreground transition-all duration-100 hover:border-black/15 hover:bg-black/10 hover:text-emerald-600 active:scale-90 dark:bg-[#2e3039] dark:hover:border-white/20 dark:hover:bg-[#383b46] dark:hover:text-emerald-400">
                        <Plus className="h-3 w-3" />
                      </button>
                      <button type="button" aria-label={`Remove ${item.name}`} onClick={() => handleRemoveItem(idx)} className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-all duration-100 hover:bg-destructive/10 hover:text-destructive active:scale-90">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="edit-meal-add-search" className="text-xs font-medium text-muted-foreground">Add Food to Meal</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input id="edit-meal-add-search" value={foodQuery} onChange={(e) => setFoodQuery(e.target.value)} placeholder="Search your foods to add..." className="h-9 rounded-xl border border-black/10 bg-white pl-8 pr-3 text-xs dark:border-white/15 dark:bg-[#19191f]" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {matchingCatalogFoods.map((food) => {
                const count = getExistingItemCount(food)
                return (
                  <button
                    key={food.id ?? food.name}
                    type="button"
                    onClick={() => handleAddCatalogFood(food)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                      count > 0
                        ? 'bg-primary/15 text-primary hover:bg-primary/25'
                        : 'bg-white text-foreground hover:bg-primary/15 hover:text-primary dark:bg-[#19191f] dark:hover:bg-primary/20'
                    )}>
                    <Plus className="h-3 w-3" />
                    <span>{food.name}</span>
                    {count > 0 && <span className="tabular-nums opacity-80">x{formatPortionCount(count)}</span>}
                  </button>
                )
              })}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : isCreating ? 'Create Meal' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
