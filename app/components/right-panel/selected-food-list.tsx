import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Food } from '@/lib/types'
import { Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'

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
  const hasSelectedFoods = Object.keys(foodCounts).length > 0

  return (
    <div className="mx-2 mb-2 mt-6 flex max-h-[450px] flex-1 flex-col overflow-hidden rounded-xl bg-[#2e3039] outline outline-8 outline-[#2e3039]">
      {!hasSelectedFoods ? (
        <>
          <div className="flex h-[200px] items-center justify-center rounded-t-xl bg-[#19191f] text-muted-foreground">
            No foods selected
          </div>
          <div className="h-11 w-full bg-[#2e3039]" />
        </>
      ) : (
        <>
          <Table
            className="table-fixed"
            containerClassName="min-h-0 flex-1 overflow-x-hidden overflow-y-auto rounded-t-xl bg-[#19191f] [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-[#525668] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#3d404d] [&::-webkit-scrollbar-thumb]:bg-clip-content [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-2.5">
            <colgroup>
              <col className="w-[36px]" />
              <col />
              <col className="w-[68px]" />
              <col className="w-[78px]" />
            </colgroup>
            <TableHeader className="sticky top-0 z-10 bg-[#19191f]">
              <TableRow className="hover:bg-[#19191f]">
                <TableHead className="rounded-tl-xl text-left hover:bg-[#19191f]">#</TableHead>
                <TableHead>Food</TableHead>
                <TableHead className="text-center">Protein</TableHead>
                <TableHead className="rounded-tr-xl text-center">Calories</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="overflow-y-auto sm:text-xs lg:text-sm">
              {Object.entries(foodCounts).map(([foodName, count], i) => {
                const food = selectedFoods.find((f) => f.name === foodName)
                if (!food || count === 0) return null
                return (
                  <TableRow className="group hover:bg-[#2e3039]" key={i}>
                    <TableCell className="text-left font-medium tabular-nums text-muted-foreground">
                      x{count}
                    </TableCell>
                    <TableCell className="relative border-r">
                      <span className="block truncate font-medium" title={foodName}>
                        {foodName}
                      </span>
                      <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center gap-1 bg-gradient-to-l from-[#2e3039] via-[#2e3039] to-transparent pl-5 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
                        <button
                          type="button"
                          aria-label={`Remove one ${foodName}`}
                          onClick={() => onRemove(food)}
                          className="rounded p-0.5 transition-colors hover:text-red-500 active:text-red-600">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Add one ${foodName}`}
                          onClick={() => onAdd(food)}
                          className="rounded p-0.5 transition-colors hover:text-emerald-500 active:text-emerald-600">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="border-r text-center tabular-nums">
                      {(Number(food.protein) * count).toFixed()}g
                    </TableCell>
                    <TableCell className="text-center tabular-nums">
                      {(Number(food.calories) * count).toFixed()}cal
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {/* Non-scrolling Totals bar directly below scrollable food rows */}
          <table className="w-full shrink-0 table-fixed bg-[#2e3039] text-sm font-medium">
            <colgroup>
              <col className="w-[36px]" />
              <col />
              <col className="w-[68px]" />
              <col className="w-[78px]" />
            </colgroup>
            <tbody>
              <tr className="border-t border-border">
                <td className="p-2 py-3 text-start text-muted-foreground">#</td>
                <td className="p-2 py-3 text-start">Totals</td>
                <td className="p-2 py-3 text-center tabular-nums">{totals.protein.toFixed()}g</td>
                <td className="p-2 py-3 text-center tabular-nums">{totals.calories.toFixed()}cal</td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* Protein Intake Display */}
      {hasSelectedFoods && (
        <div className="grid shrink-0 grid-cols-2 items-center bg-[#2e3039] px-2.5 py-3">
          <div className="text-left">
            <p className="text-xs font-medium text-muted-foreground">Protein</p>
            <p className="text-2xl font-bold tabular-nums">{totals.protein.toFixed(1)}g</p>
            {proteinPercentageChange !== undefined && (
              <p
                className={`text-xs tabular-nums ${
                  proteinPercentageChange > 0
                    ? 'text-emerald-500'
                    : proteinPercentageChange < 0
                      ? 'text-red-500'
                      : 'text-muted-foreground'
                }`}>
                vs prev {proteinPercentageChange > 0 ? '+' : ''}
                {proteinPercentageChange.toFixed()}%
              </p>
            )}
          </div>
          <div className="ml-2 flex h-full flex-col justify-between">
            <p className="text-xs font-medium text-muted-foreground">Protein Goal</p>

            <div className="h-4 w-full overflow-hidden rounded-sm bg-gray-700">
              <div
                className="h-4 rounded-sm bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (totals.protein / (proteinTarget || 1)) * 100)}%`
                }}
              />
            </div>
            <p className="mt-1 text-right text-xs tabular-nums text-muted-foreground">
              Target: {proteinTarget ? `${proteinTarget}g` : 'Not set'}
            </p>
          </div>
        </div>
      )}
      {hasSelectedFoods && (
        <div className="shrink-0 bg-[#2e3039] px-2.5 pb-1.5 pt-0.5">
          <Button
            type="button"
            onClick={onSaveDay}
            disabled={isSaving}
            className="h-9 w-full text-xs font-semibold">
            {isSaving ? 'Saving...' : "Save Today's Food"}
          </Button>
        </div>
      )}
    </div>
  )
}
