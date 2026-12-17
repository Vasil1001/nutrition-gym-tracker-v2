import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { Food } from '@/lib/types'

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

    const protein = Number(newFood.protein)
    const calories = Number(newFood.calories)
    const carbs = Number(newFood.carbs)

    if (
      !newFood.name.trim() ||
      !newFood.serving_size.trim() ||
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
        name: newFood.name.trim(),
        serving_size: newFood.serving_size.trim(),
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="rounded-lg border-black/15 bg-[#f4f4f5] px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-black/5 dark:border-white/20 dark:bg-[#2e3039] dark:hover:bg-[#383b46] lg:text-sm">
          Add Food
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-center text-xl font-bold">Add New Food</DialogTitle>
          <p className="text-center text-sm text-muted-foreground">
            Add your custom food with nutritional values
          </p>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-6 py-4">
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="grid gap-4">
            <div className="grid gap-2">
              <label htmlFor="name" className="text-sm font-medium">
                Food Name
              </label>
              <Input
                id="name"
                value={newFood.name}
                onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                className="rounded-md border border-[#30303b] bg-background/50 shadow-sm transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                required
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="serving" className="text-sm font-medium">
                Serving Size
              </label>
              <Input
                id="serving"
                value={newFood.serving_size}
                onChange={(e) => setNewFood({ ...newFood, serving_size: e.target.value })}
                className="rounded-md border border-[#30303b] bg-background/50 shadow-sm transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                required
                placeholder="e.g., 100g, 1 scoop"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="grid gap-2">
              <label htmlFor="protein" className="text-sm font-medium">
                Protein (g)
              </label>
              <Input
                id="protein"
                value={newFood.protein}
                onChange={(e) => setNewFood({ ...newFood, protein: e.target.value })}
                className="rounded-md border border-[#30303b] bg-background/50 shadow-sm transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                required
                type="number"
                min="0"
                step="0.1"
                placeholder="0"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="calories" className="text-sm font-medium">
                Calories
              </label>
              <Input
                id="calories"
                value={newFood.calories}
                onChange={(e) => setNewFood({ ...newFood, calories: e.target.value })}
                className="rounded-md border border-[#30303b] bg-background/50 shadow-sm transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                required
                type="number"
                min="0"
                placeholder="0"
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="carbs" className="text-sm font-medium">
                Carbs (g)
              </label>
              <Input
                id="carbs"
                value={newFood.carbs}
                onChange={(e) => setNewFood({ ...newFood, carbs: e.target.value })}
                className="rounded-md border border-[#30303b] bg-background/50 shadow-sm transition-colors focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
                required
                type="number"
                min="0"
                step="0.1"
                placeholder="0"
              />
            </div>
          </div>
          <Button type="submit" className="mt-4 w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Food'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
