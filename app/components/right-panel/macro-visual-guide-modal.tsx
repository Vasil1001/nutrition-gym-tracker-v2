'use client'

import Image from 'next/image'
import { AlertTriangle, CheckCircle2, Flame, Plus, Sparkles } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  buildSampleDayMeals,
  CALORIE_CUES,
  CARB_CUES,
  CARB_LADDER,
  CueMacroTab,
  formatServingsToHitTarget,
  getProteinEfficiency,
  getShareOfTargetPercent,
  PROTEIN_CUES,
  PROTEIN_LADDER,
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
  const sampleTargetCalories = targets.calories > 0 ? Math.round(targets.calories) : 2000
  const sampleMeals = buildSampleDayMeals(sampleTargetCalories)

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
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: tab.color }}
                    />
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
                  <Sparkles className="h-3.5 w-3.5 text-primary" />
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
            {/* CALORIES TAB */}
            {activeTab === 'calories' && (
              <div className="space-y-4">
                {/* Realistic Day Breakdown */}
                <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-[#19191f]">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      A Realistic Day at {sampleTargetCalories.toLocaleString()} kcal
                    </h3>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    4 everyday meals
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {sampleMeals.map((meal) => (
                    <div key={meal.slot} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">{meal.slot}</span>
                        <span className="font-semibold tabular-nums text-foreground">
                          {meal.calories.toLocaleString()} kcal{' '}
                          <span className="font-normal text-muted-foreground">
                            ({meal.sharePercent}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#FF9800]"
                          style={{ width: `${meal.sharePercent}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-muted-foreground">{meal.example}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Everyday Meals & Calorie Cues Table */}
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/15 dark:bg-[#19191f]">
                <div className="border-b border-black/10 px-4 py-2.5 dark:border-white/10">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Everyday Meals & Calorie Cues (USDA)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/5 text-[11px] text-muted-foreground dark:border-white/5">
                        <th className="min-w-[230px] px-4 py-2.5 font-medium">Meal / Food</th>
                        <th className="px-3 py-2.5 text-right font-medium">Cal</th>
                        <th className="px-3 py-2.5 text-right font-medium">Macros (P / C)</th>
                        <th className="px-4 py-2.5 font-medium">% of Day</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {CALORIE_CUES.map((item) => {
                        const { rawPercent, barWidth } = getShareOfTargetPercent(
                          item.calories,
                          targets.calories
                        )
                        return (
                          <tr key={item.id}>
                            <td className="px-4 py-2.5 align-middle">
                              <div className="flex items-center gap-1.5 font-medium text-foreground">
                                <span>{item.name}</span>
                                {item.caution && (
                                  <AlertTriangle className="h-3 w-3 shrink-0 text-amber-500" />
                                )}
                              </div>
                              <div className="text-[11px] text-muted-foreground">
                                {item.portion} · {item.note}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle font-semibold tabular-nums">
                              {item.calories} kcal
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle tabular-nums text-muted-foreground">
                              {Math.round(item.protein)}g P · {Math.round(item.carbs)}g C
                            </td>
                            <td className="px-4 py-2.5 align-middle">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-[#FF9800]"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                                <span className="text-[11px] tabular-nums text-muted-foreground">
                                  {rawPercent}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Watch Out Callout */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3.5 text-xs">
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <p className="leading-relaxed text-foreground/90">
                  <span className="font-semibold">Stealth calorie traps:</span> A small handful of
                  almonds (164 kcal) + 1 tbsp cooking oil (120 kcal) adds{' '}
                  <span className="font-semibold">284 kcal</span> — almost a full breakfast
                  sandwich — without filling your stomach. And a burger bun + sauce adds ~250 kcal
                  before the patty or fries.
                </p>
              </div>
            </div>
          )}

          {/* PROTEIN TAB */}
          {activeTab === 'protein' && (
            <div className="space-y-4">
              {/* Visual Protein Ladder */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PROTEIN_LADDER.map((tier) => (
                  <div
                    key={tier.title}
                    className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/15 dark:bg-[#19191f]">
                    <div className={cn('text-sm font-bold tabular-nums', tier.accent)}>
                      {tier.range}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-foreground">{tier.title}</div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      {tier.examples}
                    </p>
                  </div>
                ))}
              </div>

              {/* Protein vs Calorie Cost Table */}
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/15 dark:bg-[#19191f]">
                <div className="border-b border-black/10 px-4 py-2.5 dark:border-white/10">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Protein vs. Calorie Cost (USDA)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/5 text-[11px] text-muted-foreground dark:border-white/5">
                        <th className="min-w-[230px] px-4 py-2.5 font-medium">Food & Portion</th>
                        <th className="px-3 py-2.5 text-right font-medium">Protein</th>
                        <th className="px-3 py-2.5 text-right font-medium">Cal</th>
                        <th className="px-3 py-2.5 text-center font-medium">Efficiency</th>
                        <th className="px-4 py-2.5 text-right font-medium">
                          To Hit {targets.protein}g
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {PROTEIN_CUES.map((item) => {
                        const eff = getProteinEfficiency(item.protein, item.calories)
                        const servings = formatServingsToHitTarget(targets.protein, item.protein)
                        const approxCalories =
                          item.protein > 0
                            ? Math.round((targets.protein / item.protein) * item.calories)
                            : 0

                        return (
                          <tr key={item.id}>
                            <td className="px-4 py-2.5 align-middle">
                              <div className="font-medium text-foreground">{item.name}</div>
                              <div className="text-[11px] text-muted-foreground">
                                {item.portion} · {item.note}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle font-semibold tabular-nums text-[#2196F3]">
                              {item.protein}g
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle tabular-nums text-muted-foreground">
                              {item.calories}
                            </td>
                            <td className="px-3 py-2.5 text-center align-middle">
                              <span
                                className={cn(
                                  'inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                                  eff.label === 'Lean' &&
                                    'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                                  eff.label === 'Balanced' &&
                                    'bg-sky-500/15 text-sky-600 dark:text-sky-400',
                                  eff.label === 'Calorie-Dense' &&
                                    'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                )}>
                                {eff.label}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-right align-middle tabular-nums">
                              <div className="font-medium text-foreground">
                                {servings} {item.unitLabel}
                              </div>
                              <div className="text-[10px] text-muted-foreground">
                                ~{approxCalories.toLocaleString()} kcal
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Muscle-Memory Takeaway */}
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-500/25 bg-sky-500/10 p-3.5 text-xs">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                <p className="leading-relaxed text-foreground/90">
                  <span className="font-semibold">Nuts vs. Lean Meat rule:</span> 1 handful of
                  almonds (28g) has <span className="font-semibold">6g protein for 164 kcal</span>.
                  100g of chicken breast has{' '}
                  <span className="font-semibold">31g protein for 165 kcal</span> — over{' '}
                  <span className="font-semibold">5× more protein</span> for the exact same
                  calories. Use nuts as a healthy fat bonus, not your main protein source.
                </p>
              </div>
            </div>
          )}

          {/* CARBS TAB */}
          {activeTab === 'carbs' && (
            <div className="space-y-4">
              {/* Quick Carb Anchors */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {CARB_LADDER.map((tier) => (
                  <div
                    key={tier.title}
                    className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/15 dark:bg-[#19191f]">
                    <div className={cn('text-sm font-bold tabular-nums', tier.accent)}>
                      {tier.range}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-foreground">{tier.title}</div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
                      {tier.examples}
                    </p>
                  </div>
                ))}
              </div>

              {/* Everyday Carb Cues Table */}
              <div className="overflow-hidden rounded-xl border border-black/10 bg-white dark:border-white/15 dark:bg-[#19191f]">
                <div className="border-b border-black/10 px-4 py-2.5 dark:border-white/10">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Everyday Carb Cues (USDA)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/5 text-[11px] text-muted-foreground dark:border-white/5">
                        <th className="min-w-[230px] px-4 py-2.5 font-medium">Food & Portion</th>
                        <th className="px-3 py-2.5 text-right font-medium">Carbs</th>
                        <th className="px-3 py-2.5 text-right font-medium">Cal</th>
                        <th className="px-3 py-2.5 font-medium">% of {targets.carbs}g</th>
                        <th className="px-4 py-2.5 text-right font-medium">For Full Day</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5 dark:divide-white/5">
                      {CARB_CUES.map((item) => {
                        const { rawPercent, barWidth } = getShareOfTargetPercent(
                          item.carbs,
                          targets.carbs
                        )
                        return (
                          <tr key={item.id}>
                            <td className="px-4 py-2.5 align-middle">
                              <div className="font-medium text-foreground">{item.name}</div>
                              <div className="text-[11px] text-muted-foreground">
                                {item.portion} · {item.note}
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle font-semibold tabular-nums text-[#4CAF50]">
                              {item.carbs}g
                            </td>
                            <td className="whitespace-nowrap px-3 py-2.5 text-right align-middle tabular-nums text-muted-foreground">
                              {item.calories}
                            </td>
                            <td className="px-3 py-2.5 align-middle">
                              <div className="flex items-center gap-2">
                                <div className="h-1.5 w-16 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                                  <div
                                    className="h-full rounded-full bg-[#4CAF50]"
                                    style={{ width: `${barWidth}%` }}
                                  />
                                </div>
                                <span className="text-[11px] tabular-nums text-muted-foreground">
                                  {rawPercent}%
                                </span>
                              </div>
                            </td>
                            <td className="whitespace-nowrap px-4 py-2.5 text-right align-middle tabular-nums text-muted-foreground">
                              {formatServingsToHitTarget(targets.carbs, item.carbs)} {item.unitLabel}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
