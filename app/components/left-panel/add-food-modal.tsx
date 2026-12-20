import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { SERVING_SIZE_QUICK_CHIPS } from '@/lib/portion-utils'
import { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

type AddFoodModalProps = {
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<Food>
}

type FoodFormState = {
  name: string
  serving_size: string
  protein: string
  calories: string
  carbs: string
}

const INITIAL_FOOD_FORM: FoodFormState = {
  name: '',
  serving_size: '',
  protein: '',
  calories: '',
  carbs: ''
}

export function AddFoodModal({ onAddFood }: AddFoodModalProps) {
  const { session } = useAuth()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newFood, setNewFood] = useState<FoodFormState>(INITIAL_FOOD_FORM)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!session) {
      setError('You must be logged in to add food')
      return
    }

    const trimmedName = newFood.name.trim()
    const trimmedServing = newFood.serving_size.trim()
    if (!trimmedName || !trimmedServing) {
      setError('Please enter a food name and serving size.')
      return
    }

    if (
      newFood.protein.trim() === '' ||
      newFood.calories.trim() === '' ||
      newFood.carbs.trim() === ''
    ) {
      setError('Please enter valid non-negative numbers for all nutrition fields.')
      return
    }

    const protein = Number(newFood.protein)
    const calories = Number(newFood.calories)
    const carbs = Number(newFood.carbs)

    if (
      !Number.isFinite(protein) ||
      !Number.isFinite(calories) ||
      !Number.isFinite(carbs) ||
      protein < 0 ||
      calories < 0 ||
      carbs < 0
    ) {
      setError('Please enter valid non-negative numbers for all nutrition fields.')
      return
    }

    try {
      setIsSubmitting(true)
      setError(null)
      await onAddFood({
        name: trimmedName,
        serving_size: trimmedServing,
        protein,
        calories,
        carbs
      })
      setOpen(false)
      setNewFood(INITIAL_FOOD_FORM)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add food'
      setError(message)
      console.error('Error adding food:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) setError(null)
      }}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          className="h-10 shrink-0 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
          Add Food
        </Button>
      </DialogTrigger>
      <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[440px] sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">Add New Food</DialogTitle>
          <DialogDescription className="text-center text-sm text-muted-foreground">
            Add your custom food with nutritional values
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-5 py-2">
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
                value={newFood.name}
                onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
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
                value={newFood.serving_size}
                onChange={(e) => setNewFood({ ...newFood, serving_size: e.target.value })}
                className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
                required
                placeholder="e.g., 1 large egg (50g), 1 scoop (30g)"
              />
              <div className="flex flex-wrap gap-1.5">
                {SERVING_SIZE_QUICK_CHIPS.map((chip) => {
                  const isSelected = newFood.serving_size.trim() === chip
                  return (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setNewFood({ ...newFood, serving_size: chip })}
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
                value={newFood.calories}
                onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })}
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
                value={newFood.protein}
                onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })}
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
                value={newFood.carbs}
                onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })}
                className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-primary/70 focus-visible:ring-1 focus-visible:ring-primary/50 dark:border-white/15 dark:bg-[#19191f]"
                required
                type="number"
                min="0"
                step="0.1"
                placeholder="0"
              />
            </div>
          </div>
          <Button type="submit" className="mt-2 h-10 w-full rounded-xl font-semibold" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Food'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
