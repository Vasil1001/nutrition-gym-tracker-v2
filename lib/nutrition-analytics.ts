import { differenceInCalendarDays, endOfDay, format, startOfDay, subDays } from 'date-fns'
import { getFoodKey, roundPortionCount } from '@/lib/portion-utils'
import type { Food, FoodSummary } from '@/lib/types'

export type TrendRange = '7d' | '14d' | '30d' | 'all'

export interface ProteinStreakResult {
  currentStreak: number
  longestStreak: number
  hitToday: boolean
  atRisk: boolean
  target: number
}

export type AdherenceStatus = 'empty' | 'partial' | 'close' | 'hit'

export interface HeatmapCell {
  dateKey: string
  date: Date
  shortDate: string
  weekdayLabel: string
  summary: FoodSummary | null
  protein: number
  calories: number
  carbs: number
  foodCount: number
  proteinPct: number
  status: AdherenceStatus
}

export interface ConsistencyMatrixCell {
  dateKey: string
  date: Date
  shortDate: string
  weekdayLabel: string
  summary: FoodSummary | null
  protein: number
  calories: number
  carbs: number
  proteinPct: number
  level: 0 | 1 | 2 | 3 | 4
}

export interface ConsistencyMatrixResult {
  cells: ConsistencyMatrixCell[]
  hitCount: number
  loggedCount: number
  totalDays: number
  hitRatePct: number
}

export interface MacroEqualizerDay {
  dateKey: string
  dayLabel: string
  shortDate: string
  isToday: boolean
  logged: boolean
  protein: number
  calories: number
  carbs: number
  segments: number
  hit: boolean
  summary: FoodSummary | null
}

export interface MacroEqualizerResult {
  days: MacroEqualizerDay[]
  hitCount: number
  loggedCount: number
}

export interface AdherenceHeatmapResult {
  cells: HeatmapCell[]
  hitCount: number
  loggedCount: number
  totalDays: number
}

export interface WeeklyStats {
  loggedDays: number
  avgProtein: number
  avgCalories: number
  avgCarbs: number
  hitDays: number
  hitRatePct: number
}

export interface WeeklyComparisonResult {
  currentWeek: WeeklyStats
  previousWeek: WeeklyStats
  proteinDeltaPct: number | null
  caloriesDeltaPct: number | null
  carbsDeltaPct: number | null
  hitRateDeltaPct: number | null
}

export type WeeklyBalanceStatus =
  | 'no_data'
  | 'no_target'
  | 'on_track'
  | 'slightly_over'
  | 'slightly_under'
  | 'over'
  | 'under'

export interface WeeklyCalorieBalanceResult {
  loggedDays: number
  remainingDays: number
  totalCalories: number
  dailyTarget: number
  loggedBudget: number
  weeklyTarget: number
  avgCalories: number
  balance: number
  avgDailyDelta: number
  pctOfBudget: number
  status: WeeklyBalanceStatus
  verdictLabel: string
  adjustmentPerRemainingDay: number | null
  guidance: string
}

export interface TopFoodEntry {
  key: string
  name: string
  totalProtein: number
  totalCalories: number
  totalCarbs: number
  totalCount: number
  daysLogged: number
  proteinSharePct: number
  calorieSharePct: number
}

export interface TopFoodsBreakdownResult {
  byProtein: TopFoodEntry[]
  byFrequency: TopFoodEntry[]
  totalProtein: number
  totalCalories: number
  totalUniqueFoods: number
}

export type MacroCoachStatus =
  | 'complete'
  | 'over_budget'
  | 'protein_hit'
  | 'over_calories'
  | 'lean_needed'
  | 'balanced'

export interface MacroCoachSuggestion {
  food: Food
  suggestedCount: number
  protein: number
  calories: number
  carbs: number
  fitBadge: string
  closesProteinPct: number
}

export interface RemainingMacroCoachResult {
  status: MacroCoachStatus
  headline: string
  remaining: {
    calories: number
    protein: number
    carbs: number
  }
  suggestions: MacroCoachSuggestion[]
}

const RANGE_DAYS: Record<Exclude<TrendRange, 'all'>, number> = {
  '7d': 7,
  '14d': 14,
  '30d': 30
}

