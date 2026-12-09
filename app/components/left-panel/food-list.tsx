import { Button } from '@/components/ui/button'
import FoodAsListTable from './food-as-list-table'
import FoodCard from './food-card'
import { AddFoodModal } from './add-food-modal'
import { useAuth } from '@/app/context/AuthContext'
import { useMemo, useState } from 'react'
import { Spinner } from '@/components/ui/loader'
import FoodCardSkeleton from '@/app/components/left-panel/food-card-skeleton'
import { Food } from '@/lib/types'
import { foods as defaultFoods } from '@/lib/foods'
import { toast } from 'react-hot-toast'
import { Input } from '@/components/ui/input'

interface FoodProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
  onClearSelectedFoods: () => void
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
  onClearSelectedFoods,
  onAddFood,
  onAddDefaultFoods,
  onDeleteFood,
  isLoading
}: FoodProps) {
  const { session } = useAuth()
  const [isListView, setIsListView] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const missingDefaultFoods = useMemo(() => {
    const existingFoodNames = new Set(foods.map((f) => f.name))
    return defaultFoods.filter((food) => !existingFoodNames.has(food.name))
  }, [foods])

  const filteredFoods = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return foods
    return foods.filter((food) => food.name.toLowerCase().includes(query))
  }, [foods, searchTerm])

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

  // Return null while loading or if all default foods exist
  const renderAddDefaultFoodsButton = () => {
    if (isLoading || missingDefaultFoods.length === 0) return null

    return (
      <Button
        variant="outline"
        className="rounded px-2.5 py-2 text-xs transition duration-300 lg:text-sm"
        onClick={handleAddDefaultFoods}>
        Add {missingDefaultFoods.length} Default Foods
      </Button>
    )
  }

  const toggleView = () => setIsListView(!isListView)

  return (
    <div className="h-full rounded-lg shadow-sm">
      <div className="mx-auto md:max-w-none">
        <div className="flex items-center justify-between">
          <h2 className="my-6 mt-4 text-lg font-medium md:text-xl lg:text-2xl">Food List</h2>
          <div className="flex items-center gap-2">
            <Button
              variant={'outline'}
              className="rounded px-2.5 py-2 text-xs transition duration-300 lg:text-sm"
              onClick={onClearSelectedFoods}>
              Clear Selected
            </Button>
            {renderAddDefaultFoodsButton()}
            <AddFoodModal onAddFood={onAddFood} />
            <Button
              variant={'outline'}
              className="rounded px-2.5 py-2 text-xs transition duration-300 lg:text-sm"
              onClick={toggleView}>
              {isListView ? 'Gallery' : 'List'}
            </Button>
          </div>
        </div>

        {/* Search bar that filters the loaded foods without mutating query cache */}
        <div className="mb-4 flex items-center justify-between">
          <Input
            type="text"
            value={searchTerm}
            placeholder="Search for food..."
            className="text-sm h-11 w-full rounded-lg  bg-[#2e3039] px-4 py-2 focus:border-[#228742] focus-visible:ring-1 "
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {isLoading ? (
          <div className="relative">
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50">
              <Spinner size="large" show={true} />
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, index) => (
                <FoodCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : filteredFoods.length > 0 ? (
          <div
            className={`mb-2 grid gap-4 ${isListView
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 '
              } ${!isListView
                ? 'max-h-[70vh] overflow-y-auto pr-4 scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30'
                : ''
              }`}>
            {' '}
            {isListView ? (
              <div>
                <FoodAsListTable
                  foods={filteredFoods}
                  foodCounts={foodCounts}
                  onAdd={onAdd}
                  onRemove={onRemove}
                />
              </div>
            ) : (
              filteredFoods.map((food) => (
                <FoodCard
                  key={food.id ?? food.name}
                  food={food}
                  count={foodCounts[food.name] || 0}
                  onAdd={() => onAdd(food)}
                  onRemove={() => onRemove(food)}
                  onRemoveFoodCard={() => onDeleteFood(food)}
                  isListView={isListView}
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
