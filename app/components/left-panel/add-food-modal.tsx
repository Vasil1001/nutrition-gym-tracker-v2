import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { useAuth } from '@/app/context/AuthContext'
import { Food } from '@/lib/types'
import { cn } from '@/lib/utils'
import { CustomFoodForm, FoodFormState } from './custom-food-form'
import { FoodSearchTab } from './food-search-tab'

type AddFoodModalProps = {
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<Food>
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
  const [mode, setMode] = useState<'search' | 'custom'>('search')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newFood, setNewFood] = useState<FoodFormState>(INITIAL_FOOD_FORM)
  const selectedDraftRef = useRef<FoodFormState | null>(null)

  const handleDirectAdd = async (food: Omit<Food, 'id' | 'user_id'>) => {
    if (!session) {
      setError('You must be logged in to add food')
      return
    }
    try {
      setIsSubmitting(true)
      setError(null)
      await onAddFood(food)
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

    await handleDirectAdd({
      name: trimmedName,
      serving_size: trimmedServing,
      protein,
      calories,
      carbs
    })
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
      <DialogContent className="max-h-[90vh] gap-3.5 overflow-y-auto overflow-x-hidden border border-black/10 bg-[#f4f4f5] p-5 shadow-2xl dark:border-white/[0.09] dark:bg-[#2e3039] sm:max-w-[540px] sm:rounded-2xl">
        <DialogHeader className="min-w-0 space-y-1">
          <DialogTitle className="text-center text-xl font-bold tracking-tight text-foreground">
            Add Food
          </DialogTitle>
          <DialogDescription className="text-center text-xs text-zinc-600 dark:text-zinc-300/80">
            Search USDA &amp; branded foods or enter custom macros
          </DialogDescription>
        </DialogHeader>

        <div
          role="tablist"
          aria-label="Add food mode"
          className="grid min-w-0 grid-cols-2 gap-1 rounded-xl border border-black/10 bg-black/5 p-1 dark:border-white/[0.09] dark:bg-[#19191f]">
          {(
            [
              { id: 'search', label: 'Search Database' },
              { id: 'custom', label: 'Custom' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => {
                if (tab.id === 'custom' && selectedDraftRef.current) {
                  setNewFood(selectedDraftRef.current)
                }
                setMode(tab.id)
                setError(null)
              }}
              className={cn(
                'h-8 rounded-lg text-xs font-semibold transition-colors',
                mode === tab.id
                  ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039] dark:text-zinc-50'
                  : 'text-zinc-600 hover:text-foreground dark:text-zinc-400 dark:hover:text-zinc-100'
              )}>
              {tab.label}
            </button>
          ))}
        </div>

        {error && mode === 'search' && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <div className={cn('w-full min-w-0', mode !== 'search' && 'hidden')}>
          <FoodSearchTab
            onAddFood={handleDirectAdd}
            onSelectedDraftChange={(draft) => {
              selectedDraftRef.current = draft
            }}
            onCustomizeFood={(draft) => {
              setNewFood(draft)
              setMode('custom')
              setError(null)
            }}
            onSwitchToCustom={() => {
              if (selectedDraftRef.current) {
                setNewFood(selectedDraftRef.current)
              }
              setMode('custom')
              setError(null)
            }}
            isSubmitting={isSubmitting}
          />
        </div>

        {mode === 'custom' && (
          <div className="w-full min-w-0">
            <CustomFoodForm
              value={newFood}
              onChange={setNewFood}
              onSubmit={handleSubmit}
              error={error}
              isSubmitting={isSubmitting}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
