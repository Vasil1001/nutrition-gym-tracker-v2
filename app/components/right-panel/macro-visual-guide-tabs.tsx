'use client'

import { AlertTriangle, Flame, Sparkles } from 'lucide-react'
import {
  buildSampleDayMeals,
  CALORIE_CUES,
  CARB_CUES,
  CARB_LADDER,
  formatServingsToHitTarget,
  getProteinEfficiency,
  getShareOfTargetPercent,
  PROTEIN_CUES,
  PROTEIN_LADDER
} from '@/lib/nutrition-cues'
import { cn } from '@/lib/utils'

export function CaloriesGuideTab({ targetCalories }: { targetCalories: number }) {
  const sampleTargetCalories = targetCalories > 0 ? Math.round(targetCalories) : 2000
  const sampleMeals = buildSampleDayMeals(sampleTargetCalories)

  return (
    <div className="space-y-4">
      {/* Realistic Day Breakdown */}
      <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/15 dark:bg-[#19191f]">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            A Realistic Day at {sampleTargetCalories.toLocaleString()} kcal
          </h3>
          <span className="text-[11px] font-medium text-muted-foreground">4 everyday meals</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {sampleMeals.map((meal) => (
            <div key={meal.slot} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">{meal.slot}</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {meal.calories.toLocaleString()} kcal{' '}
                  <span className="font-normal text-muted-foreground">({meal.sharePercent}%)</span>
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
                  targetCalories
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
          <span className="font-semibold">Stealth calorie traps:</span> A small handful of almonds
          (164 kcal) + 1 tbsp cooking oil (120 kcal) adds{' '}
          <span className="font-semibold">284 kcal</span> — almost a full breakfast sandwich —
          without filling your stomach. And a burger bun + sauce adds ~250 kcal before the patty or
          fries.
        </p>
      </div>
    </div>
  )
}

export function ProteinGuideTab({ targetProtein }: { targetProtein: number }) {
  return (
    <div className="space-y-4">
      {/* Visual Protein Ladder */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {PROTEIN_LADDER.map((tier) => (
          <div
            key={tier.title}
            className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/15 dark:bg-[#19191f]">
            <div className={cn('text-sm font-bold tabular-nums', tier.accent)}>{tier.range}</div>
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
                <th className="px-4 py-2.5 text-right font-medium">To Hit {targetProtein}g</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {PROTEIN_CUES.map((item) => {
                const eff = getProteinEfficiency(item.protein, item.calories)
                const servings = formatServingsToHitTarget(targetProtein, item.protein)
                const approxCalories =
                  item.protein > 0
                    ? Math.round((targetProtein / item.protein) * item.calories)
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
          <span className="font-semibold">Nuts vs. Lean Meat rule:</span> 1 handful of almonds
          (28g) has <span className="font-semibold">6g protein for 164 kcal</span>. 100g of
          chicken breast has <span className="font-semibold">31g protein for 165 kcal</span> —
          over <span className="font-semibold">5× more protein</span> for the exact same calories.
          Use nuts as a healthy fat bonus, not your main protein source.
        </p>
      </div>
    </div>
  )
}

export function CarbsGuideTab({ targetCarbs }: { targetCarbs: number }) {
  return (
    <div className="space-y-4">
      {/* Quick Carb Anchors */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {CARB_LADDER.map((tier) => (
          <div
            key={tier.title}
            className="rounded-xl border border-black/10 bg-white p-3.5 dark:border-white/15 dark:bg-[#19191f]">
            <div className={cn('text-sm font-bold tabular-nums', tier.accent)}>{tier.range}</div>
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
                <th className="px-3 py-2.5 font-medium">% of {targetCarbs}g</th>
                <th className="px-4 py-2.5 text-right font-medium">For Full Day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {CARB_CUES.map((item) => {
                const { rawPercent, barWidth } = getShareOfTargetPercent(item.carbs, targetCarbs)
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
                      {formatServingsToHitTarget(targetCarbs, item.carbs)} {item.unitLabel}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
