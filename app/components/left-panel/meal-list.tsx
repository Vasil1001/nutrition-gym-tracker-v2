'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PixelBowlIcon } from '@/app/components/pixel-icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ConfirmDeleteDialog } from '@/components/ui/confirm-delete-dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { TruncatedText } from '@/components/ui/truncated-text'
import {
  hydrateMealWithLiveFoods,
  sortMeals,
  type HydratedSavedMeal,
  type MealSortOption,
  type NewMealPayload
} from '@/lib/meal-utils'
import { formatHumanPortion } from '@/lib/portion-utils'
import type { UpdateMealInput } from '@/hooks/useMeals'
import type { Food, SavedMeal } from '@/lib/types'
import { EditMealModal } from './edit-meal-modal'
import { MacroBarGrid } from './macro-bar-grid'
import { MealPreviewModal } from './meal-preview-modal'

const MEAL_CARD_BENCHMARKS = { protein: 60, carbs: 90, calories: 800 } as const

interface MealListProps {
  meals: SavedMeal[]
  foods: Food[]
  searchTerm: string
  sortBy?: MealSortOption
  isLoading: boolean
  isTableMissing?: boolean
  isCreateOpen?: boolean
  onOpenCreate?: () => void
  onCloseCreate?: () => void
  onLogMeal: (meal: SavedMeal) => void
  onCreateMeal?: (payload: NewMealPayload) => Promise<SavedMeal>
  onUpdateMeal: (input: UpdateMealInput) => Promise<SavedMeal>
  onDeleteMeal: (mealId: string) => void
}

