'use client'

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
    accentText: string
    accentRing: string
  }
> = {
  calories: {
    label: 'Calories',
    accentText: 'text-[#FF9800]',
    accentRing: 'dark:border-[#FF9800]/30'
  },
  protein: {
    label: 'Protein',
    accentText: 'text-[#2196F3]',
    accentRing: 'dark:border-[#2196F3]/30'
  },
  carbs: {
    label: 'Carbs',
    accentText: 'text-[#84E83B]',
    accentRing: 'dark:border-[#84E83B]/30'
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
      <DialogContent className="w-[calc(100%-2rem)] overflow-hidden rounded-2xl border border-black/10 bg-[#f4f4f5] p-0 shadow-2xl dark:border-white/[0.09] dark:bg-[#141418] sm:max-w-[780px] sm:rounded-2xl lg:max-w-[840px]">
        <div className="flex max-h-[88vh] flex-col gap-4 overflow-y-auto p-5 scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/30 sm:p-6">
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle className="text-center text-lg font-semibold tracking-tight sm:text-xl">
              Everyday Portion Visuals
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-muted-foreground">
              Real-food calorie, protein, and carb benchmarks scaled to your daily targets
            </DialogDescription>
          </DialogHeader>

          {/* 3-Tab Segmented Switcher */}
          <div
            role="tablist"
            aria-label="Portion visual macro guide"
            className="grid grid-cols-3 gap-1 rounded-xl border border-black/[0.08] bg-black/[0.04] p-1 dark:border-white/[0.08] dark:bg-[#0f0f12]">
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
                else if (e.key === 'ArrowLeft')
                  nextIdx = (idx - 1 + tabKeys.length) % tabKeys.length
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
                      ? cn(
                          'border border-black/10 bg-white text-foreground shadow-sm dark:bg-[#1e1f26]',
                          tab.accentRing
                        )
                      : 'border border-transparent text-muted-foreground hover:text-foreground'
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

          {/* Target Summary Headline */}
          <div className="rounded-xl border border-black/[0.08] bg-white px-4 py-3.5 dark:border-white/[0.09] dark:bg-[#19191f]">
            <p className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
              {heroHeadline}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{heroTakeaway}</p>
          </div>

          {/* Complete Your Day Strip */}
          {totals && (
            <div className="overflow-hidden rounded-xl border border-black/[0.08] bg-white dark:border-white/[0.09] dark:bg-[#19191f]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5 dark:border-white/[0.07]">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  <PixelSparkleIcon width={12} height={12} className="animate-gram-sparkle" />
                  <span>Complete Your Day</span>
                </div>
                {remaining[activeTab] === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-[#84E83B]">
                    <CheckCircle2 className="h-3 w-3" />
                    {currentTab.label} target hit today!
                  </span>
                ) : (
                  <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                    {activeTab === 'calories'
                      ? `${remaining.calories.toLocaleString()} cal left · ${remaining.protein}g protein left`
                      : activeTab === 'protein'
                        ? `${remaining.protein}g protein left · ${remaining.calories.toLocaleString()} cal left`
                        : `${remaining.carbs}g carbs left · ${remaining.calories.toLocaleString()} cal left`}
                  </span>
                )}
              </div>

              {suggestions.length > 0 && (
                <div className="grid grid-cols-1 divide-y divide-black/[0.06] dark:divide-white/[0.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {suggestions.map((item) => (
                    <div
                      key={item.food.id ?? item.food.name}
                      className="flex flex-col justify-between gap-2.5 p-3.5 transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md border border-black/[0.08] bg-black/[0.03] px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground dark:border-white/[0.09] dark:bg-white/[0.04]">
                          {item.tag}
                        </span>
                        {onAddFood && (
                          <button
                            type="button"
                            aria-label={`Add ${item.food.name}`}
                            onClick={() => onAddFood(item.food)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:border-[#84E83B]/25 dark:bg-[#84E83B]/10 dark:text-[#84E83B] dark:hover:bg-[#84E83B]/20">
                            <Plus className="h-3 w-3" />
                            Add
                          </button>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold leading-snug text-foreground">
                          {item.food.name}
                        </div>
                        <div className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
                          {item.food.serving_size} · {item.reason}
                        </div>
                      </div>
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