function toDayKey(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

function parseDayKey(dayKey: string): Date {
  const [year, month, day] = dayKey.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

function aggregateByDay(summaries: FoodSummary[]) {
  const byDay = new Map<
    string,
    { protein: number; calories: number; carbs: number; foodCount: number; summary: FoodSummary }
  >()

  for (const summary of summaries) {
    const date = new Date(summary.date)
    if (Number.isNaN(date.getTime())) continue
    const key = toDayKey(date)
    const existing = byDay.get(key)
    const protein = Number(summary.totalProtein || 0)
    const calories = Number(summary.totalCalories || 0)
    const carbs = Number(summary.totalCarbs || 0)
    const foodCount = Array.isArray(summary.foods) ? summary.foods.length : 0

    if (!existing) {
      byDay.set(key, { protein, calories, carbs, foodCount, summary })
    } else {
      const existingTime = new Date(existing.summary.date).getTime()
      byDay.set(key, {
        protein: existing.protein + protein,
        calories: existing.calories + calories,
        carbs: existing.carbs + carbs,
        foodCount: existing.foodCount + foodCount,
        summary: date.getTime() >= existingTime ? summary : existing.summary
      })
    }
  }

  return byDay
}

export function calculateProteinStreak(
  summaries: FoodSummary[],
  proteinTarget: number,
  referenceDate: Date = new Date()
): ProteinStreakResult {
  const target = Math.max(0, Number(proteinTarget || 0))
  if (target <= 0 || summaries.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      hitToday: false,
      atRisk: false,
      target
    }
  }

  const byDay = aggregateByDay(summaries)
  const hitDaysSet = new Set<string>()
  byDay.forEach((entry, key) => {
    if (entry.protein >= target) {
      hitDaysSet.add(key)
    }
  })

  if (hitDaysSet.size === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      hitToday: false,
      atRisk: false,
      target
    }
  }

  const todayStart = startOfDay(referenceDate)
  const todayKey = toDayKey(todayStart)
  const yesterdayStart = subDays(todayStart, 1)
  const yesterdayKey = toDayKey(yesterdayStart)

  const hitToday = hitDaysSet.has(todayKey)
  const hitYesterday = hitDaysSet.has(yesterdayKey)

  let currentStreak = 0
  let atRisk = false
  if (hitToday || hitYesterday) {
    let cursor = hitToday ? todayStart : yesterdayStart
    while (hitDaysSet.has(toDayKey(cursor))) {
      currentStreak += 1
      cursor = subDays(cursor, 1)
    }
    atRisk = !hitToday && hitYesterday
  }

  const sortedHitDates = Array.from(hitDaysSet).sort().map(parseDayKey)
  let longestStreak = 1
  let run = 1
  for (let i = 1; i < sortedHitDates.length; i += 1) {
    const diff = differenceInCalendarDays(sortedHitDates[i], sortedHitDates[i - 1])
    if (diff === 1) {
      run += 1
      if (run > longestStreak) longestStreak = run
    } else if (diff > 1) {
      run = 1
    }
  }

  return {
    currentStreak,
    longestStreak,
    hitToday,
    atRisk,
    target
  }
}

export function filterSummariesByRange(
  summaries: FoodSummary[],
  range: TrendRange,
  referenceDate: Date = new Date()
): FoodSummary[] {
  const sorted = [...summaries].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  if (range === 'all') return sorted

  const days = RANGE_DAYS[range]
  const minTime = startOfDay(subDays(referenceDate, days - 1)).getTime()
  const maxTime = endOfDay(referenceDate).getTime()

  return sorted.filter((summary) => {
    const time = new Date(summary.date).getTime()
    return !Number.isNaN(time) && time >= minTime && time <= maxTime
  })
}

