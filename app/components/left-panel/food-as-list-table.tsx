import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { Food } from '@/lib/types'

interface FoodCardProps {
  foods: Food[]
  foodCounts: { [key: string]: number }
  onAdd: (food: Food) => void
  onRemove: (food: Food) => void
}

export default function FoodAsListTable({ foods, foodCounts, onAdd, onRemove }: FoodCardProps) {
  return (
    <Card className="m-2 max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-track-background scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 ">
      <CardContent className="rounded-xl p-0 outline outline-8 outline-[#2e3039]">
        <div className="overflow-auto rounded-xl ">
          <Table className="">
            <TableHeader className="w-full bg-[#19191f]">
              <TableRow>
                <TableHead className="w-[50%]">Food</TableHead>
                <TableHead className="w-[16%] text-center">Serving</TableHead>
                <TableHead className="w-[17%] text-center">Calories</TableHead>
                <TableHead className="w-[17%] text-center">Protein</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {foods.map((food, index) => (
                <TableRow
                  key={food.id ?? index}
                  className="group relative transition-all dark:bg-[#19191f] dark:hover:bg-[#2e3039] dark:hover:outline-0">
                  <TableCell className="flex w-[90%] border-r font-semibold">
                    <div className="flex  items-center">
                      <div
                        className={cn(
                          foodCounts[food.name] > 0
                            ? 'flex justify-start'
                            : 'hidden justify-center',
                          'w-11 items-center gap-2 font-supreme text-sm font-medium text-muted-foreground transition-all delay-150 group-hover:flex'
                        )}>
                        {foodCounts[food.name] > 0 && (
                          <p
                            onClick={() => onRemove(food)}
                            className="cursor-pointer font-bold tracking-tighter opacity-0 transition-colors hover:text-red-500 active:text-red-600 group-hover:opacity-100">
                            —
                          </p>
                        )}
                        <span className="text-[0.9rem] font-bold tracking-tighter text-white transition-all delay-150">
                          {foodCounts[food.name] || ''}
                        </span>
                        <p
                          onClick={() => onAdd(food)}
                          className="cursor-pointer font-bold  text-white opacity-0 transition-colors hover:text-emerald-500 active:text-emerald-600 group-hover:opacity-100">
                          +
                        </p>
                      </div>
                    </div>
                    <span className="ml-2">{food.name}</span>
                  </TableCell>
                  <TableCell className="w-[10%] border-r text-center">
                    {food.serving_size}
                  </TableCell>
                  <TableCell className="w-[10%] border-r text-center">{food.calories}cal</TableCell>
                  <TableCell className="w-[10%] text-center">{food.protein}g</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
