'use client'

import Image from 'next/image'
import { CheckCircle2, Plus } from 'lucide-react'
import {
  PixelCarbIcon,
  PixelFlameIcon,
  PixelProteinIcon,
  PixelSparkleIcon
} from '@/app/components/pixel-icons'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  CaloriesGuideTab,
  CarbsGuideTab,
  ProteinGuideTab
} from '@/app/components/right-panel/macro-visual-guide-tabs'
import {
  CueMacroTab,
  formatServingsToHitTarget,
  suggestFoodsToCompleteDay
} from '@/lib/nutrition-cues'
import type { Food } from '@/lib/types'
import { cn } from '@/lib/utils'

interface MacroVisualGuideModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  activeTab: CueMacroTab
  onTabChange: (tab: CueMacroTab) => void
  targets: {
    calories: number
    protein: number
    carbs: number
  }
  totals?: {
    calories: number
    protein: number
    carbs: number
  }
  foods?: Food[]
  onAddFood?: (food: Food) => void
}

const TAB_CONFIG: Record<
  CueMacroTab,
  {
    label: string
    color: string
    image: string
    imageAlt: string
  }
> = {
  calories: {
    label: 'Calories',
    color: '#FF9800',
    image: '/images/cues/calories-cues.jpg',
    imageAlt:
      'Everyday calorie benchmarks: pub burger, toast slice, boiled eggs, almonds, and chicken with rice'
  },
  protein: {
    label: 'Protein',
    color: '#2196F3',
    image: '/images/cues/protein-cues.jpg',
    imageAlt:
      'Everyday protein benchmarks: grilled chicken breast, soft-boiled eggs, Greek yogurt, protein powder, and almonds'
  },
  carbs: {
    label: 'Carbs',
    color: '#4CAF50',
    image: '/images/cues/carbs-cues.jpg',
    imageAlt:
      'Everyday carbohydrate benchmarks: steamed white rice, sliced bread, burger bun, banana, and rolled oats'
  }
}

