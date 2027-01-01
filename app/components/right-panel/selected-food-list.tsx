'use client'

import { useState } from 'react'
import { Maximize2, Minus, Plus } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { TruncatedText } from '@/components/ui/truncated-text'
import {
  getTodayDateInputValue,
  isSameSummaryDay,
  resolveSummaryTargetDate
} from '@/lib/food-summary-utils'
import { formatHumanPortion, formatPortionCount, getFoodKey } from '@/lib/portion-utils'
import { Food, FoodSummary } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { PixelSaveIcon } from '@/app/components/pixel-icons'
import { SaveDayDatePicker } from './save-day-date-picker'
import { SaveMealModal } from './save-meal-modal'
import { SelectedFoodsModal } from './selected-foods-modal'

interface SelectedFoodListProps {
  selectedFoods: Food[]
  foodCounts: { [key: string]: number }
  summaries?: FoodSummary[]
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onOpenFoodDetail?: (food: Food) => void
  onSaveMeal?: (name: string) => Promise<void>
  onSaveDay: () => void
  saveDate?: string
  onSaveDateChange?: (nextDateKey: string) => void
  isSaving?: boolean
  totals: {
    protein: number
    calories: number
    carbs: number
  }
  renderTopSlot?: (openExpandModal: () => void) => React.ReactNode
  subHeaderSlot?: React.ReactNode
  bottomSlot?: React.ReactNode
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
  summaries = [],
  onAdd,
  onRemove,
  onOpenFoodDetail,
  onSaveMeal,
  onSaveDay,
  saveDate,
  onSaveDateChange,
  isSaving = false,
  totals,
  renderTopSlot,
  subHeaderSlot,
  bottomSlot
}: SelectedFoodListProps) {
  const [isExpandOpen, setIsExpandOpen] = useState(false)
  const selectedEntries = Object.entries(foodCounts).flatMap(([foodKey, count]) => {
    const food = selectedFoods.find((f) => getFoodKey(f) === foodKey)
    return food && count > 0 ? [{ food, count }] : []
  })
  const hasSelectedFoods = selectedEntries.length > 0
  const effectiveSaveDate = saveDate ?? getTodayDateInputValue()
  const resolvedSaveDate = resolveSummaryTargetDate(effectiveSaveDate)
  const hasExistingLogOnSaveDate =
    !resolvedSaveDate.isToday &&
    summaries.some((s) => isSameSummaryDay(s.date, resolvedSaveDate.iso))

  return (
    <div
      data-save-source="selected-food-list"
      className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-black/5 bg-surface dark:border-transparent">
      {renderTopSlot?.(() => setIsExpandOpen(true))}

      <div className="flex min-h-0 flex-1 flex-col p-2">
        {subHeaderSlot && <div className="mb-2 shrink-0">{subHeaderSlot}</div>}

        {!hasSelectedFoods ? (
          <div className="flex min-h-[180px] flex-1 items-center justify-center rounded-lg bg-surface-inset text-muted-foreground">
            No foods selected
          </div>
        ) : (
          <>
            {!renderTopSlot && (
              <div className="mb-1.5 flex items-center justify-between px-1">
                <span className="text-xs font-semibold text-muted-foreground">
                  Selected ({selectedEntries.length})
                </span>
                <button
                  type="button"
                  aria-label="Expand selected foods"
                  title="Expand selected foods"
                  onClick={() => setIsExpandOpen(true)}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-surface-inset">
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg bg-surface-inset">
              <Table
                className="table-fixed"
                containerClassName="gram-scrollbar-inset min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-1.5 pb-1.5">
                <SelectedColGroup />
                <TableHeader className="sticky top-0 z-10 bg-surface-inset [&_tr]:border-0">
                  <TableRow className="border-0 shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] hover:bg-surface-inset dark:shadow-[inset_0_-1px_0_rgba(255,255,255,0.1)]">
                    <TableHead className="rounded-tl-lg pl-2 pr-0.5 text-left text-[11px] font-medium hover:bg-surface-inset xl:text-xs">
                      #
                    </TableHead>
                    <TableHead className="px-1.5 text-[11px] font-medium xl:text-xs">
                      Food
                    </TableHead>
                    <TableHead className="px-1.5 text-center text-[11px] font-medium xl:px-2.5 xl:text-xs">
                      Calories
                    </TableHead>
                    <TableHead className="rounded-tr-lg pl-1.5 pr-2.5 text-center text-[11px] font-medium xl:pl-2 xl:pr-3 xl:text-xs">
                      Protein
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="text-xs xl:text-sm [&_tr:last-child]:border-b">
                  {selectedEntries.map(({ food, count }) => {
                    const scaledCal = Math.round(Number(food.calories) * count)
                    const scaledProtein = Number((Number(food.protein) * count).toFixed(1))
                    return (
                      <TableRow
                        className="group border-b border-black/5 focus-within:bg-surface hover:bg-surface dark:border-white/[0.08]"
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
                          <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center gap-1 bg-gradient-to-l from-surface via-surface to-transparent pl-5 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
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

              {/* Recessed Tint Totals footer framed inside table dark border */}
              <div className="shrink-0 bg-surface-inset p-1.5 pb-[7px]">
                <div
                  data-selected-totals
                  className="flex items-center justify-between gap-2 rounded-md border border-surface-inset bg-surface px-2.5 py-2 text-xs tabular-nums">
                  <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    Totals ({selectedEntries.length})
                  </span>
                  <div className="flex items-center gap-3 whitespace-nowrap font-mono text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-[#FFB000]">
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-[#FFB000]" />
                      {Math.round(totals.calories).toLocaleString()} cal
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-sky-600 dark:text-[#38BDF8]">
                      <span className="h-1.5 w-1.5 rounded-[1px] bg-[#38BDF8]" />
                      {Math.round(totals.protein)}g protein
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {bottomSlot && <div className="mt-2 shrink-0">{bottomSlot}</div>}

        {hasSelectedFoods && (
          <div className="shrink-0 space-y-1.5 pt-2">
            {!resolvedSaveDate.isToday && onSaveDateChange && (
              <div className="flex items-center justify-between gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] text-amber-700 dark:border-[#FFB000]/30 dark:bg-[#FFB000]/10 dark:text-[#FFB000]">
                <span className="truncate">
                  Logging for {resolvedSaveDate.shortLabel}
                  {hasExistingLogOnSaveDate ? ' · merges' : ''}
                </span>
                <button
                  type="button"
                  onClick={() => onSaveDateChange(getTodayDateInputValue())}
                  className="shrink-0 underline underline-offset-2 hover:opacity-80">
                  Today
                </button>
              </div>
            )}
            <div className="flex items-stretch gap-1.5">
              {onSaveMeal && (
                <div className="min-w-0 flex-1">
                  <SaveMealModal
                    selectedEntries={selectedEntries}
                    totals={totals}
                    onSaveMeal={onSaveMeal}
                  />
                </div>
              )}
              <Button
                type="button"
                onClick={onSaveDay}
                disabled={isSaving}
                className="h-10 min-w-0 flex-1 gap-1.5 whitespace-nowrap rounded-lg border-0 px-2.5 py-0 text-[13px] font-semibold leading-none shadow-none">
                <PixelSaveIcon width={15} height={15} />
                {isSaving
                  ? 'Saving...'
                  : resolvedSaveDate.isToday
                    ? 'Save Day'
                    : `Save ${resolvedSaveDate.shortLabel}`}
              </Button>
              {onSaveDateChange && (
                <SaveDayDatePicker
                  value={effectiveSaveDate}
                  onChange={onSaveDateChange}
                  summaries={summaries}
                  disabled={isSaving}
                />
              )}
            </div>
          </div>
        )}
      </div>

      <SelectedFoodsModal
        open={isExpandOpen}
        onOpenChange={setIsExpandOpen}
        selectedEntries={selectedEntries}
        totals={totals}
        summaries={summaries}
        onAdd={onAdd}
        onRemove={onRemove}
        onOpenFoodDetail={onOpenFoodDetail}
        onSaveMeal={onSaveMeal}
        onSaveDay={onSaveDay}
        saveDate={effectiveSaveDate}
        onSaveDateChange={onSaveDateChange}
        isSaving={isSaving}
      />
    </div>
  )
}