export function buildAdherenceHeatmap(
  summaries: FoodSummary[],
  proteinTarget: number,
  days = 28,
  referenceDate: Date = new Date()
): AdherenceHeatmapResult {
  const target = Math.max(0, Number(proteinTarget || 0))
  const byDay = aggregateByDay(summaries)
  const todayStart = startOfDay(referenceDate)

  const cells: HeatmapCell[] = []
  let hitCount = 0
  let loggedCount = 0

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = subDays(todayStart, offset)
    const dateKey = toDayKey(date)
    const entry = byDay.get(dateKey)

    if (!entry) {
      cells.push({
        dateKey,
        date,
        shortDate: format(date, 'MMM d'),
        weekdayLabel: format(date, 'EEE'),
        summary: null,
        protein: 0,
        calories: 0,
        carbs: 0,
        foodCount: 0,
        proteinPct: 0,
        status: 'empty'
      })
      continue
    }

    loggedCount += 1
    const proteinPct = target > 0 ? Math.round((entry.protein / target) * 100) : 100
    let status: AdherenceStatus
    if (target <= 0 || entry.protein >= target) {
      status = 'hit'
      hitCount += 1
    } else if (entry.protein >= target * 0.8) {
      status = 'close'
    } else {
      status = 'partial'
    }

    cells.push({
      dateKey,
      date,
      shortDate: format(date, 'MMM d'),
      weekdayLabel: format(date, 'EEE'),
      summary: entry.summary,
      protein: Number(entry.protein.toFixed(1)),
      calories: Math.round(entry.calories),
      carbs: Number(entry.carbs.toFixed(1)),
      foodCount: entry.foodCount,
      proteinPct,
      status
    })
  }

  return {
    cells,
    hitCount,
    loggedCount,
    totalDays: days
  }
}

export function buildConsistencyMatrix(
  summaries: FoodSummary[],
  proteinTarget: number,
  days = 88,
  referenceDate: Date = new Date()
): ConsistencyMatrixResult {
  const target = Math.max(0, Number(proteinTarget || 0))
  const byDay = aggregateByDay(summaries)
  const todayStart = startOfDay(referenceDate)

  const cells: ConsistencyMatrixCell[] = []
  let hitCount = 0
  let loggedCount = 0

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = subDays(todayStart, offset)
    const dateKey = toDayKey(date)
    const entry = byDay.get(dateKey)

    if (!entry) {
      cells.push({
        dateKey,
        date,
        shortDate: format(date, 'MMM d'),
        weekdayLabel: format(date, 'EEE'),
        summary: null,
        protein: 0,
        calories: 0,
        carbs: 0,
        proteinPct: 0,
        level: 0
      })
      continue
    }

    loggedCount += 1
    const proteinPct = target > 0 ? Math.round((entry.protein / target) * 100) : 100
    let level: 0 | 1 | 2 | 3 | 4 = 1
    if (target <= 0 || entry.protein >= target) {
      level = 4
      hitCount += 1
    } else if (proteinPct >= 80) {
      level = 3
    } else if (proteinPct >= 50) {
      level = 2
    } else {
      level = 1
    }

    cells.push({
      dateKey,
      date,
      shortDate: format(date, 'MMM d'),
      weekdayLabel: format(date, 'EEE'),
      summary: entry.summary,
      protein: Number(entry.protein.toFixed(1)),
      calories: Math.round(entry.calories),
      carbs: Number(entry.carbs.toFixed(1)),
      proteinPct,
      level
    })
  }

  return {
    cells,
    hitCount,
    loggedCount,
    totalDays: days,
    hitRatePct: loggedCount > 0 ? Math.round((hitCount / loggedCount) * 100) : 0
  }
}

export function buildMacroEqualizerDays(
  summaries: FoodSummary[],
  targets: { calories: number; protein: number },
  daysCount = 7,
  referenceDate: Date = new Date()
): MacroEqualizerResult {
  const proteinTarget = Math.max(0, Number(targets.protein || 0))
  const calorieTarget = Math.max(0, Number(targets.calories || 0))
  const byDay = aggregateByDay(summaries)
  const todayStart = startOfDay(referenceDate)

  const days: MacroEqualizerDay[] = []
  let hitCount = 0
  let loggedCount = 0

  for (let offset = daysCount - 1; offset >= 0; offset -= 1) {
    const date = subDays(todayStart, offset)
    const dateKey = toDayKey(date)
    const entry = byDay.get(dateKey)
    const isToday = offset === 0

    if (!entry) {
      days.push({
        dateKey,
        dayLabel: isToday ? 'TDY' : format(date, 'EEE').toUpperCase(),
        shortDate: format(date, 'MMM d'),
        isToday,
        logged: false,
        protein: 0,
        calories: 0,
        carbs: 0,
        segments: 0,
        hit: false,
        summary: null
      })
      continue
    }

    loggedCount += 1
    const hit = proteinTarget > 0 && entry.protein >= proteinTarget
    if (hit) hitCount += 1

    const proRatio = proteinTarget > 0 ? entry.protein / proteinTarget : 0
    const calRatio = calorieTarget > 0 ? entry.calories / calorieTarget : proRatio
    const blended = Math.min(1, Math.max(0, proteinTarget > 0 ? proRatio * 0.7 + Math.min(calRatio, 1) * 0.3 : calRatio))
    const segments = Math.max(1, Math.min(6, Math.round(blended * 6)))

    days.push({
      dateKey,
      dayLabel: isToday ? 'TDY' : format(date, 'EEE').toUpperCase(),
      shortDate: format(date, 'MMM d'),
      isToday,
      logged: true,
      protein: Number(entry.protein.toFixed(1)),
      calories: Math.round(entry.calories),
      carbs: Number(entry.carbs.toFixed(1)),
      segments,
      hit,
      summary: entry.summary
    })
  }

  return { days, hitCount, loggedCount }
}