export function MealList({
  meals,
  foods,
  searchTerm,
  sortBy = 'recent',
  isLoading,
  isTableMissing = false,
  isCreateOpen = false,
  onOpenCreate,
  onCloseCreate,
  onLogMeal,
  onCreateMeal,
  onUpdateMeal,
  onDeleteMeal
}: MealListProps) {
  const [mealToPreview, setMealToPreview] = useState<HydratedSavedMeal | null>(null)
  const [mealToEdit, setMealToEdit] = useState<SavedMeal | null>(null)
  const [mealToDelete, setMealToDelete] = useState<SavedMeal | null>(null)
  const [flashedMealId, setFlashedMealId] = useState<string | null>(null)
  const flashTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    }
  }, [])

  const handleLogWithFlash = (meal: SavedMeal) => {
    onLogMeal(meal)
    setFlashedMealId(meal.id)
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current)
    flashTimerRef.current = window.setTimeout(() => setFlashedMealId(null), 480)
  }

  const hydratedMeals = useMemo(
    () => meals.map((meal) => hydrateMealWithLiveFoods(meal, foods)),
    [meals, foods]
  )

  const filteredAndSortedMeals = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    const filtered = query
      ? hydratedMeals.filter(
          (meal) =>
            meal.name.toLowerCase().includes(query) ||
            meal.hydratedItems.some((item) => item.name.toLowerCase().includes(query))
        )
      : hydratedMeals
    return sortMeals(filtered, sortBy)
  }, [hydratedMeals, searchTerm, sortBy])

  const handleConfirmDelete = () => {
    if (!mealToDelete) return
    onDeleteMeal(mealToDelete.id)
    setMealToDelete(null)
  }

  const handleCloseEditor = () => {
    setMealToEdit(null)
    onCloseCreate?.()
  }

  if (isLoading) {
    return (
      <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3.5 overflow-hidden sm:grid-cols-2 md:grid-cols-1 min-[960px]:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex flex-col justify-between gap-3.5 rounded-xl bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton tone="subtle" className="h-3 w-16" />
              </div>
              <Skeleton className="h-7 w-16 rounded-lg" />
            </div>
            <div className="space-y-2 rounded-lg bg-surface-inset p-2.5">
              <Skeleton tone="subtle" className="h-3 w-3/4" />
              <Skeleton tone="subtle" className="h-3 w-2/3" />
              <Skeleton tone="subtle" className="h-3 w-1/2" />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="space-y-1">
                  <Skeleton className="h-3.5 w-10" />
                  <Skeleton tone="inset" className="h-1.5 w-full rounded-[2px]" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (isTableMissing) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface px-6 py-12 text-center">
        <PixelBowlIcon width={28} height={26} />
        <p className="text-sm font-semibold text-foreground">Meals table not yet created</p>
        <p className="max-w-sm text-xs text-muted-foreground">
          Run section 4 of{' '}
          <code className="rounded bg-black/5 px-1 py-0.5 dark:bg-surface-inset">supabase/schema.sql</code>{' '}
          in your Supabase SQL Editor to enable Saved Meals.
        </p>
      </div>
    )
  }

  return (
    <>
      {filteredAndSortedMeals.length === 0 ? (
        <div className="flex min-h-[280px] flex-1 flex-col items-center justify-center gap-2.5 rounded-xl bg-surface px-6 py-10 text-center">
          <PixelBowlIcon width={28} height={26} className="animate-gram-float" />
          <p className="text-sm font-semibold text-foreground">
            {searchTerm.trim() ? 'No matching meals found' : 'No saved meals yet'}
          </p>
          <p className="max-w-xs text-xs text-muted-foreground">
            {searchTerm.trim()
              ? 'Try another search term or switch back to Foods.'
              : 'Select a combo of foods and tap "Save Meal" in the right panel, or create one right here.'}
          </p>
          {!searchTerm.trim() && onOpenCreate && (
            <Button type="button" size="sm" onClick={onOpenCreate} className="mt-1 gap-1.5 rounded-lg text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" />
              New Meal
            </Button>
          )}
        </div>
      ) : (
        <div className="gram-scrollbar grid min-h-0 flex-1 grid-cols-1 content-start gap-3.5 sm:grid-cols-2 md:mr-[-14.5px] md:grid-cols-1 md:overflow-y-auto md:pr-[5px] min-[960px]:grid-cols-2">
          {filteredAndSortedMeals.map((meal) => {
            const remainingCount = meal.hydratedItems.length - 4

            return (
              <Card
                key={meal.id}
                className={cn(
                  'flex flex-col justify-between gap-3.5 rounded-xl border border-transparent p-4 transition-all duration-150 hover:bg-surface-hover',
                  flashedMealId === meal.id &&
                    'border-emerald-500/60 bg-emerald-500/[0.06] dark:border-brand-lime/70 dark:bg-brand-lime/[0.07]'
                )}>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-foreground">
                        <TruncatedText
                          text={meal.name}
                          subtitle={`${meal.hydratedItems.length} ${meal.hydratedItems.length === 1 ? 'item' : 'items'} · ${Math.round(meal.totalCalories)} cal`}
                          renderTrigger={({ measureRef, onCheckTruncation }) => (
                            <button
                              ref={measureRef as React.RefObject<HTMLButtonElement>}
                              type="button"
                              onMouseEnter={onCheckTruncation}
                              onFocus={onCheckTruncation}
                              onClick={() => setMealToPreview(meal)}
                              className="w-full truncate text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary">
                              {meal.name}
                            </button>
                          )}
                        />
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {meal.hydratedItems.length} {meal.hydratedItems.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button type="button" aria-label={`Preview ${meal.name}`} title="Preview meal" onClick={() => setMealToPreview(meal)} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label={`Edit ${meal.name}`} onClick={() => setMealToEdit(meal)} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" aria-label={`Delete ${meal.name}`} onClick={() => setMealToDelete(meal)} className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-black/5 hover:text-destructive dark:hover:bg-white/10">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <ul className="divide-y divide-black/5 rounded-lg bg-surface-inset px-3 py-0.5 dark:divide-white/[0.06]">
                    {meal.hydratedItems.slice(0, 4).map((item, idx) => (
                      <li
                        key={`${item.food_id ?? item.name}-${idx}`}
                        className="flex items-baseline justify-between gap-3 py-2 text-[13px]">
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <TruncatedText
                            text={item.name}
                            subtitle={formatHumanPortion(item.serving_size, item.count)}
                            className="font-medium text-foreground"
                          />
                          {item.isMissing && (
                            <span className="shrink-0 rounded bg-amber-500/15 px-1 py-0.5 text-[10px] font-semibold leading-none text-amber-700 dark:text-amber-400">
                              Deleted
                            </span>
                          )}
                        </div>
                        <span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                          {formatHumanPortion(item.serving_size, item.count)}
                        </span>
                      </li>
                    ))}
                    {remainingCount > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => setMealToPreview(meal)}
                          className="w-full py-1.5 text-center text-xs font-medium text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary">
                          +{remainingCount} more {remainingCount === 1 ? 'item' : 'items'}
                        </button>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="space-y-3.5">
                  <MacroBarGrid
                    calories={meal.totalCalories}
                    protein={meal.totalProtein}
                    carbs={meal.totalCarbs}
                    benchmarks={MEAL_CARD_BENCHMARKS}
                    gapClassName="gap-3"
                  />

                  <Button
                    type="button"
                    size="sm"
                    aria-label={`Log meal ${meal.name}`}
                    onClick={() => handleLogWithFlash(meal)}
                    className="h-9 w-full gap-1.5 rounded-lg text-xs font-semibold">
                    <Plus className="h-3.5 w-3.5" />
                    Log Meal
                  </Button>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <MealPreviewModal
        meal={mealToPreview}
        onClose={() => setMealToPreview(null)}
        onLogMeal={onLogMeal}
        onEditMeal={(meal) => setMealToEdit(meal)}
      />

      <EditMealModal
        meal={mealToEdit}
        isCreating={isCreateOpen}
        foods={foods}
        onClose={handleCloseEditor}
        onUpdateMeal={onUpdateMeal}
        onCreateMeal={onCreateMeal}
      />

      <ConfirmDeleteDialog
        open={Boolean(mealToDelete)}
        onOpenChange={(open) => {
          if (!open) setMealToDelete(null)
        }}
        title="Delete Meal"
        description={`Are you sure you want to delete ${mealToDelete?.name}? Your individual foods will stay intact.`}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
