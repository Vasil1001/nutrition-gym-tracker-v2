'use client'

import { useState } from 'react'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { TableBody, TableCell, TableRow } from '@/components/ui/table'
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

function ListColGroup() {
  return (
    <colgroup>
      <col className="w-[30%]" />
      <col className="w-[12%]" />
      <col className="w-[13%]" />
      <col className="w-[11%]" />
      <col className="w-[11%]" />
      <col className="w-[140px]" />
    </colgroup>
  )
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
      {/* Thick rounded bezel frame matching SelectedFoodList */}
      <div className="rounded-xl bg-[#f4f4f5] p-2 shadow-sm dark:bg-[#2e3039]">
        {/* Concentric rounded-lg wrapper with sticky header and horizontal/vertical scroll */}
        <div className="overflow-hidden rounded-lg bg-white dark:bg-[#19191f]">
          <div className="max-h-[64vh] overflow-auto [scrollbar-gutter:stable] [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-black/15 [&::-webkit-scrollbar-thumb]:bg-clip-content dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar]:w-2.5">
            <table className="w-full min-w-[600px] table-fixed caption-bottom text-sm">
              <ListColGroup />
              <thead className="sticky top-0 z-10 bg-[#f4f4f5] text-xs dark:bg-[#2e3039]">
                <tr>
                  <th className="px-2.5 pb-2 pt-1 text-left text-xs font-medium text-muted-foreground">
                    Food
                  </th>
                  <th className="px-2 pb-2 pt-1 text-left text-xs font-medium text-muted-foreground">
                    Serving
                  </th>
                  <th
                    className={cn(
                      'px-2 pb-2 pt-1 text-right text-xs font-medium',
                      activeSortMetric === 'calories' ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                    Calories
                  </th>
                  <th
                    className={cn(
                      'px-2 pb-2 pt-1 text-right text-xs font-medium',
                      activeSortMetric === 'protein' ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                    Protein
                  </th>
                  <th
                    className={cn(
                      'px-2 pb-2 pt-1 text-right text-xs font-medium',
                      activeSortMetric === 'carbs' ? 'text-foreground' : 'text-muted-foreground'
                    )}>
                    Carbs
                  </th>
                  <th className="px-2.5 pb-2 pt-1 text-right text-xs font-medium text-muted-foreground">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <TableBody>
                {foods.map((food) => {
                  const count = foodCounts[food.name] || 0
                  const isSelected = count > 0
                  const { proteinPct, carbsPct, otherPct } = getEnergySplit(food)

                  return (
                    <TableRow
                      key={food.id ?? food.name}
                      className={cn(
                        'group border-b border-black/5 transition-colors dark:border-white/[0.06]',
                        isSelected
                          ? 'bg-[#e4e4e7] hover:bg-[#dcdce0] dark:bg-[#2e3039] dark:hover:bg-[#353844]'
                          : 'bg-white hover:bg-black/[0.03] dark:bg-[#19191f] dark:hover:bg-[#252730]'
                      )}>
                      <TableCell className="px-2.5 py-3">
                        <div className="space-y-1.5">
                          <span
                            className="block truncate text-sm font-semibold text-foreground"
                            title={food.name}>
                            {food.name}
                          </span>
                          <div
                            className="flex h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#2e3039]"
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
                      <TableCell className="truncate whitespace-nowrap px-2 py-3 text-xs text-muted-foreground">
                        {food.serving_size}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2 py-3 text-right text-xs tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1.5 font-medium">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: MACRO_COLORS.calories }}
                          />
                          {Math.round(food.calories)} cal
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2 py-3 text-right text-xs tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1.5 font-medium">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: MACRO_COLORS.protein }}
                          />
                          {formatMacro(food.protein)}g
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2 py-3 text-right text-xs tabular-nums">
                        <span className="inline-flex items-center justify-end gap-1.5 font-medium">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: MACRO_COLORS.carbs }}
                          />
                          {formatMacro(food.carbs)}g
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2.5 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            aria-label={`Delete ${food.name}`}
                            onClick={() => setFoodToDelete(food)}
                            className="rounded-md p-1.5 text-muted-foreground opacity-100 transition-opacity hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          {isSelected ? (
                            <div className="inline-flex items-center gap-0.5 rounded-lg bg-white p-0.5 dark:bg-[#19191f]">
                              <button
                                type="button"
                                aria-label={`Remove one ${food.name}`}
                                onClick={() => onRemove(food)}
                                className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-transparent transition-colors hover:border-black/15 hover:bg-[#e4e4e7] hover:text-red-500 dark:hover:border-[#19191f] dark:hover:bg-[#2e3039] dark:hover:text-red-400">
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-semibold tabular-nums">
                                {count}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add one ${food.name}`}
                                onClick={() => onAdd(food)}
                                className="flex h-7 w-7 items-center justify-center rounded-md border-2 border-transparent transition-colors hover:border-black/15 hover:bg-[#e4e4e7] hover:text-emerald-600 dark:hover:border-[#19191f] dark:hover:bg-[#2e3039] dark:hover:text-emerald-400">
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Add ${food.name}`}
                              onClick={() => onAdd(food)}
                              className="inline-flex items-center gap-1 rounded-lg bg-black/5 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-black/10 dark:bg-[#2e3039] dark:hover:bg-[#383b46]">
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
            </table>
          </div>
        </div>
      </div>

      <Dialog open={Boolean(foodToDelete)} onOpenChange={(open) => !open && setFoodToDelete(null)}>
        <DialogContent className="border-0 bg-[#f4f4f5] shadow-2xl dark:bg-[#2e3039] sm:max-w-[420px] sm:rounded-2xl">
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
