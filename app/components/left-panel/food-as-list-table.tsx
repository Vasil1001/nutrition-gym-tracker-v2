'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Minus, Plus, SlidersHorizontal, Trash2 } from 'lucide-react'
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
import { TruncatedText } from '@/components/ui/truncated-text'
import type { SortOption } from '@/lib/food-sort-utils'
import { formatPortionCount, getFoodKey } from '@/lib/portion-utils'
import { cn } from '@/lib/utils'
import { Food } from '@/lib/types'

const MACRO_COLORS = { calories: '#FF9800', protein: '#2196F3', carbs: '#4CAF50' } as const

interface FoodAsListTableProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onDeleteFood: (food: Food) => void
  onOpenDetail?: (food: Food) => void
  activeSortMetric?: 'protein' | 'calories' | 'carbs' | null
  sortBy?: SortOption
  onSortChange?: (next: SortOption) => void
}

function formatMacro(value: number) {
  return Number(value.toFixed(1)).toString()
}

function getEnergySplit(food: Food) {
  const proteinCal = food.protein * 4
  const carbsCal = food.carbs * 4
  const otherCal = Math.max(0, food.calories - proteinCal - carbsCal)
  const total = Math.max(1, proteinCal + carbsCal + otherCal)
  return { proteinPct: (proteinCal / total) * 100, carbsPct: (carbsCal / total) * 100, otherPct: (otherCal / total) * 100 }
}

const COLUMNS = [
  { key: 'name', label: 'Food', align: 'left', pad: 'px-2.5' },
  { key: null, label: 'Serving', align: 'left', pad: 'px-2' },
  { key: 'calories', label: 'Calories', align: 'left', pad: 'px-2.5' },
  { key: 'protein', label: 'Protein', align: 'left', pad: 'px-2.5' },
  { key: 'carbs', label: 'Carbs', align: 'left', pad: 'px-2.5' }
] as const

