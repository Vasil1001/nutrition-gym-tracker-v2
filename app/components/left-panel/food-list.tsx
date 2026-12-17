import { Button } from '@/components/ui/button'
import FoodAsListTable from './food-as-list-table'
import FoodCard from './food-card'
import { AddFoodModal } from './add-food-modal'
import { useAuth } from '@/app/context/AuthContext'
import { useMemo, useState } from 'react'
import { Spinner } from '@/components/ui/loader'
import FoodCardSkeleton from '@/app/components/left-panel/food-card-skeleton'
import { Food } from '@/lib/types'
import { defaultFoods } from '@/lib/foods'
import { toast } from 'react-hot-toast'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { MacroKey, MacroTooltip } from '@/app/components/macro-tooltip'

type SortOption =
  | 'default'
  | 'protein-desc'
  | 'cal-asc'
  | 'cal-desc'
  | 'carbs-desc'
  | 'carbs-asc'

const SORT_OPTIONS: {
  value: SortOption
  label: string
  dotColor?: string
  macro?: MacroKey
}[] = [
  { value: 'default', label: 'Default' },
  { value: 'protein-desc', label: 'High Protein', dotColor: '#2196F3', macro: 'protein' },
  { value: 'cal-asc', label: 'Low Cal', dotColor: '#FF9800', macro: 'calories' },
  { value: 'cal-desc', label: 'High Cal', dotColor: '#FF9800', macro: 'calories' },
  { value: 'carbs-desc', label: 'High Carbs', dotColor: '#4CAF50', macro: 'carbs' },
  { value: 'carbs-asc', label: 'Low Carb', dotColor: '#4CAF50', macro: 'carbs' }
]

interface FoodProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<Food>
  onAddDefaultFoods: (missingFoods: Omit<Food, 'id' | 'user_id'>[]) => void
  onDeleteFood: (food: Food) => void
  isLoading: boolean
}

