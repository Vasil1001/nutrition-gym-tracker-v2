import { Fragment, useMemo, useState } from 'react'
import { ArrowUpDown, Check, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import FoodCardSkeleton from '@/app/components/left-panel/food-card-skeleton'
import { useAuth } from '@/app/context/AuthContext'
import { defaultFoods } from '@/lib/foods'
import { Food } from '@/lib/types'
import { cn } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import { AddFoodModal } from './add-food-modal'
import FoodAsListTable from './food-as-list-table'
import FoodCard from './food-card'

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
  description: string
  dotColor?: string
}[] = [
  { value: 'default', label: 'Default', description: 'Saved list order' },
  {
    value: 'protein-desc',
    label: 'High Protein',
    description: 'Most protein per serving',
    dotColor: '#2196F3'
  },
  {
    value: 'cal-asc',
    label: 'Low Cal',
    description: 'Fewest calories per serving',
    dotColor: '#FF9800'
  },
  {
    value: 'cal-desc',
    label: 'High Cal',
    description: 'Most calories per serving',
    dotColor: '#FF9800'
  },
  {
    value: 'carbs-desc',
    label: 'High Carbs',
    description: 'Most carbs per serving',
    dotColor: '#4CAF50'
  },
  {
    value: 'carbs-asc',
    label: 'Low Carb',
    description: 'Fewest carbs per serving',
    dotColor: '#4CAF50'
  }
]

interface FoodProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<Food>
  onAddDefaultFoods: (missingFoods: Omit<Food, 'id' | 'user_id'>[]) => void
  isAddingDefaultFoods?: boolean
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
  isAddingDefaultFoods = false,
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

  const activeSortOption = SORT_OPTIONS.find((opt) => opt.value === sortBy) ?? SORT_OPTIONS[0]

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
    if (!session || isAddingDefaultFoods) return

    if (missingDefaultFoods.length === 0) {
      toast('You already have all default foods in your list', {
        icon: '✓'
      })
      return
    }

    onAddDefaultFoods(missingDefaultFoods)
  }

  const toggleView = () => setIsListView((prev) => !prev)

  return (
    <div className="h-full">
      <div className="mx-auto md:max-w-none">
        {/* Unified borderless toolbar aligned with Daily Goals */}
        <div className="mb-3.5 flex flex-col gap-2 lg:flex-row lg:items-center">
          <Input
            type="text"
            value={searchTerm}
            aria-label="Search foods"
            placeholder="Search for food..."
            className="h-10 w-full min-w-[180px] flex-1 rounded-xl border-0 bg-[#f4f4f5] px-4 text-sm text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/60 dark:bg-[#2e3039]"
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="flex flex-wrap items-center gap-2">
            {/* Sort Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  aria-label={`Sort foods: ${activeSortOption.label}`}
                  className="h-10 gap-1.5 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944] lg:text-sm">
                  {activeSortOption.dotColor ? (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: activeSortOption.dotColor }}
                    />
                  ) : (
                    <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                  <span>{sortBy === 'default' ? 'Sort' : activeSortOption.label}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={6}
                className="w-60 rounded-xl border border-black/10 bg-white p-2 shadow-xl dark:border-[#2e3039] dark:bg-[#19191f]">
                {SORT_OPTIONS.map((option, index) => {
                  const isActive = sortBy === option.value
                  return (
                    <Fragment key={option.value}>
                      <DropdownMenuItem
                        onClick={() => setSortBy(option.value)}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 transition-colors focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]',
                          isActive && 'bg-[#f4f4f5] dark:bg-[#2e3039]'
                        )}>
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                            {option.dotColor ? (
                              <span
                                className="h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: option.dotColor }}
                              />
                            ) : (
                              <ArrowUpDown className="h-3 w-3 shrink-0 text-muted-foreground" />
                            )}
                            <span>{option.label}</span>
                          </div>
                          <p className="text-[11px] leading-snug text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                        {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
                      </DropdownMenuItem>
                      {index < SORT_OPTIONS.length - 1 && (
                        <DropdownMenuSeparator className="my-1 bg-black/[0.06] dark:bg-white/[0.06]" />
                      )}
                    </Fragment>
                  )
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {!isLoading && missingDefaultFoods.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                disabled={!session || isAddingDefaultFoods}
                className="h-10 shrink-0 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944] lg:text-sm"
                onClick={handleAddDefaultFoods}>
                {isAddingDefaultFoods ? 'Adding...' : `+${missingDefaultFoods.length} Defaults`}
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              className="h-10 w-[74px] shrink-0 rounded-xl border-0 bg-[#f4f4f5] px-2.5 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944] lg:text-sm"
              onClick={toggleView}>
              {isListView ? 'Gallery' : 'List'}
            </Button>

            <AddFoodModal onAddFood={onAddFood} />
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => (
              <FoodCardSkeleton key={index} />
            ))}
          </div>
        ) : filteredAndSortedFoods.length > 0 ? (
          <div
            className={cn(
              'mb-2 grid gap-3.5',
              isListView
                ? 'grid-cols-1'
                : 'max-h-[70vh] grid-cols-1 overflow-y-auto pb-1 pr-3 scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 sm:grid-cols-2 lg:grid-cols-3'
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