function summarizeWindow(
  entries: Array<{ protein: number; calories: number; carbs: number }>,
  proteinTarget: number
): WeeklyStats {
  const loggedDays = entries.length
  if (loggedDays === 0) {
    return {
      loggedDays: 0,
      avgProtein: 0,
      avgCalories: 0,
      avgCarbs: 0,
      hitDays: 0,
      hitRatePct: 0
    }
  }

  const totalProtein = entries.reduce((sum, item) => sum + item.protein, 0)
  const totalCalories = entries.reduce((sum, item) => sum + item.calories, 0)
  const totalCarbs = entries.reduce((sum, item) => sum + item.carbs, 0)
  const hitDays =
    proteinTarget > 0 ? entries.filter((item) => item.protein >= proteinTarget).length : loggedDays

  return {
    loggedDays,
    avgProtein: Number((totalProtein / loggedDays).toFixed(1)),
    avgCalories: Math.round(totalCalories / loggedDays),
    avgCarbs: Number((totalCarbs / loggedDays).toFixed(1)),
    hitDays,
    hitRatePct: Math.round((hitDays / loggedDays) * 100)
  }
}

function calcDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null
  return Math.round(((current - previous) / previous) * 100) || 0
}

export function buildWeeklyComparison(
  summaries: FoodSummary[],
  proteinTarget: number,
  referenceDate: Date = new Date()
): WeeklyComparisonResult {
  const target = Math.max(0, Number(proteinTarget || 0))
  const byDay = aggregateByDay(summaries)
  const todayStart = startOfDay(referenceDate)

  const currentEntries: Array<{ protein: number; calories: number; carbs: number }> = []
  const previousEntries: Array<{ protein: number; calories: number; carbs: number }> = []

  byDay.forEach((entry, dayKey) => {
    const diff = differenceInCalendarDays(todayStart, parseDayKey(dayKey))
    if (diff >= 0 && diff <= 6) {
      currentEntries.push(entry)
    } else if (diff >= 7 && diff <= 13) {
      previousEntries.push(entry)
    }
  })

  const currentWeek = summarizeWindow(currentEntries, target)
  const previousWeek = summarizeWindow(previousEntries, target)
  const canCompare = currentWeek.loggedDays > 0 && previousWeek.loggedDays > 0

  return {
    currentWeek,
    previousWeek,
    proteinDeltaPct: canCompare ? calcDeltaPct(currentWeek.avgProtein, previousWeek.avgProtein) : null,
    caloriesDeltaPct: canCompare
      ? calcDeltaPct(currentWeek.avgCalories, previousWeek.avgCalories)
      : null,
    carbsDeltaPct: canCompare ? calcDeltaPct(currentWeek.avgCarbs, previousWeek.avgCarbs) : null,
    hitRateDeltaPct: canCompare ? currentWeek.hitRatePct - previousWeek.hitRatePct : null
  }
}