export default function MacroVisualGuideModal({
  isOpen,
  onOpenChange,
  activeTab,
  onTabChange,
  targets,
  totals,
  foods = [],
  onAddFood
}: MacroVisualGuideModalProps) {
  const currentTab = TAB_CONFIG[activeTab]

  const remaining = {
    calories: Math.max(0, Math.round(targets.calories - (totals?.calories ?? 0))),
    protein: Math.max(0, Math.round(targets.protein - (totals?.protein ?? 0))),
    carbs: Math.max(0, Math.round(targets.carbs - (totals?.carbs ?? 0)))
  }

  const suggestions = totals ? suggestFoodsToCompleteDay(foods, activeTab, remaining, 3) : []

  const heroHeadline =
    activeTab === 'calories'
      ? `What does ${targets.calories.toLocaleString()} kcal look like?`
      : activeTab === 'protein'
        ? `What does ${targets.protein}g protein look like?`
        : `What does ${targets.carbs}g carbs look like?`

  const heroTakeaway =
    activeTab === 'calories'
      ? `About 3 everyday meals + 1 snack · e.g. a pub burger is ~650 kcal before fries`
      : activeTab === 'protein'
        ? `≈ ${formatServingsToHitTarget(targets.protein, 47)} medium chicken breasts (150g) · or ~${Math.round(targets.protein / 3.5)}g across 3–4 meals`
        : `≈ ${formatServingsToHitTarget(targets.carbs, 45)} cups cooked rice · fuels training & recovery`

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-2xl border-0 bg-[#f4f4f5] p-0 shadow-2xl dark:bg-[#2e3039] sm:max-w-[780px] sm:rounded-2xl lg:max-w-[840px]">
        <div className="max-h-[90vh] space-y-5 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 sm:p-6">
          <DialogHeader className="space-y-3">
            <div className="space-y-1">
              <DialogTitle className="text-center text-xl font-bold">
                Everyday Portion Visuals
              </DialogTitle>
              <DialogDescription className="text-center text-xs text-muted-foreground">
                Real-food calorie, protein, and carb benchmarks scaled to your daily targets
              </DialogDescription>
            </div>

            {/* 3-Tab Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Portion visual macro guide"
              className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/[0.06] p-1 dark:bg-[#19191f]">
              {(['calories', 'protein', 'carbs'] as const).map((tabKey, idx, tabKeys) => {
                const tab = TAB_CONFIG[tabKey]
                const isSelected = activeTab === tabKey
                const valueLabel =
                  tabKey === 'calories'
                    ? `${targets.calories.toLocaleString()} cal`
                    : `${targets[tabKey]}g`

                const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
                  let nextIdx: number | null = null
                  if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabKeys.length
                  else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabKeys.length) % tabKeys.length
                  else if (e.key === 'Home') nextIdx = 0
                  else if (e.key === 'End') nextIdx = tabKeys.length - 1
                  if (nextIdx !== null) {
                    e.preventDefault()
                    const nextKey = tabKeys[nextIdx]
                    onTabChange(nextKey)
                    document.getElementById(`guide-tab-${nextKey}`)?.focus()
                  }
                }

                return (
                  <button
                    key={tabKey}
                    id={`guide-tab-${tabKey}`}
                    type="button"
                    role="tab"
                    tabIndex={isSelected ? 0 : -1}
                    aria-selected={isSelected}
                    aria-controls={`guide-panel-${tabKey}`}
                    onClick={() => onTabChange(tabKey)}
                    onKeyDown={handleKeyDown}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-lg p-2 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
                      isSelected
                        ? 'bg-white text-foreground shadow-sm dark:bg-[#2e3039]'
                        : 'text-muted-foreground hover:text-foreground'
                    )}>
                    {tabKey === 'calories' ? (
                      <PixelFlameIcon width={11} height={12} className="animate-gram-flame" />
                    ) : tabKey === 'protein' ? (
                      <PixelProteinIcon width={12} height={12} className="animate-gram-float" />
                    ) : (
                      <PixelCarbIcon width={12} height={12} className="animate-gram-sway" />
                    )}
                    <span>{tab.label}</span>
                    <span className="hidden text-[11px] font-medium tabular-nums text-muted-foreground sm:inline">
                      {valueLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          </DialogHeader>

          {/* Hero Visual Card */}
          <div className="relative h-40 w-full overflow-hidden rounded-xl border border-black/10 bg-[#19191f] dark:border-white/10 sm:h-48">
            <Image
              src={currentTab.image}
              alt={currentTab.imageAlt}
              fill
              sizes="(max-width: 640px) 100vw, 840px"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-base font-bold tracking-tight sm:text-lg">{heroHeadline}</p>
              <p className="mt-0.5 text-xs text-white/85">{heroTakeaway}</p>
            </div>
          </div>

          {/* Complete Your Day Strip */}
          {totals && (
            <div className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/15 dark:bg-[#19191f]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <PixelSparkleIcon width={13} height={13} className="animate-gram-sparkle" />
                  <span>Complete Your Day</span>
                </div>
                {remaining[activeTab] === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    {currentTab.label} target hit today!
                  </span>
                ) : (
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    {activeTab === 'calories'
                      ? `${remaining.calories.toLocaleString()} cal left · ${remaining.protein}g protein left`
                      : activeTab === 'protein'
                        ? `${remaining.protein}g protein left · ${remaining.calories.toLocaleString()} cal left`
                        : `${remaining.carbs}g carbs left · ${remaining.calories.toLocaleString()} cal left`}
                  </span>
                )}
              </div>

              {suggestions.length > 0 && (
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {suggestions.map((item) => (
                    <div
                      key={item.food.id ?? item.food.name}
                      className="flex items-center justify-between gap-2 rounded-lg border border-black/10 bg-[#f4f4f5]/70 px-3 py-2 dark:border-white/10 dark:bg-[#24262f]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                          <span className="truncate">{item.food.name}</span>
                          <span className="shrink-0 rounded bg-black/5 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground dark:bg-white/10">
                            {item.tag}
                          </span>
                        </div>
                        <div className="truncate text-[11px] text-muted-foreground">
                          {item.food.serving_size} · {item.reason}
                        </div>
                      </div>
                      {onAddFood && (
                        <button
                          type="button"
                          aria-label={`Add ${item.food.name}`}
                          onClick={() => onAddFood(item.food)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary/15 px-2 py-1 text-[11px] font-semibold text-primary transition-colors hover:bg-primary/25 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                          <Plus className="h-3 w-3" />
                          Add
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div
            id={`guide-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`guide-tab-${activeTab}`}>
            {activeTab === 'calories' && <CaloriesGuideTab targetCalories={targets.calories} />}
            {activeTab === 'protein' && <ProteinGuideTab targetProtein={targets.protein} />}
            {activeTab === 'carbs' && <CarbsGuideTab targetCarbs={targets.carbs} />}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
