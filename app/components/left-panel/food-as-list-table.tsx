'use client'

import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Food } from '@/lib/types'

const MACRO_COLORS = {
  calories: '#FF9800',
  protein: '#2196F3',
  carbs: '#4CAF50'
} as const

interface FoodAsListTableProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onDeleteFood: (food: Food) => void
  activeSortMetric?: 'protein' | 'calories' | 'carbs' | null
}

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

function getEnergySplit(food: Food) {
  const proteinCal = food.protein * 4
  const carbsCal = food.carbs * 4
  const otherCal = Math.max(0, food.calories - proteinCal - carbsCal)
  const total = Math.max(1, proteinCal + carbsCal + otherCal)
  return {
    proteinPct: (proteinCal / total) * 100,
    carbsPct: (carbsCal / total) * 100,
    otherPct: (otherCal / total) * 100
  }
}

export default function FoodAsListTable({
  foods,
  foodCounts,
  onAdd,
  onRemove,
  onDeleteFood,
  activeSortMetric = null
}: FoodAsListTableProps) {
  const [foodToDelete, setFoodToDelete] = useState<Food | null>(null)

  const handleConfirmDelete = () => {
    if (foodToDelete) {
      onDeleteFood(foodToDelete)
      setFoodToDelete(null)
    }
  }

  return (
    <>
      <div className="max-h-[70vh] overflow-auto rounded-xl border border-black/10 bg-[#f4f4f5] scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 dark:border-white/[0.08] dark:bg-[#1c1d24]">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-[#e9e9ec]/95 backdrop-blur-sm dark:bg-[#14151b]/95">
            <TableRow className="border-b border-black/10 hover:bg-transparent dark:border-white/10">
              <TableHead className="w-[34%] text-xs font-medium text-muted-foreground">
                Food
              </TableHead>
              <TableHead className="w-[14%] text-xs font-medium text-muted-foreground">
                Serving
              </TableHead>
              <TableHead
                className={cn(
                  'w-[13%] text-right text-xs font-medium',
                  activeSortMetric === 'calories' ? 'text-foreground' : 'text-muted-foreground'
                )}>
                Calories
              </TableHead>
              <TableHead
                className={cn(
                  'w-[12%] text-right text-xs font-medium',
                  activeSortMetric === 'protein' ? 'text-foreground' : 'text-muted-foreground'
                )}>
                Protein
              </TableHead>
              <TableHead
                className={cn(
                  'w-[11%] text-right text-xs font-medium',
                  activeSortMetric === 'carbs' ? 'text-foreground' : 'text-muted-foreground'
                )}>
                Carbs
              </TableHead>
              <TableHead className="w-[16%] text-right text-xs font-medium text-muted-foreground">
                Log
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {foods.map((food, index) => {
              const count = foodCounts[food.name] || 0
              const isSelected = count > 0
              const { proteinPct, carbsPct, otherPct } = getEnergySplit(food)

              return (
                <TableRow
                  key={food.id ?? index}
                  className={cn(
                    'group border-b border-black/5 transition-colors dark:border-white/5',
                    isSelected
                      ? 'bg-black/[0.04] hover:bg-black/[0.07] dark:bg-[#262835] dark:hover:bg-[#2c2f3d]'
                      : 'hover:bg-black/[0.03] dark:hover:bg-[#232530]'
                  )}>
                  <TableCell
                    className={cn('py-3', isSelected && 'border-l-2 border-l-primary')}>
                    <div className="max-w-[230px] space-y-1.5">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {food.name}
                      </span>
                      <div
                        className="flex h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]"
                        title={`Energy split: ${Math.round(proteinPct)}% protein, ${Math.round(carbsPct)}% carbs, ${Math.round(otherPct)}% other`}>
                        {proteinPct > 0 && (
                          <div
                            style={{
                              width: `${proteinPct.toFixed(1)}%`,
                              backgroundColor: MACRO_COLORS.protein
                            }}
                          />
                        )}
                        {carbsPct > 0 && (
                          <div
                            style={{
                              width: `${carbsPct.toFixed(1)}%`,
                              backgroundColor: MACRO_COLORS.carbs
                            }}
                          />
                        )}
                        {otherPct > 0 && (
                          <div
                            style={{
                              width: `${otherPct.toFixed(1)}%`,
                              backgroundColor: MACRO_COLORS.calories
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-xs text-muted-foreground">
                    {food.serving_size}
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-right text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: MACRO_COLORS.calories }}
                      />
                      {Math.round(food.calories)} cal
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-right text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: MACRO_COLORS.protein }}
                      />
                      {formatMacro(food.protein)}g
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-right text-xs tabular-nums">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: MACRO_COLORS.carbs }}
                      />
                      {formatMacro(food.carbs)}g
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        aria-label={`Delete ${food.name}`}
                        onClick={() => setFoodToDelete(food)}
                        className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive focus:opacity-100">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      {isSelected ? (
                        <div className="inline-flex items-center rounded-lg border border-black/10 bg-white dark:border-white/10 dark:bg-[#19191f]">
                          <button
                            type="button"
                            aria-label={`Remove one ${food.name}`}
                            onClick={() => onRemove(food)}
                            className="flex h-7 w-7 items-center justify-center rounded-l-lg transition-colors hover:bg-black/5 dark:hover:bg-[#383b46]">
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {count}
                          </span>
                          <button
                            type="button"
                            aria-label={`Add one ${food.name}`}
                            onClick={() => onAdd(food)}
                            className="flex h-7 w-7 items-center justify-center rounded-r-lg transition-colors hover:bg-black/5 dark:hover:bg-[#383b46]">
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onAdd(food)}
                          className="inline-flex items-center gap-1 rounded-lg border border-black/10 bg-white px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-black/5 dark:border-white/10 dark:bg-[#23252d] dark:hover:bg-[#383b46]">
                          <Plus className="h-3 w-3" />
                          Add
                        </button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(foodToDelete)} onOpenChange={(open) => !open && setFoodToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Food</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {foodToDelete?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFoodToDelete(null)}>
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