export function buildWeeklyCalorieBalance(
  summaries: FoodSummary[],
  calorieTarget: number,
  referenceDate: Date = new Date()
): WeeklyCalorieBalanceResult {
  const dailyTarget = Math.max(0, Math.round(Number(calorieTarget || 0)))
  const weeklyTarget = dailyTarget * 7
  const byDay = aggregateByDay(summaries)
  const todayStart = startOfDay(referenceDate)

  let loggedDays = 0
  let totalCalories = 0

  byDay.forEach((entry, dayKey) => {
    const diff = differenceInCalendarDays(todayStart, parseDayKey(dayKey))
    if (diff >= 0 && diff <= 6) {
      loggedDays += 1
      totalCalories += entry.calories
    }
  })

  const roundedTotal = Math.round(totalCalories)
  const remainingDays = Math.max(0, 7 - loggedDays)
  const avgCalories = loggedDays > 0 ? Math.round(roundedTotal / loggedDays) : 0

  if (loggedDays === 0) {
    return {
      loggedDays: 0,
      remainingDays: 7,
      totalCalories: 0,
      dailyTarget,
      loggedBudget: 0,
      weeklyTarget,
      avgCalories: 0,
      balance: 0,
      avgDailyDelta: 0,
      pctOfBudget: 0,
      status: 'no_data',
      verdictLabel: 'No logs',
      adjustmentPerRemainingDay: null,
      guidance: 'Log your meals for this week to track your 7-day calorie balance.'
    }
  }

  if (dailyTarget <= 0) {
    return {
      loggedDays,
      remainingDays,
      totalCalories: roundedTotal,
      dailyTarget: 0,
      loggedBudget: 0,
      weeklyTarget: 0,
      avgCalories,
      balance: 0,
      avgDailyDelta: 0,
      pctOfBudget: 0,
      status: 'no_target',
      verdictLabel: 'Set target',
      adjustmentPerRemainingDay: null,
      guidance: 'Set a daily calorie target on Today to see if this week is on track.'
    }
  }

  const loggedBudget = dailyTarget * loggedDays
  const balance = roundedTotal - loggedBudget
  const avgDailyDelta = Math.round(balance / loggedDays)
  const deltaPct = (balance / loggedBudget) * 100
  const pctOfBudget = Math.round((roundedTotal / loggedBudget) * 100)
  const adjustmentPerRemainingDay =
    remainingDays > 0 ? Math.round(-balance / remainingDays) : null

  let status: WeeklyBalanceStatus
  let verdictLabel: string
  if (Math.abs(deltaPct) <= 5) {
    status = 'on_track'
    verdictLabel = 'On track'
  } else if (deltaPct > 5 && deltaPct <= 10) {
    status = 'slightly_over'
    verdictLabel = 'Slightly over'
  } else if (deltaPct < -5 && deltaPct >= -10) {
    status = 'slightly_under'
    verdictLabel = 'Slightly under'
  } else if (deltaPct > 10) {
    status = 'over'
    verdictLabel = 'Over target'
  } else {
    status = 'under'
    verdictLabel = 'Under target'
  }

  let guidance: string
  if (status === 'on_track') {
    guidance =
      remainingDays > 0
        ? `Right on pace across ${loggedDays} logged ${loggedDays === 1 ? 'day' : 'days'} — keep aiming near ${dailyTarget.toLocaleString()} cal/day.`
        : `Great week — finished within ${Math.abs(balance).toLocaleString()} cal of your weekly target. No changes needed.`
  } else if (remainingDays > 0 && adjustmentPerRemainingDay !== null) {
    const rawAbsAdj = Math.abs(adjustmentPerRemainingDay)
    const dayWord = remainingDays === 1 ? 'day' : 'days'
    if (rawAbsAdj > 500) {
      if (balance > 0) {
        guidance = `No crash cuts — return to ~${dailyTarget.toLocaleString()} cal/day over the remaining ${remainingDays} ${dayWord} and reset next week.`
      } else {
        guidance = `No need to cram it in — aim near your usual ${dailyTarget.toLocaleString()} cal/day and reset next week.`
      }
    } else {
      const absAdj = rawAbsAdj.toLocaleString()
      if (balance > 0) {
        guidance = `Ease back ~${absAdj} cal/day over the remaining ${remainingDays} ${dayWord} to land on your weekly target.`
      } else {
        guidance = `Add ~${absAdj} cal/day over the remaining ${remainingDays} ${dayWord} to land on your weekly target.`
      }
    }
  } else if (balance > 0) {
    guidance = `Finished ${balance.toLocaleString()} cal over (${Math.abs(avgDailyDelta).toLocaleString()} cal/day avg). Trim portions slightly next week if cutting.`
  } else {
    guidance = `Finished ${Math.abs(balance).toLocaleString()} cal under (${Math.abs(avgDailyDelta).toLocaleString()} cal/day avg). Add a small snack or larger meal next week to hit fuel needs.`
  }

  return {
    loggedDays,
    remainingDays,
    totalCalories: roundedTotal,
    dailyTarget,
    loggedBudget,
    weeklyTarget,
    avgCalories,
    balance,
    avgDailyDelta,
    pctOfBudget,
    status,
    verdictLabel,
    adjustmentPerRemainingDay,
    guidance
  }
}

