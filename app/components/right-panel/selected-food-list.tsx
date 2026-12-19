import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Food } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Plus, Minus } from 'lucide-react'

interface SelectedFoodListProps {
  selectedFoods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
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
      <col className="w-[34px]" />
      <col />
      <col className="w-[62px]" />
      <col className="w-[82px]" />
    </colgroup>
  )
}

export default function SelectedFoodList({
  selectedFoods,
  foodCounts,
  onAdd,
  onRemove,
  onSaveDay,
  isSaving = false,
  proteinTarget = 150,
  totals,
  proteinPercentageChange
}: SelectedFoodListProps) {
  const selectedEntries = Object.entries(foodCounts).flatMap(([foodName, count]) => {
    const food = selectedFoods.find((f) => f.name === foodName)
    return food && count > 0 ? [{ food, count }] : []
  })
  const hasSelectedFoods = selectedEntries.length > 0

  return (
    <div
      data-save-source="selected-food-list"
      className="mx-2 mb-2 mt-6 flex max-h-[490px] flex-1 flex-col overflow-hidden rounded-xl bg-[#f4f4f5] outline outline-8 outline-[#f4f4f5] dark:bg-[#2e3039] dark:outline-[#2e3039]">
      {!hasSelectedFoods ? (
        <>
          <div className="flex h-[200px] items-center justify-center rounded-t-lg bg-white text-muted-foreground dark:bg-[#19191f]">
            No foods selected
          </div>
          <div className="h-11 w-full bg-[#f4f4f5] dark:bg-[#2e3039]" />
        </>
      ) : (
        <>
          <Table
            className="table-fixed"
            containerClassName="min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-t-lg bg-white dark:bg-[#19191f] [scrollbar-gutter:stable] [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-[3px] [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-black/15 dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-thumb]:bg-clip-content [&::-webkit-scrollbar-track]:my-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-2.5">
            <SelectedColGroup />
            <TableHeader className="sticky top-0 z-10 bg-white dark:bg-[#19191f]">
              <TableRow className="hover:bg-white dark:hover:bg-[#19191f]">
                <TableHead className="rounded-tl-lg text-left text-xs font-medium hover:bg-white dark:hover:bg-[#19191f]">
                  #
                </TableHead>
                <TableHead className="text-xs font-medium">Food</TableHead>
                <TableHead className="text-center text-xs font-medium">Protein</TableHead>
                <TableHead className="rounded-tr-lg pr-3 text-center text-xs font-medium">
                  Calories
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="sm:text-xs lg:text-sm">
              {selectedEntries.map(({ food, count }) => (
                <TableRow
                  className="group hover:bg-[#f4f4f5] dark:hover:bg-[#2e3039]"
                  key={food.id ?? food.name}>
                  <TableCell className="text-left font-medium tabular-nums text-muted-foreground">
                    x{count}
                  </TableCell>
                  <TableCell className="relative border-r">
                    <span className="block truncate font-medium" title={food.name}>
                      {food.name}
                    </span>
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
                  <TableCell className="border-r text-center tabular-nums">
                    {(Number(food.protein) * count).toFixed()}g
                  </TableCell>
                  <TableCell className="pr-3 text-center tabular-nums">
                    {(Number(food.calories) * count).toFixed()}cal
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Non-scrolling Totals bar aligned 1:1 with columns above (pr-2.5 matches 10px scrollbar gutter) */}
          <div className="shrink-0 bg-[#f4f4f5] pr-2.5 dark:bg-[#2e3039]">
            <table className="w-full table-fixed text-sm font-medium">
              <SelectedColGroup />
              <tbody>
                <tr className="border-t border-border">
                  <td className="p-2 py-3 text-start text-muted-foreground">#</td>
                  <td className="p-2 py-3 text-start">Totals</td>
                  <td className="p-2 py-3 text-center tabular-nums">{totals.protein.toFixed()}g</td>
                  <td className="p-2 py-3 pr-3 text-center tabular-nums">
                    {totals.calories.toFixed()}cal
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Protein Intake Display & Save Action */}
      {hasSelectedFoods && (
        <div className="shrink-0 space-y-3 bg-[#f4f4f5] px-2.5 pb-2.5 pt-3 dark:bg-[#2e3039]">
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

              <div className="h-4 w-full overflow-hidden rounded-sm bg-black/10 dark:bg-[#19191f]">
                <div
                  className="h-4 rounded-sm bg-emerald-500 transition-all duration-300"
                  style={{
                    width: `${
                      proteinTarget > 0
                        ? Math.min(100, Math.max(0, (totals.protein / proteinTarget) * 100))
                        : 0
                    }%`
                  }}
                />
              </div>
              <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
                Target: {proteinTarget ? `${proteinTarget}g` : 'Not set'}
              </p>
            </div>
          </div>

          <Button
            type="button"
            onClick={onSaveDay}
            disabled={isSaving}
            className="h-9 w-full rounded-lg text-xs font-semibold sm:text-sm">
            {isSaving ? 'Saving...' : "Save Today's Food"}
          </Button>
        </div>
      )}
    </div>
  )
}
