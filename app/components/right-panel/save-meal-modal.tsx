'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { PixelBowlIcon } from '@/app/components/pixel-icons'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { formatHumanPortion } from '@/lib/portion-utils'
import type { Food } from '@/lib/types'

interface SaveMealModalProps {
  selectedEntries: { food: Food; count: number }[]
  totals: {
    protein: number
    calories: number
    carbs: number
  }
  onSaveMeal: (name: string) => Promise<void>
}

export function SaveMealModal({ selectedEntries, totals, onSaveMeal }: SaveMealModalProps) {
  const [open, setOpen] = useState(false)
  const [mealName, setMealName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = mealName.trim()
    if (!trimmed) {
      setError('Please enter a name for this meal.')
      return
    }
    if (selectedEntries.length === 0) {
      setError('Select at least one food before saving a meal.')
      return
    }

    try {
      setIsSaving(true)
      setError(null)
      await onSaveMeal(trimmed)
      setMealName('')
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save meal')
    } finally {
      setIsSaving(false)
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
          type="button"
          variant="ghost"
          className="h-10 w-full min-w-0 gap-2 whitespace-nowrap rounded-lg border border-black/10 bg-white px-3 py-0 text-[13px] font-semibold leading-none text-foreground shadow-none hover:bg-black/5 dark:border-white/[0.12] dark:bg-[#19191f] dark:hover:bg-[#111116]">
          <PixelBowlIcon width={17} height={16} animated />
          Save Meal
        </Button>
      </DialogTrigger>
      <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PixelBowlIcon width={18} height={17} animated />
            Save as Meal
          </DialogTitle>
          <DialogDescription>
            Save this combo so you can log all {selectedEntries.length}{' '}
            {selectedEntries.length === 1 ? 'item' : 'items'} in 1 tap later.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="save-meal-name" className="text-xs font-medium text-muted-foreground">
              Meal Name
            </label>
            <Input
              id="save-meal-name"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              placeholder="e.g., Post-Workout Chicken & Rice"
              className="h-10 rounded-xl border border-black/10 bg-white px-3.5 text-sm dark:border-white/15 dark:bg-[#19191f]"
              autoFocus
              required
            />
          </div>

          <div className="space-y-2 rounded-xl bg-white p-3 dark:bg-[#19191f]">
            <ul className="divide-y divide-black/5 dark:divide-white/[0.06]">
              {selectedEntries.map(({ food, count }) => (
                <li
                  key={food.id ?? food.name}
                  className="flex items-baseline justify-between gap-2 py-1.5 text-xs">
                  <span className="truncate font-medium text-foreground">{food.name}</span>
                  <span className="shrink-0 whitespace-nowrap text-muted-foreground">
                    {formatHumanPortion(food.serving_size, count)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-3 border-t border-black/5 pt-2 text-xs font-semibold tabular-nums dark:border-white/10">
              <span className="text-[#FF9800]">{Math.round(totals.calories)} cal</span>
              <span className="text-[#2196F3]">{Number(totals.protein.toFixed(1))}g protein</span>
              <span className="text-[#4CAF50]">{Number(totals.carbs.toFixed(1))}g carbs</span>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Meal'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
