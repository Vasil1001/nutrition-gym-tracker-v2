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
    <div className="flex max-h-[450px] flex-1 flex-col overflow-hidden rounded-xl border border-black/10 bg-[#f4f4f5] shadow-sm dark:border-white/[0.08] dark:bg-[#1c1d24]">
      {!hasSelectedFoods ? (
        <div className="flex h-[180px] flex-col items-center justify-center gap-1 px-4 text-center text-muted-foreground">
          <p className="text-sm font-medium text-foreground/80">No foods selected yet</p>
          <p className="text-xs text-muted-foreground">
            Tap any food card on the left to build today&apos;s log.
          </p>
        </div>
      ) : (
        <Table containerClassName="overflow-x-hidden overflow-y-auto bg-white/70 dark:bg-[#13141a] [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-[#525668] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-[#3d404d] [&::-webkit-scrollbar-thumb]:bg-clip-content [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-2.5">
          <TableHeader className="sticky top-0 z-10 bg-[#ececef] dark:bg-[#181920]">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[20px] text-left text-xs">#</TableHead>
              <TableHead className="w-[150px] text-xs">Food</TableHead>
              <TableHead className="w-[1px] text-center text-xs">Protein</TableHead>
              <TableHead className="w-[1px] text-center text-xs">Calories</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="overflow-y-auto sm:text-xs lg:text-sm">
            {Object.entries(foodCounts).map(([foodName, count], i) => {
              const food = selectedFoods.find((f) => f.name === foodName)
              if (!food || count === 0) return null
              return (
                <TableRow
                  className="group hover:bg-black/[0.04] dark:hover:bg-[#23252e]"
                  key={i}>
                  <TableCell className="w-[10px] text-left font-medium tabular-nums text-muted-foreground">
                    x{count}
                  </TableCell>
                  <TableCell className="relative max-w-[150px] border-r border-black/5 dark:border-white/[0.06]">
                    <span className="block truncate font-medium" title={foodName}>
                      {foodName}
                    </span>
                    <div className="pointer-events-none absolute inset-y-0 right-1 flex items-center gap-1 bg-gradient-to-l from-[#f4f4f5] via-[#f4f4f5] to-transparent pl-5 opacity-0 transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100 dark:from-[#23252e] dark:via-[#23252e]">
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
                  <TableCell className="border-r border-black/5 text-center tabular-nums dark:border-white/[0.06]">
                    {(Number(food.protein) * count).toFixed()}g
                  </TableCell>
                  <TableCell className="text-center tabular-nums">
                    {(Number(food.calories) * count).toFixed()}cal
                  </TableCell>
                </TableRow>
              )
            })}
            {/* Sticky Totals row */}
            <TableRow className="sticky bottom-0 w-full border-t bg-[#e9e9ec] text-sm font-medium hover:bg-[#e9e9ec] dark:bg-[#1c1d24] dark:hover:bg-[#1c1d24]">
              <TableCell className="w-[20px] border-none py-3 text-start text-muted-foreground">
                #
              </TableCell>
              <TableCell className="w-[120px] border-none py-3 text-start">Totals</TableCell>
              <TableCell className="w-[1px] border-none py-3 text-center tabular-nums">
                {totals.protein.toFixed()}g
              </TableCell>
              <TableCell className="w-[1px] border-none py-3 text-center tabular-nums">
                {totals.calories.toFixed()}cal
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      )}

      {/* Protein Intake Summary */}
      {hasSelectedFoods && (
        <div className="grid grid-cols-2 items-center border-t border-black/10 p-3.5 dark:border-white/[0.07]">
          <div className="text-left">
            <p className="text-xs font-medium text-muted-foreground">Protein</p>
            <p className="text-2xl font-bold tabular-nums">{totals.protein.toFixed(1)}g</p>
            {proteinPercentageChange !== undefined && (
              <p
                className={`text-xs tabular-nums ${
                  proteinPercentageChange > 0
                    ? 'text-emerald-500'
                    : proteinPercentageChange < 0
                      ? 'text-red-400'
                      : 'text-muted-foreground'
                }`}>
                vs prev {proteinPercentageChange > 0 ? '+' : ''}
                {proteinPercentageChange.toFixed()}%
              </p>
            )}
          </div>
          <div className="ml-2 flex h-full flex-col justify-between gap-1.5">
            <p className="text-xs font-medium text-muted-foreground">Protein Goal</p>
            <div className="h-3 w-full overflow-hidden rounded-full bg-black/10 dark:bg-[#111217]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (totals.protein / (proteinTarget || 1)) * 100)}%`
                }}
              />
            </div>
            <p className="text-right text-xs tabular-nums text-muted-foreground">
              Target: {proteinTarget ? `${proteinTarget}g` : 'Not set'}
            </p>
          </div>
        </div>
      )}

      {hasSelectedFoods && (
        <div className="px-3.5 pb-3.5">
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