export function buildTopFoodsBreakdown(
  summaries: FoodSummary[],
  limit = 6
): TopFoodsBreakdownResult {
  const map = new Map<
    string,
    {
      key: string
      name: string
      totalProtein: number
      totalCalories: number
      totalCarbs: number
      totalCount: number
      days: Set<string>
      latestTime: number
    }
  >()

  let totalProtein = 0
  let totalCalories = 0

  for (const summary of summaries) {
    const summaryDate = new Date(summary.date)
    const time = Number.isNaN(summaryDate.getTime()) ? 0 : summaryDate.getTime()
    const dayKey = Number.isNaN(summaryDate.getTime()) ? summary.id : toDayKey(summaryDate)

    for (const item of summary.foods || []) {
      const normalizedName = item.name.trim()
      if (!normalizedName) continue
      const key =
        item.food_id !== undefined ? `id:${item.food_id}` : `name:${normalizedName.toLowerCase()}`
      const protein = Math.max(0, Number(item.protein || 0))
      const calories = Math.max(0, Number(item.calories || 0))
      const carbs = Math.max(0, Number(item.carbs || 0))
      const count = Math.max(0, Number(item.count || 0))

      totalProtein += protein
      totalCalories += calories

      const existing = map.get(key)
      if (!existing) {
        map.set(key, {
          key,
          name: normalizedName,
          totalProtein: protein,
          totalCalories: calories,
          totalCarbs: carbs,
          totalCount: count,
          days: new Set([dayKey]),
          latestTime: time
        })
      } else {
        existing.totalProtein += protein
        existing.totalCalories += calories
        existing.totalCarbs += carbs
        existing.totalCount += count
        existing.days.add(dayKey)
        if (time >= existing.latestTime) {
          existing.name = normalizedName
          existing.latestTime = time
        }
      }
    }
  }

  const allEntries: TopFoodEntry[] = Array.from(map.values()).map((item) => ({
    key: item.key,
    name: item.name,
    totalProtein: Number(item.totalProtein.toFixed(1)),
    totalCalories: Math.round(item.totalCalories),
    totalCarbs: Number(item.totalCarbs.toFixed(1)),
    totalCount: roundPortionCount(item.totalCount),
    daysLogged: item.days.size,
    proteinSharePct: totalProtein > 0 ? Math.round((item.totalProtein / totalProtein) * 100) : 0,
    calorieSharePct: totalCalories > 0 ? Math.round((item.totalCalories / totalCalories) * 100) : 0
  }))

  const byProtein = [...allEntries]
    .sort((a, b) => b.totalProtein - a.totalProtein || b.daysLogged - a.daysLogged)
    .slice(0, limit)

  const byFrequency = [...allEntries]
    .sort((a, b) => b.daysLogged - a.daysLogged || b.totalCount - a.totalCount)
    .slice(0, limit)

  return {
    byProtein,
    byFrequency,
    totalProtein: Number(totalProtein.toFixed(1)),
    totalCalories: Math.round(totalCalories),
    totalUniqueFoods: allEntries.length
  }
}

