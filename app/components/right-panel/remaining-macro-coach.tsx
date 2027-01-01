'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, Plus } from 'lucide-react'
import { PixelSparkleIcon } from '@/app/components/pixel-icons'
import { buildRemainingMacroCoach } from '@/lib/nutrition-analytics'
import { getFoodKey } from '@/lib/portion-utils'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

interface RemainingMacroCoachProps {
  foods: Food[]
  foodCounts?: Record<string, number>
  targets: {
    calories: number
    protein: number
    carbs: number
  }
  totals: {
    calories: number
    protein: number
    carbs: number
  }
  onAddFood: (food: Food, count: number) => void
}

export function RemainingMacroCoach({
  foods,
  foodCounts,
  targets,
  totals,
  onAddFood
}: RemainingMacroCoachProps) {
  const loggedFoodKeys = useMemo(() => {
    if (!foodCounts) return undefined
    const keys = new Set<string>()
    for (const [key, count] of Object.entries(foodCounts)) {
      if (count > 0) keys.add(key)
    }
    return keys
  }, [foodCounts])

  const selectedCount = loggedFoodKeys ? loggedFoodKeys.size : 0
  const hasPlentyOfRoom = selectedCount <= 4
  const [isExpanded, setIsExpanded] = useState(hasPlentyOfRoom)
  const prevHasRoomRef = useRef(hasPlentyOfRoom)

  useEffect(() => {
    if (prevHasRoomRef.current !== hasPlentyOfRoom) {
      setIsExpanded(hasPlentyOfRoom)
      prevHasRoomRef.current = hasPlentyOfRoom
    }
  }, [hasPlentyOfRoom])

  const suggestionLimit = hasPlentyOfRoom ? 4 : 3

  const coach = useMemo(
    () => buildRemainingMacroCoach(foods, targets, totals, suggestionLimit, loggedFoodKeys),
    [foods, targets, totals, suggestionLimit, loggedFoodKeys]
  )

  const top = coach.suggestions[0]

  return (
    <div className="shrink-0 overflow-hidden rounded-lg bg-white dark:bg-[#19191f]">
      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
        {coach.status === 'complete' || coach.status === 'over_budget' ? (
          <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {coach.status === 'complete'
                ? 'Targets hit — ready to Save Day'
                : `Protein hit · +${Math.abs(coach.remaining.calories).toLocaleString()} cal over — ready to Save Day`}
            </span>
          </div>
        ) : top ? (
          <>
            <button
              type="button"
              aria-expanded={isExpanded}
              onClick={() => setIsExpanded((prev) => !prev)}
              className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              <span className="flex min-w-0 items-center gap-1.5">
                <PixelSparkleIcon width={12} height={12} className="shrink-0" />
                <span className="truncate text-xs font-semibold text-foreground">
                  {top.food.name}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums">
                <span className="font-semibold text-sky-600 dark:text-[#38BDF8]">
                  +{Math.round(top.protein)}g protein
                </span>
                <span className="text-muted-foreground/45">·</span>
                <span className="font-medium text-emerald-600 dark:text-[#84E83B]">
                  {Math.round(top.calories)} cal
                </span>
                {coach.suggestions.length > 1 && (
                  <ChevronDown
                    className={cn(
                      'h-3 w-3 shrink-0 text-muted-foreground transition-transform',
                      isExpanded && 'rotate-180 text-foreground'
                    )}
                  />
                )}
              </span>
            </button>
            <button
              type="button"
              aria-label={`Add ${top.food.name} from coach`}
              onClick={() => onAddFood(top.food, top.suggestedCount)}
              className="inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md bg-primary/15 px-2 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/25">
              <Plus className="h-3 w-3" />
              Add
            </button>
          </>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <PixelSparkleIcon width={12} height={12} />
            <span>Add a few foods to your list to get quick macro suggestions.</span>
          </div>
        )}
      </div>

      {coach.suggestions.length > 1 && (
        <div
          aria-hidden={!isExpanded}
          className={cn(
            'grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none',
            isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          )}>
          <div className="overflow-hidden">
            <div className="space-y-1.5 border-t border-black/10 px-2.5 py-2 dark:border-white/[0.08]">
              {coach.suggestions.slice(1).map((item) => (
                <div key={getFoodKey(item.food)} className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-foreground">
                      {item.food.name}
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] tabular-nums">
                      <span className="font-semibold text-sky-600 dark:text-[#38BDF8]">
                        +{Math.round(item.protein)}g protein
                      </span>
                      <span className="text-muted-foreground/45">·</span>
                      <span className="font-medium text-emerald-600 dark:text-[#84E83B]">
                        {Math.round(item.calories)} cal
                      </span>
                      <span className="w-3 shrink-0" aria-hidden="true" />
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Add ${item.food.name} from coach`}
                    onClick={() => onAddFood(item.food, item.suggestedCount)}
                    tabIndex={isExpanded ? 0 : -1}
                    className="inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md bg-primary/15 px-2 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/25">
                    <Plus className="h-3 w-3" />
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
