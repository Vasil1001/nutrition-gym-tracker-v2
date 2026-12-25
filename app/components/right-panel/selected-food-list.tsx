'use client'

import { useState } from 'react'
import { Check, Maximize2, Minus, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { TruncatedText } from '@/components/ui/truncated-text'
import { formatHumanPortion, formatPortionCount, getFoodKey } from '@/lib/portion-utils'
import { Food } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { PixelSaveIcon } from '@/app/components/pixel-icons'
import { SaveMealModal } from './save-meal-modal'
import { SelectedFoodsModal } from './selected-foods-modal'

interface SelectedFoodListProps {
  selectedFoods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onOpenFoodDetail?: (food: Food) => void
  onSaveMeal?: (name: string) => Promise<void>
  onSaveDay: () => void
  isSaving?: boolean
  proteinTarget?: number
  totals: {
    protein: number
    calories: number
    carbs: number
  }
  proteinPercentageChange?: number
}

function SelectedColGroup() {
  return (
    <colgroup>
      <col className="w-[54px] xl:w-[58px]" />
      <col />
      <col className="w-[68px] lg:w-[76px] xl:w-[88px]" />
      <col className="w-[54px] lg:w-[60px] xl:w-[68px]" />
    </colgroup>
  )
}

export default function SelectedFoodList({
  selectedFoods,
  foodCounts,
  onAdd,
  onRemove,
  onOpenFoodDetail,
  onSaveMeal,
  onSaveDay,
  isSaving = false,
  proteinTarget = 150,
  totals,
  proteinPercentageChange
}: SelectedFoodListProps) {
  const [isExpandOpen, setIsExpandOpen] = useState(false)
  const selectedEntries = Object.entries(foodCounts).flatMap(([foodKey, count]) => {
    const food = selectedFoods.find((f) => getFoodKey(f) === foodKey)
    return food && count > 0 ? [{ food, count }] : []
  })
  const hasSelectedFoods = selectedEntries.length > 0
  const isProteinGoalHit = proteinTarget > 0 && totals.protein >= proteinTarget

  return (
    <div
      data-save-source="selected-food-list"
      className="flex max-h-[506px] flex-1 flex-col overflow-hidden rounded-xl border border-black/5 bg-[#f4f4f5] p-2 dark:border-transparent dark:bg-[#2e3039]">
      {!hasSelectedFoods ? (
        <>
          <div className="flex h-[200px] items-center justify-center rounded-lg bg-white text-muted-foreground dark:bg-[#19191f]">
            No foods selected
          </div>
          <div className="h-9 w-full bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </>
      ) : (
        <>
          <div className="mb-1.5 flex items-center justify-between px-1">
            <span className="text-xs font-semibold text-muted-foreground">
              Selected ({selectedEntries.length})
            </span>
            <button
              type="button"
              aria-label="Expand selected foods"
              title="Expand selected foods"
              onClick={() => setIsExpandOpen(true)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-[#19191f]">
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <Table
            className="table-fixed"
            containerClassName="min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-t-lg bg-white px-1.5 pb-1.5 [scrollbar-gutter:stable] dark:bg-[#19191f] [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-black/15 dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-thumb]:bg-clip-content [&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-2.5">
            <SelectedColGroup />
            <TableHeader className="sticky top-0 z-10 bg-white dark:bg-[#19191f]">
              <TableRow className="hover:bg-white dark:hover:bg-[#19191f]">
                <TableHead className="rounded-tl-lg pl-2 pr-0.5 text-left text-[11px] font-medium hover:bg-white dark:hover:bg-[#19191f] xl:text-xs">
                  #
                </TableHead>
                <TableHead className="px-1.5 text-[11px] font-medium xl:text-xs">Food</TableHead>
                <TableHead className="px-1.5 text-center text-[11px] font-medium xl:px-2.5 xl:text-xs">
                  Calories
                </TableHead>
                <TableHead className="rounded-tr-lg pl-1.5 pr-2.5 text-center text-[11px] font-medium xl:pl-2 xl:pr-3 xl:text-xs">
                  Protein
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="text-xs xl:text-sm">
              {selectedEntries.map(({ food, count }) => {
                const scaledCal = Math.round(Number(food.calories) * count)
                const scaledProtein = Number((Number(food.protein) * count).toFixed(1))
                return (
                  <TableRow
                    className="group focus-within:bg-[#f4f4f5] hover:bg-[#f4f4f5] dark:focus-within:bg-[#2e3039] dark:hover:bg-[#2e3039]"
                    key={food.id ?? food.name}>
                    <TableCell className="whitespace-nowrap py-2 pl-1.5 pr-0.5 text-left font-mono font-semibold tabular-nums text-emerald-600 dark:text-[#84E83B]">
                      {onOpenFoodDetail ? (
                        <button
                          type="button"
                          aria-label={`Adjust portion for ${food.name}`}
                          onClick={() => onOpenFoodDetail(food)}
                          className="inline-flex items-center rounded-md px-1 py-0.5 font-mono text-xs font-semibold text-emerald-600 transition-colors hover:bg-black/5 dark:text-[#84E83B] dark:hover:bg-white/10">
                          x{formatPortionCount(count)}
                        </button>
                      ) : (
                        `x${formatPortionCount(count)}`
                      )}
                    </TableCell>
                    <TableCell className="relative border-r px-1.5 py-2">
                      <TruncatedText
                        text={food.name}
                        subtitle={`${formatHumanPortion(food.serving_size, count)} · ${scaledCal} cal · ${scaledProtein}g protein`}
                        className="font-medium"
                      />
                      <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center gap-1 bg-gradient-to-l from-[#f4f4f5] via-[#f4f4f5] to-transparent pl-5 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 dark:from-[#2e3039] dark:via-[#2e3039]">
                        <button
                          type="button"
                          aria-label={`Remove one ${food.name}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => onRemove(food)}
                          className="rounded p-0.5 transition-colors hover:text-red-500 active:text-red-600">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Add one ${food.name}`}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => onAdd(food)}
                          className="rounded p-0.5 transition-colors hover:text-emerald-500 active:text-emerald-600">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="border-r px-1.5 py-2 text-center text-xs tabular-nums xl:px-2.5 xl:text-sm">
                      {(Number(food.calories) * count).toFixed()}cal
                    </TableCell>
                    <TableCell className="py-2 pl-1.5 pr-2.5 text-center text-xs tabular-nums xl:pl-2 xl:pr-3 xl:text-sm">
                      {(Number(food.protein) * count).toFixed()}g
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {/* Non-scrolling Totals bar aligned 1:1 with columns above (accounts for 10px scrollbar gutter) */}
          <div className="shrink-0 bg-[#f4f4f5] pl-1.5 pr-4 dark:bg-[#2e3039]">
            <table className="w-full table-fixed text-xs font-medium xl:text-sm">
              <SelectedColGroup />
              <tbody>
                <tr className="border-t border-border">
                  <td className="py-3 pl-2 pr-0.5 text-start tabular-nums text-muted-foreground">
                    {selectedEntries.length}
                  </td>
                  <td className="px-1.5 py-3 text-start">Totals</td>
                  <td className="px-1.5 py-3 text-center tabular-nums xl:px-2.5">
                    {totals.calories.toFixed()}cal
                  </td>
                  <td className="py-3 pl-1.5 pr-2.5 text-center tabular-nums xl:pl-2 xl:pr-3">
                    {totals.protein.toFixed()}g
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {hasSelectedFoods && (
        <div className="shrink-0 space-y-3 bg-[#f4f4f5] px-0.5 pb-0.5 pt-3 dark:bg-[#2e3039]">
          <div className="grid grid-cols-2 items-center">
            <div className="text-left">
              <p className="text-xs font-medium text-muted-foreground">Protein</p>
              <p className="text-2xl font-bold tabular-nums">{totals.protein.toFixed(1)}g</p>
              {proteinPercentageChange !== undefined &&
                (() => {
                  const roundedChange = Math.round(proteinPercentageChange) || 0
                  return (
                    <p
                      className={`text-xs tabular-nums ${
                        roundedChange > 0
                          ? 'text-emerald-500'
                          : roundedChange < 0
                            ? 'text-red-500'
                            : 'text-muted-foreground'
                      }`}>
                      vs prev {roundedChange > 0 ? '+' : ''}
                      {roundedChange}%
                    </p>
                  )
                })()}
            </div>
            <div className="ml-2 flex h-full flex-col justify-between">
              <p className="text-xs font-medium text-muted-foreground">Protein Goal</p>
              <div className="h-4 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-[#19191f]">
                <div
                  className="flex h-4 items-center justify-end rounded-[2px] bg-emerald-500 px-1.5 transition-all duration-300"
                  style={{
                    width: `${
                      proteinTarget > 0
                        ? Math.min(100, Math.max(0, (totals.protein / proteinTarget) * 100))
                        : 0
                    }%`
                  }}>
                  {isProteinGoalHit && (
                    <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-[10px] font-bold leading-none tracking-tight text-emerald-950">
                      <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                      Goal hit
                    </span>
                  )}
                </div>
              </div>
              <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
                Target: {proteinTarget ? `${proteinTarget}g` : 'Not set'}
              </p>
            </div>
          </div>

          <div className={onSaveMeal ? 'grid grid-cols-2 items-stretch gap-2' : ''}>
            {onSaveMeal && (
              <SaveMealModal
                selectedEntries={selectedEntries}
                totals={totals}
                onSaveMeal={onSaveMeal}
              />
            )}
            <Button
              type="button"
              onClick={onSaveDay}
              disabled={isSaving}
              className="h-10 w-full min-w-0 gap-2 whitespace-nowrap rounded-lg border-0 px-3 py-0 text-[13px] font-semibold leading-none shadow-none">
              <PixelSaveIcon width={15} height={15} />
              {isSaving ? 'Saving...' : 'Save Day'}
            </Button>
          </div>
        </div>
      )}

      <SelectedFoodsModal
        open={isExpandOpen}
        onOpenChange={setIsExpandOpen}
        selectedEntries={selectedEntries}
        totals={totals}
        onAdd={onAdd}
        onRemove={onRemove}
        onOpenFoodDetail={onOpenFoodDetail}
        onSaveMeal={onSaveMeal}
        onSaveDay={onSaveDay}
        isSaving={isSaving}
      />
    </div>
  )
}
