'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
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
import { SERVING_SIZE_QUICK_CHIPS } from '@/lib/portion-utils'
import type { UpdateFoodInput } from '@/hooks/useFoodData'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

interface EditFoodFormProps {
  food: Food
  onUpdateFood: (input: UpdateFoodInput) => Promise<Food>
  onDeleteFood?: (food: Food) => void
  onSaved?: () => void
  onDeleted?: () => void
}

const INPUT_CLASS =
  'h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]'

export function EditFoodForm({
  food,
  onUpdateFood,
  onDeleteFood,
  onSaved,
  onDeleted
}: EditFoodFormProps) {
  const [name, setName] = useState(food.name)
  const [servingSize, setServingSize] = useState(food.serving_size)
  const [protein, setProtein] = useState(String(food.protein))
  const [calories, setCalories] = useState(String(food.calories))
  const [carbs, setCarbs] = useState(String(food.carbs))
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (food.id === undefined) {
      setError('Cannot edit a food without an id.')
      return
    }

    const trimmedName = name.trim()
    const trimmedServing = servingSize.trim()
    if (!trimmedName || !trimmedServing) {
      setError('Please enter a food name and serving size.')
      return
    }

    if (protein.trim() === '' || calories.trim() === '' || carbs.trim() === '') {
      setError('Please enter valid non-negative numbers for all nutrition fields.')
      return
    }

    const p = Number(protein)
    const cal = Number(calories)
    const c = Number(carbs)

    if (
      !Number.isFinite(p) ||
      !Number.isFinite(cal) ||
      !Number.isFinite(c) ||
      p < 0 ||
      cal < 0 ||
      c < 0
    ) {
      setError('Please enter valid non-negative numbers for all nutrition fields.')
      return
    }

    try {
      setIsSaving(true)
      setError(null)
      await onUpdateFood({
        id: food.id,
        name: trimmedName,
        serving_size: trimmedServing,
        protein: p,
        calories: cal,
        carbs: c
      })
      onSaved?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update food')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmDelete = () => {
    if (onDeleteFood) {
      onDeleteFood(food)
      setShowDeleteDialog(false)
      onDeleted?.()
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="grid gap-4">
        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className="grid gap-1.5">
          <label htmlFor="edit-food-name" className="text-xs font-medium text-muted-foreground">
            Food Name
          </label>
          <Input
            id="edit-food-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={INPUT_CLASS}
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="edit-food-serving" className="text-xs font-medium text-muted-foreground">
            Serving Size
          </label>
          <Input
            id="edit-food-serving"
            value={servingSize}
            onChange={(e) => setServingSize(e.target.value)}
            className={INPUT_CLASS}
            placeholder="e.g., 1 large egg (50g), 1 scoop (30g)"
            required
          />
          <div className="flex flex-wrap gap-1.5">
            {SERVING_SIZE_QUICK_CHIPS.map((chip) => {
              const isSelected = servingSize.trim() === chip
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setServingSize(chip)}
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

        <div className="grid grid-cols-3 gap-2.5">
          <div className="grid gap-1.5">
            <label
              htmlFor="edit-food-calories"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#FF9800]" />
              Calories
            </label>
            <Input
              id="edit-food-calories"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className={INPUT_CLASS}
              type="number"
              min="0"
              step="0.1"
              required
            />
          </div>
          <div className="grid gap-1.5">
            <label
              htmlFor="edit-food-protein"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#2196F3]" />
              Protein (g)
            </label>
            <Input
              id="edit-food-protein"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              className={INPUT_CLASS}
              type="number"
              min="0"
              step="0.1"
              required
            />
          </div>
          <div className="grid gap-1.5">
            <label
              htmlFor="edit-food-carbs"
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-[#4CAF50]" />
              Carbs (g)
            </label>
            <Input
              id="edit-food-carbs"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
              className={INPUT_CLASS}
              type="number"
              min="0"
              step="0.1"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="mt-1 h-10 w-full rounded-xl font-semibold"
          disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>

        {onDeleteFood && (
          <Button
            type="button"
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            className="h-9 w-full gap-1.5 rounded-xl text-xs font-semibold">
            <Trash2 className="h-3.5 w-3.5" />
            Delete Food
          </Button>
        )}
      </form>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Delete Food</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {food.name}? You can undo this right after deleting.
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
    </>
  )
}
