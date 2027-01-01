'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { SortDropdown } from './sort-dropdown'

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
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [sortBy, setSortBy] = useState<SortOption>('default')
  const [mealSortBy, setMealSortBy] = useState<MealSortOption>('recent')
  const [isCreatingMealOpen, setIsCreatingMealOpen] = useState(false)
  const scrollContainerRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return

      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          Boolean(target.closest('[contenteditable="true"]')))
      ) {
        return
      }

      if (document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]')) {
        return
      }

      const input = searchInputRef.current
      if (!input) return
      event.preventDefault()
      input.focus()
      input.select()
    }

    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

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

          <div className="relative min-w-[170px] flex-[999_1_190px]">
            <Input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              aria-label={activeTab === 'foods' ? 'Search foods' : 'Search meals'}
              placeholder={activeTab === 'foods' ? 'Search for food...' : 'Search saved meals...'}
              className="h-10 w-full rounded-xl border-0 bg-[#f4f4f5] pl-4 pr-9 text-sm text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-primary/60 dark:bg-[#2e3039]"
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault()
                  if (searchTerm) setSearchTerm('')
                  searchInputRef.current?.blur()
                }
              }}
            />
            {searchTerm ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchTerm('')
                  searchInputRef.current?.focus()
                }}
                className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-black/5 hover:text-foreground dark:hover:bg-white/10">
                <X className="h-3.5 w-3.5" />
              </button>
            ) : !isSearchFocused ? (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded border border-black/10 bg-white/80 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground dark:border-white/[0.12] dark:bg-[#19191f] sm:inline-flex">
                /
              </kbd>
            ) : null}
          </div>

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
                : 'grid grid-cols-1 content-start gap-3.5 sm:grid-cols-2 md:mr-[-14.5px] md:grid-cols-1 md:overflow-y-auto md:pr-[5px] min-[920px]:grid-cols-2 xl:grid-cols-3 [&::-webkit-scrollbar-button]:hidden [&::-webkit-scrollbar-thumb:hover]:bg-black/25 dark:[&::-webkit-scrollbar-thumb:hover]:bg-[#3d4150] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-black/15 dark:[&::-webkit-scrollbar-thumb]:bg-[#2e3039] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5'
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