export default function FoodList({
  foods,
  foodCounts,
  onAdd,
  onRemove,
  onAddFood,
  onAddDefaultFoods,
  onDeleteFood,
  isLoading
}: FoodProps) {
  const { session } = useAuth()
  const [isListView, setIsListView] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('default')

  const missingDefaultFoods = useMemo(() => {
    const existingFoodNames = new Set(foods.map((f) => f.name))
    return defaultFoods.filter((food) => !existingFoodNames.has(food.name))
  }, [foods])

  const activeSortMetric: 'protein' | 'calories' | 'carbs' | null =
    sortBy === 'protein-desc'
      ? 'protein'
      : sortBy === 'cal-asc' || sortBy === 'cal-desc'
        ? 'calories'
        : sortBy === 'carbs-desc' || sortBy === 'carbs-asc'
          ? 'carbs'
          : null

  const filteredAndSortedFoods = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    const filtered = query
      ? foods.filter((food) => food.name.toLowerCase().includes(query))
      : foods

    if (sortBy === 'default') return filtered

    const sorted = [...filtered]
    if (sortBy === 'protein-desc') sorted.sort((a, b) => b.protein - a.protein)
    else if (sortBy === 'cal-asc') sorted.sort((a, b) => a.calories - b.calories)
    else if (sortBy === 'cal-desc') sorted.sort((a, b) => b.calories - a.calories)
    else if (sortBy === 'carbs-desc') sorted.sort((a, b) => b.carbs - a.carbs)
    else if (sortBy === 'carbs-asc') sorted.sort((a, b) => a.carbs - b.carbs)
    return sorted
  }, [foods, searchTerm, sortBy])

  const handleAddDefaultFoods = () => {
    if (!session) return

    if (missingDefaultFoods.length === 0) {
      toast('You already have all default foods in your list', {
        icon: '✓'
      })
      return
    }

    onAddDefaultFoods(missingDefaultFoods)
  }

  const renderAddDefaultFoodsButton = () => {
    if (isLoading || missingDefaultFoods.length === 0) return null

    return (
      <Button
        variant="outline"
        className="rounded-lg border-black/15 bg-[#f4f4f5] px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-black/5 dark:border-white/20 dark:bg-[#2e3039] dark:hover:bg-[#383b46] lg:text-sm"
        onClick={handleAddDefaultFoods}>
        Add {missingDefaultFoods.length} Default Foods
      </Button>
    )
  }

  const toggleView = () => setIsListView(!isListView)

  return (
    <div className="h-full rounded-lg">
      <div className="mx-auto md:max-w-none">
        <div className="flex items-center justify-between">
          <h2 className="my-4 text-lg font-semibold tracking-tight md:text-xl">Food List</h2>
          <div className="flex items-center gap-2">
            {renderAddDefaultFoodsButton()}
            <Button
              variant="outline"
              className="w-[74px] rounded-lg border-black/15 bg-[#f4f4f5] px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-black/5 dark:border-white/20 dark:bg-[#2e3039] dark:hover:bg-[#383b46] lg:text-sm"
              onClick={toggleView}>
              {isListView ? 'Gallery' : 'List'}
            </Button>
            <AddFoodModal onAddFood={onAddFood} />
          </div>
        </div>

        {/* Search bar */}
        <div className="mb-3 flex items-center justify-between">
          <Input
            type="text"
            value={searchTerm}
            placeholder="Search for food..."
            className="h-11 w-full rounded-xl border border-black/10 bg-[#f4f4f5] px-4 py-2 text-sm focus:border-primary/60 focus-visible:ring-1 dark:border-white/10 dark:bg-[#2e3039]"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Sort pills */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-muted-foreground">Sort:</span>
          {SORT_OPTIONS.map((option) => {
            const isActive = sortBy === option.value
            const button = (
              <button
                type="button"
                onClick={() => setSortBy(option.value)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-primary bg-primary/15 text-foreground'
                    : 'border-black/10 bg-[#f4f4f5] text-muted-foreground hover:text-foreground dark:border-white/10 dark:bg-[#2e3039] dark:hover:bg-[#383b46]'
                )}>
                {option.dotColor && (
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: option.dotColor }}
                  />
                )}
                {option.label}
              </button>
            )

            return option.macro ? (
              <MacroTooltip key={option.value} macro={option.macro}>
                {button}
              </MacroTooltip>
            ) : (
              <span key={option.value}>{button}</span>
            )
          })}
        </div>

        {isLoading ? (
          <div className="relative">
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50">
              <Spinner size="large" show={true} />
            </div>
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <FoodCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : filteredAndSortedFoods.length > 0 ? (
          <div
            className={cn(
              'mb-2 grid gap-3.5',
              isListView
                ? 'grid-cols-1'
                : 'max-h-[70vh] grid-cols-1 overflow-y-auto py-0.5 pr-3 scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 sm:grid-cols-2 lg:grid-cols-3'
            )}>
            {isListView ? (
              <FoodAsListTable
                foods={filteredAndSortedFoods}
                foodCounts={foodCounts}
                onAdd={onAdd}
                onRemove={onRemove}
                onDeleteFood={onDeleteFood}
                activeSortMetric={activeSortMetric}
              />
            ) : (
              filteredAndSortedFoods.map((food) => (
                <FoodCard
                  key={food.id ?? food.name}
                  food={food}
                  count={foodCounts[food.name] || 0}
                  onAdd={() => onAdd(food)}
                  onRemove={() => onRemove(food)}
                  onRemoveFoodCard={() => onDeleteFood(food)}
                  isListView={isListView}
                  activeSortMetric={activeSortMetric}
                />
              ))
            )}
          </div>
        ) : (
          <div className="col-span-full flex h-[50vh] items-center justify-center">
            <p className="text-center text-muted-foreground">
              {searchTerm.trim() ? 'No matching foods found' : 'No foods added yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