export default function FoodAsListTable({
  foods,
  foodCounts,
  onAdd,
  onRemove,
  onDeleteFood,
  onOpenDetail,
  activeSortMetric = null,
  sortBy = 'default',
  onSortChange
}: FoodAsListTableProps) {
  const [foodToDelete, setFoodToDelete] = useState<Food | null>(null)

  const handleHeaderSort = (col: 'name' | 'calories' | 'protein' | 'carbs') => {
    if (!onSortChange) return
    const nextMap: Record<typeof col, SortOption> = {
      name: sortBy === 'name-asc' ? 'name-desc' : 'name-asc',
      calories: sortBy === 'cal-desc' ? 'cal-asc' : 'cal-desc',
      protein: sortBy === 'protein-desc' ? 'protein-asc' : 'protein-desc',
      carbs: sortBy === 'carbs-desc' ? 'carbs-asc' : 'carbs-desc'
    }
    onSortChange(nextMap[col])
  }

  const getAriaSort = (col: 'name' | 'calories' | 'protein' | 'carbs'): 'ascending' | 'descending' | 'none' => {
    if (col === 'name') return sortBy === 'name-asc' ? 'ascending' : sortBy === 'name-desc' ? 'descending' : 'none'
    const prefix = col === 'calories' ? 'cal-' : `${col}-`
    return sortBy === `${prefix}asc` ? 'ascending' : sortBy === `${prefix}desc` ? 'descending' : 'none'
  }

  const renderSortIcon = (col: 'name' | 'calories' | 'protein' | 'carbs') => {
    const dir = getAriaSort(col)
    if (dir === 'ascending') return <ArrowUp className="h-3 w-3 text-primary" />
    if (dir === 'descending') return <ArrowDown className="h-3 w-3 text-primary" />
    return <ArrowUpDown className="h-3 w-3 opacity-45" />
  }

  const handleConfirmDelete = () => {
    if (foodToDelete) {
      onDeleteFood(foodToDelete)
      setFoodToDelete(null)
    }
  }

  return (
    <>
      <div className="flex h-full flex-col rounded-xl border border-black/5 bg-[#f4f4f5] p-2 dark:border-transparent dark:bg-[#2e3039]">
        <div className="flex-1 overflow-hidden rounded-lg bg-white dark:bg-[#19191f]">
          <div
            data-food-list-scroll
            className="h-full overflow-auto lg:overflow-x-hidden [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-corner]:bg-transparent [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-black/15 [&::-webkit-scrollbar-thumb]:bg-clip-content dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar]:w-2.5">
            <table className="w-full min-w-[560px] table-fixed caption-bottom text-sm lg:min-w-0">
              <colgroup>
                <col className="w-[23%] xl:w-[24%]" />
                <col />
                <col className="w-[90px] xl:w-[104px]" />
                <col className="w-[82px] xl:w-[94px]" />
                <col className="w-[78px] xl:w-[90px]" />
                <col className="w-[158px] xl:w-[172px]" />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-white text-xs shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] dark:bg-[#19191f] dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)]">
                <tr>
                  {COLUMNS.map((col) => {
                    const isActive = col.key && col.key !== 'name' && activeSortMetric === col.key
                    return (
                      <th
                        key={col.label}
                        aria-sort={col.key ? getAriaSort(col.key) : undefined}
                        className={cn(col.pad, 'whitespace-nowrap py-2.5 text-left text-xs font-medium', isActive ? 'text-foreground' : 'text-muted-foreground')}>
                        {col.key && onSortChange ? (
                          <button
                            type="button"
                            onClick={() => handleHeaderSort(col.key)}
                            className={cn('inline-flex items-center gap-1 transition-colors hover:text-foreground', getAriaSort(col.key) !== 'none' && 'text-foreground')}>
                            {col.label} {renderSortIcon(col.key)}
                          </button>
                        ) : (
                          col.label
                        )}
                      </th>
                    )
                  })}
                  <th className="p-2.5 text-right text-xs font-medium text-muted-foreground">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <TableBody>
                {foods.map((food) => {
                  const count = foodCounts[getFoodKey(food)] || 0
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
                      <TableCell className="px-2.5 py-3 align-middle">
                        <div className="space-y-1.5">
                          <TruncatedText text={food.name} subtitle={food.serving_size} className="text-sm font-semibold text-foreground" />
                          <div
                            className="flex h-1 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#2e3039]"
                            title={`Energy split: ${Math.round(otherPct)}% other, ${Math.round(proteinPct)}% protein, ${Math.round(carbsPct)}% carbs`}>
                            {[
                              { pct: otherPct, color: MACRO_COLORS.calories },
                              { pct: proteinPct, color: MACRO_COLORS.protein },
                              { pct: carbsPct, color: MACRO_COLORS.carbs }
                            ].map((seg, idx) => seg.pct > 0 && <div key={idx} style={{ width: `${seg.pct.toFixed(1)}%`, backgroundColor: seg.color }} />)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2 py-3 align-middle text-xs text-muted-foreground">
                        <TruncatedText text={food.serving_size} />
                      </TableCell>
                      {[
                        { color: MACRO_COLORS.calories, text: `${Math.round(food.calories)} cal` },
                        { color: MACRO_COLORS.protein, text: `${formatMacro(food.protein)}g` },
                        { color: MACRO_COLORS.carbs, text: `${formatMacro(food.carbs)}g` }
                      ].map((macro, idx) => (
                        <TableCell key={idx} className="whitespace-nowrap px-2.5 py-3 text-left align-middle text-xs tabular-nums">
                          <span className="inline-flex items-center gap-2 font-medium">
                            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: macro.color }} />
                            {macro.text}
                          </span>
                        </TableCell>
                      ))}
                      <TableCell className="whitespace-nowrap py-3 pl-2 pr-3 text-right align-middle">
                        <div className="inline-flex items-center justify-end gap-0.5">
                          {onOpenDetail && (
                            <button
                              type="button"
                              aria-label={`Edit or adjust portion for ${food.name}`}
                              onClick={() => onOpenDetail(food)}
                              className="rounded-md p-1 text-muted-foreground opacity-100 transition-opacity hover:text-foreground focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={`Delete ${food.name}`}
                            onClick={() => setFoodToDelete(food)}
                            className="rounded-md p-1 text-muted-foreground opacity-100 transition-opacity hover:text-destructive focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                          {isSelected ? (
                            <div className="ml-0.5 inline-flex items-center gap-0.5 rounded-lg bg-white p-0.5 dark:bg-[#19191f]">
                              <button
                                type="button"
                                aria-label={`Remove one ${food.name}`}
                                onClick={() => onRemove(food)}
                                className="flex h-6 w-6 items-center justify-center rounded-md border border-transparent transition-colors hover:border-black/15 hover:bg-[#e4e4e7] hover:text-red-500 dark:hover:border-[#19191f] dark:hover:bg-[#2e3039] dark:hover:text-red-400">
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="min-w-[20px] px-0.5 text-center text-xs font-semibold tabular-nums">
                                {formatPortionCount(count)}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add one ${food.name}`}
                                onClick={() => onAdd(food)}
                                className="flex h-6 w-6 items-center justify-center rounded-md border border-transparent transition-colors hover:border-black/15 hover:bg-[#e4e4e7] hover:text-emerald-600 dark:hover:border-[#19191f] dark:hover:bg-[#2e3039] dark:hover:text-emerald-400">
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Add ${food.name}`}
                              onClick={() => onAdd(food)}
                              className="ml-0.5 inline-flex items-center gap-1 rounded-lg bg-black/5 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-black/10 dark:bg-[#2e3039] dark:hover:bg-[#383b46]">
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
              Are you sure you want to delete {foodToDelete?.name}? You can undo this right after deleting.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFoodToDelete(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