export function buildRemainingMacroCoach(
  foods: Food[],
  targets: { calories: number; protein: number; carbs: number },
  totals: { calories: number; protein: number; carbs: number },
  limit = 3,
  loggedFoodKeys?: Set<string>
): RemainingMacroCoachResult {
  const remaining = {
    calories: Math.round(targets.calories - totals.calories),
    protein: Math.round(targets.protein - totals.protein),
    carbs: Math.round(targets.carbs - totals.carbs)
  }

  let status: MacroCoachStatus
  let headline: string

  if (remaining.protein <= 0 && remaining.calories < -100) {
    status = 'over_budget'
    headline = `Protein hit and ${Math.abs(remaining.calories).toLocaleString()} cal over budget — ready to Save Day!`
  } else if (remaining.protein <= 0 && remaining.calories <= 100) {
    status = 'complete'
    headline = 'Targets hit — ready to Save Day!'
  } else if (remaining.protein <= 0 && remaining.calories > 100) {
    status = 'protein_hit'
    headline = `Protein is locked in! ${remaining.calories.toLocaleString()} cal left for flexible fuel.`
  } else if (remaining.calories <= 0) {
    status = 'over_calories'
    headline = `${remaining.protein}g protein left${
      remaining.calories < 0
        ? ` (${Math.abs(remaining.calories).toLocaleString()} cal over)`
        : ' with 0 cal left'
    } — prioritize ultra-lean options.`
  } else if ((remaining.protein / remaining.calories) * 100 >= 12) {
    status = 'lean_needed'
    headline = `Tight budget: ${remaining.protein}g protein in ${remaining.calories.toLocaleString()} cal left.`
  } else {
    status = 'balanced'
    headline = `Fit ${remaining.protein}g protein inside ${remaining.calories.toLocaleString()} cal left.`
  }

  if (status === 'complete' || status === 'over_budget' || foods.length === 0 || limit <= 0) {
    return {
      status,
      headline,
      remaining,
      suggestions: []
    }
  }

  const validFoods = foods.filter((food) => food.calories > 0 || food.protein > 0)
  if (validFoods.length === 0) {
    return { status, headline, remaining, suggestions: [] }
  }

  const scored = validFoods.map((food) => {
    const canHalve =
      remaining.calories > 0 &&
      food.calories > remaining.calories + 50 &&
      food.calories * 0.5 <= remaining.calories + 50
    const suggestedCount = canHalve ? roundPortionCount(0.5) : 1

    const protein = Number((food.protein * suggestedCount).toFixed(1))
    const calories = Number((food.calories * suggestedCount).toFixed(1))
    const carbs = Number((food.carbs * suggestedCount).toFixed(1))

    const proteinDensity = calories > 0 ? (protein / calories) * 100 : protein * 10
    const kcalPerGramP = protein > 0 ? calories / protein : Infinity
    const fitsBudget = remaining.calories <= 0 ? false : calories <= remaining.calories + 50
    const closesProteinPct =
      remaining.protein > 0 ? Math.min(100, Math.round((protein / remaining.protein) * 100)) : 0

    let score = 0
    let fitBadge = 'Fits budget'

    if (status === 'protein_hit') {
      const calDiff = Math.abs(Math.min(remaining.calories, 380) - calories)
      const carbBonus = remaining.carbs > 10 ? (carbs / Math.max(calories, 1)) * 45 : 0
      const fitBonus = fitsBudget ? 30 : -35
      score = fitBonus + carbBonus - calDiff / 20
      if (remaining.carbs > 10 && carbs >= protein * 1.5) {
        fitBadge = 'Carb fuel'
      } else if (calories <= 180) {
        fitBadge = 'Light bite'
      } else {
        fitBadge = 'Fits budget'
      }
    } else if (status === 'over_calories') {
      score = proteinDensity * 4 + (protein > 0 ? Math.min(protein, remaining.protein) * 0.8 : -20) - calories / 15
      fitBadge = kcalPerGramP < 7 ? 'Lean fit' : protein >= 15 ? 'High protein' : 'Light bite'
    } else if (status === 'lean_needed') {
      const fitBonus = fitsBudget ? 24 : -40
      const proteinCoverage = Math.min(protein, remaining.protein) / Math.max(remaining.protein, 1)
      score = fitBonus + proteinDensity * 3.5 + proteinCoverage * 25
      fitBadge = kcalPerGramP < 7 ? 'Lean fit' : protein >= 15 ? 'High protein' : 'Fits budget'
    } else {
      const fitBonus = fitsBudget ? 26 : -30
      const proteinCoverage = Math.min(protein, remaining.protein) / Math.max(remaining.protein, 1)
      score = fitBonus + proteinDensity * 2.2 + proteinCoverage * 35
      if (kcalPerGramP < 7 && protein >= 12) {
        fitBadge = 'Lean fit'
      } else if (protein >= 18) {
        fitBadge = 'High protein'
      } else if (calories <= 150) {
        fitBadge = 'Light bite'
      } else {
        fitBadge = 'Fits budget'
      }
    }

    const varietyBonus = loggedFoodKeys && !loggedFoodKeys.has(getFoodKey(food)) ? 10 : 0
    score += varietyBonus

    return {
      suggestion: {
        food,
        suggestedCount,
        protein,
        calories,
        carbs,
        fitBadge,
        closesProteinPct
      },
      score
    }
  })

  const suggestions = scored
    .sort((a, b) => b.score - a.score || b.suggestion.protein - a.suggestion.protein)
    .slice(0, limit)
    .map((entry) => entry.suggestion)

  return {
    status,
    headline,
    remaining,
    suggestions
  }
}
