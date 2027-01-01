'use client'

import { useMemo, useRef, useState } from 'react'
import { ArrowUpDown, Check, ChevronDown, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import FoodCardSkeleton from '@/app/components/left-panel/food-card-skeleton'
import { useAuth } from '@/app/context/AuthContext'
import { defaultFoods } from '@/lib/foods'
import { getActiveSortMetric, SORT_OPTIONS, sortFoods, type SortOption } from '@/lib/food-sort-utils'
import { MEAL_SORT_OPTIONS, type MealSortOption, type NewMealPayload } from '@/lib/meal-utils'
import { getFoodKey } from '@/lib/portion-utils'
import type { UpdateMealInput } from '@/hooks/useMeals'
import { Food, SavedMeal } from '@/lib/types'
import { cn } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import { AddFoodModal } from './add-food-modal'
import FoodAsListTable from './food-as-list-table'
import FoodCard from './food-card'
import { MealList } from './meal-list'

interface SortMenuOption<T extends string> {
  value: T
  label: string
  description: string
  dotColor?: string
}

function SortDropdown<T extends string>({
  ariaLabel,
  value,
  defaultValue,
  options,
  onChange
}: {
  ariaLabel: string
  value: T
  defaultValue: T
  options: SortMenuOption<T>[]
  onChange: (next: T) => void
}) {
  const active = options.find((opt) => opt.value === value) ?? options[0]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" aria-label={ariaLabel} className="h-10 gap-1.5 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
          {active.dotColor ? <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: active.dotColor }} /> : <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />}
          <span>{value === defaultValue ? 'Sort' : active.label}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={6} className="max-h-[70vh] w-60 overflow-y-auto rounded-xl border border-black/10 bg-white p-1.5 shadow-xl dark:border-[#2e3039] dark:bg-[#19191f]">
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onChange(option.value)}
            className={cn('flex cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 transition-colors focus:bg-[#f4f4f5] dark:focus:bg-[#2e3039]', value === option.value && 'bg-[#f4f4f5] dark:bg-[#2e3039]')}>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                {option.dotColor ? <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: option.dotColor }} /> : <ArrowUpDown className="h-3 w-3 shrink-0 text-muted-foreground" />}
                <span>{option.label}</span>
              </div>
              <p className="text-[11px] leading-tight text-muted-foreground">{option.description}</p>
            </div>
            {value === option.value && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

interface FoodProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onAddFood: (food: Omit<Food, 'id' | 'user_id'>) => Promise<Food>
  onAddDefaultFoods: (missingFoods: Omit<Food, 'id' | 'user_id'>[]) => void
  isAddingDefaultFoods?: boolean
  onDeleteFood: (food: Food) => void
  onOpenFoodDetail?: (food: Food) => void
  isLoading: boolean
  meals?: SavedMeal[]
  isLoadingMeals?: boolean
  isMealsTableMissing?: boolean
  onLogMeal?: (meal: SavedMeal) => void
  onCreateMeal?: (payload: NewMealPayload) => Promise<SavedMeal>
  onUpdateMeal?: (input: UpdateMealInput) => Promise<SavedMeal>
  onDeleteMeal?: (mealId: string) => void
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
  onOpenFoodDetail,
  isLoading,
  meals = [],
  isLoadingMeals = false,
  isMealsTableMissing = false,
  onLogMeal,
  onCreateMeal,
  onUpdateMeal,
  onDeleteMeal
}: FoodProps) {
  const { session } = useAuth()
  const [activeTab, setActiveTab] = useState<'foods' | 'meals'>('foods')
  const [isListView, setIsListView] = useState(false)
  const [recentlyAddedKeys, setRecentlyAddedKeys] = useState<Set<string>>(() => new Set())
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [mealSortBy, setMealSortBy] = useState<MealSortOption>('recent')
  const [isCreatingMealOpen, setIsCreatingMealOpen] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)

  const missingDefaultFoods = useMemo(() => {
    const existingFoodNames = new Set(foods.map((f) => f.name))
    return defaultFoods.filter((food) => !existingFoodNames.has(food.name))
  }, [foods])

  const activeSortMetric = getActiveSortMetric(sortBy)
  const activeSortOption = SORT_OPTIONS.find((opt) => opt.value === sortBy) ?? SORT_OPTIONS[0]
  const activeMealSortOption = MEAL_SORT_OPTIONS.find((opt) => opt.value === mealSortBy) ?? MEAL_SORT_OPTIONS[0]

  const filteredAndSortedFoods = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return sortFoods(query ? foods.filter((food) => food.name.toLowerCase().includes(query)) : foods, sortBy)
  }, [foods, searchTerm, sortBy])

  const handleAddFoodAndJump = async (newFood: Omit<Food, 'id' | 'user_id'>) => {
    const created = await onAddFood(newFood)
    const createdKey = getFoodKey(created)
    setRecentlyAddedKeys((prev) => {
      const next = new Set(prev)
      next.add(createdKey)
      return next
    })
    // Scroll to the newly appended food after React paints it when unfiltered and on default order
    if (!searchTerm.trim() && sortBy === 'default') {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const container = scrollContainerRef.current
          const scrollTarget =
            (isListView
              ? container?.querySelector<HTMLElement>('[data-food-list-scroll]')
              : container) ?? null
          scrollTarget?.scrollTo?.({ top: scrollTarget.scrollHeight, behavior: 'smooth' })
        })
      })
    }
    return created
  }

  const dismissNewBadge = (key: string) => {
    setRecentlyAddedKeys((prev) => {
      if (!prev.has(key)) return prev
      const next = new Set(prev)
      next.delete(key)
      return next
    })
  }

  const handleAddDefaultFoods = () => {
    if (!session || isAddingDefaultFoods) return
    if (missingDefaultFoods.length === 0) {
      toast('You already have all default foods in your list', { icon: '✓' })
      return
    }
    onAddDefaultFoods(missingDefaultFoods)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mx-auto flex h-full min-h-0 w-full flex-col md:max-w-none">
        <div className="mb-3.5 flex shrink-0 flex-wrap items-center gap-2">
          <div role="tablist" aria-label="Browse foods or saved meals" className="inline-flex h-10 shrink-0 items-center gap-1 rounded-xl bg-[#f4f4f5] p-1 dark:bg-[#2e3039]">
            {(['foods', 'meals'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={cn('h-8 rounded-lg px-3 text-xs font-semibold tabular-nums transition-colors', activeTab === tab ? 'bg-white text-foreground shadow-sm dark:bg-[#19191f]' : 'text-muted-foreground hover:text-foreground')}>
                {tab === 'foods' ? `Foods (${foods.length})` : `Meals (${meals.length})`}
              </button>
            ))}
          </div>

          <Input
            type="text"
            value={searchTerm}
            aria-label={activeTab === 'foods' ? 'Search foods' : 'Search meals'}
            placeholder={activeTab === 'foods' ? 'Search for food...' : 'Search saved meals...'}
            className="h-10 min-w-[170px] flex-[999_1_190px] rounded-xl border-0 bg-[#f4f4f5] px-4 text-sm text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/60 dark:bg-[#2e3039]"
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="flex flex-[1_0_auto] flex-wrap items-center gap-2">
            {activeTab === 'foods' ? (
              <>
                <SortDropdown ariaLabel={`Sort foods: ${activeSortOption.label}`} value={sortBy} defaultValue="default" options={SORT_OPTIONS} onChange={setSortBy} />
                {!isLoading && missingDefaultFoods.length > 0 && (
                  <Button type="button" variant="ghost" disabled={!session || isAddingDefaultFoods} className="h-10 shrink-0 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]" onClick={handleAddDefaultFoods}>
                    {isAddingDefaultFoods ? 'Adding...' : `+${missingDefaultFoods.length} Defaults`}
                  </Button>
                )}
                <Button type="button" variant="ghost" className="h-10 w-[74px] shrink-0 rounded-xl border-0 bg-[#f4f4f5] px-2.5 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]" onClick={() => setIsListView((prev) => !prev)}>
                  {isListView ? 'Gallery' : 'List'}
                </Button>
                <div className="ml-auto">
                  <AddFoodModal onAddFood={handleAddFoodAndJump} />
                </div>
              </>
            ) : (
              <>
                <SortDropdown ariaLabel={`Sort meals: ${activeMealSortOption.label}`} value={mealSortBy} defaultValue="recent" options={MEAL_SORT_OPTIONS} onChange={setMealSortBy} />
                <Button type="button" variant="ghost" disabled={!onCreateMeal} onClick={() => setIsCreatingMealOpen(true)} className="ml-auto h-10 shrink-0 gap-1.5 rounded-xl border-0 bg-[#f4f4f5] px-3 text-xs font-medium text-foreground shadow-none transition-colors hover:bg-[#eaeaee] dark:bg-[#2e3039] dark:hover:bg-[#363944]">
                  <Plus className="h-3.5 w-3.5" />
                  New Meal
                </Button>
              </>
            )}
          </div>
        </div>

        {activeTab === 'meals' ? (
          <MealList
            meals={meals}
            foods={foods}
            searchTerm={searchTerm}
            sortBy={mealSortBy}
            isLoading={isLoadingMeals}
            isTableMissing={isMealsTableMissing}
            isCreateOpen={isCreatingMealOpen}
            onOpenCreate={onCreateMeal ? () => setIsCreatingMealOpen(true) : undefined}
            onCloseCreate={() => setIsCreatingMealOpen(false)}
            onLogMeal={(meal) => onLogMeal?.(meal)}
            onCreateMeal={onCreateMeal}
            onUpdateMeal={async (input) => {
              if (!onUpdateMeal) throw new Error('Updating meals is unavailable')
              return onUpdateMeal(input)
            }}
            onDeleteMeal={(mealId) => onDeleteMeal?.(mealId)}
          />
        ) : isLoading ? (
          <div className="grid min-h-0 flex-1 grid-cols-1 content-start gap-3.5 overflow-hidden sm:grid-cols-2 md:grid-cols-1 min-[920px]:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, index) => <FoodCardSkeleton key={index} />)}
          </div>
        ) : filteredAndSortedFoods.length > 0 ? (
          <div
            ref={scrollContainerRef}
            className={cn(
              'min-h-0 flex-1',
              isListView
                ? 'overflow-hidden'
                : 'grid grid-cols-1 content-start gap-3.5 sm:grid-cols-2 md:mr-[-11px] md:grid-cols-1 md:overflow-y-auto md:pr-[5px] min-[920px]:grid-cols-2 xl:grid-cols-3 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/15 dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5'
            )}>
            {isListView ? (
              <FoodAsListTable
                foods={filteredAndSortedFoods}
                foodCounts={foodCounts}
                onAdd={onAdd}
                onRemove={onRemove}
                onDeleteFood={onDeleteFood}
                onOpenDetail={onOpenFoodDetail}
                activeSortMetric={activeSortMetric}
                sortBy={sortBy}
                onSortChange={setSortBy}
              />
            ) : (
              filteredAndSortedFoods.map((food) => {
                const key = getFoodKey(food)
                return (
                  <FoodCard
                    key={food.id ?? food.name}
                    food={food}
                    count={foodCounts[key] || 0}
                    onAdd={() => onAdd(food)}
                    onRemove={() => onRemove(food)}
                    onRemoveFoodCard={() => onDeleteFood(food)}
                    onOpenDetail={onOpenFoodDetail ? () => onOpenFoodDetail(food) : undefined}
                    activeSortMetric={activeSortMetric}
                    isNew={recentlyAddedKeys.has(key)}
                    onDismissNew={() => dismissNewBadge(key)}
                  />
                )
              })
            )}
          </div>
        ) : (
          <div className="flex min-h-[240px] flex-1 items-center justify-center rounded-xl bg-[#f4f4f5] dark:bg-[#2e3039]">
            <p className="text-center text-sm text-muted-foreground">
              {searchTerm.trim() ? 'No matching foods found' : 'No foods added yet'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
