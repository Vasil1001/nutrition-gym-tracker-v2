import { format, isSameDay, subDays } from 'date-fns'
import { getFoodKey, roundPortionCount } from '@/lib/portion-utils'
import type { Food, FoodItem, FoodSummary } from '@/lib/types'

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const NAIVE_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/

/**
 * Safely parses a FoodSummary date string across PostgreSQL `timestamptz`,
 * `timestamp without time zone` (which strips trailing `Z`), and `date` columns.
 */
export function parseSummaryDate(value: string | Date): Date {
  if (value instanceof Date) return value
  const trimmed = value.trim()

  if (DATE_ONLY_PATTERN.test(trimmed)) {
    const [year, month, day] = trimmed.split('-').map(Number)
    return new Date(year, month - 1, day, 12, 0, 0, 0)
  }

  if (NAIVE_TIMESTAMP_PATTERN.test(trimmed)) {
    return new Date(`${trimmed.replace(' ', 'T')}Z`)
  }

  return new Date(trimmed)
}

export function isSameSummaryDay(dateA: string | Date, dateB: string | Date): boolean {
  return isSameDay(parseSummaryDate(dateA), parseSummaryDate(dateB))
}

export function getSummaryDayKey(value: string | Date): string {
  const parsed = parseSummaryDate(value)
  return Number.isNaN(parsed.getTime()) ? String(value) : format(parsed, 'yyyy-MM-dd')
}

export interface SameDayConsolidation {
  merged: FoodSummary
  duplicateIds: string[]
}

/**
 * Collapses any duplicate summaries that fall on the same local calendar day
 * into a single canonical summary (newest row ID) with merged foods and totals.
 */
export function consolidateSameDaySummaries(summaries: FoodSummary[]): {
  consolidated: FoodSummary[]
  merges: SameDayConsolidation[]
} {
  const sorted = [...summaries].sort(
    (a, b) => parseSummaryDate(b.date).getTime() - parseSummaryDate(a.date).getTime()
  )

  const groups = new Map<string, FoodSummary[]>()
  for (const summary of sorted) {
    const dayKey = getSummaryDayKey(summary.date)
    const bucket = groups.get(dayKey)
    if (bucket) {
      bucket.push(summary)
    } else {
      groups.set(dayKey, [summary])
    }
  }

  const consolidated: FoodSummary[] = []
  const merges: SameDayConsolidation[] = []

  for (const bucket of Array.from(groups.values())) {
    if (bucket.length === 1) {
      consolidated.push(bucket[0])
      continue
    }

    // bucket[0] is newest; merge oldest -> newest so latest food naming wins
    const [primary, ...duplicates] = bucket
    let combinedFoods: FoodItem[] = []
    for (let i = bucket.length - 1; i >= 0; i -= 1) {
      combinedFoods = mergeFoodItems(combinedFoods, bucket[i].foods || [])
    }

    const totals = summarizeItems(combinedFoods)
    const merged: FoodSummary = {
      ...primary,
      ...totals,
      foods: combinedFoods
    }

    consolidated.push(merged)
    merges.push({
      merged,
      duplicateIds: duplicates.map((item) => item.id)
    })
  }

  return { consolidated, merges }
}

export function buildSelectedItems(foods: Food[], foodCounts: Record<string, number>): FoodItem[] {
  const foodByKey = new Map<string, Food>()
  for (const food of foods) {
    foodByKey.set(getFoodKey(food), food)
  }

  return Object.entries(foodCounts)
    .map(([key, rawCount]): FoodItem | null => {
      const count = roundPortionCount(rawCount)
      if (count <= 0) return null
      const food = foodByKey.get(key)
      if (!food) return null
      return {
        ...(food.id !== undefined ? { food_id: food.id } : {}),
        name: food.name,
        count,
        protein: Number((food.protein * count).toFixed(2)),
        calories: Number((food.calories * count).toFixed(2)),
        carbs: Number((food.carbs * count).toFixed(2))
      }
    })
    .filter((item): item is FoodItem => item !== null)
}

export function mergeFoodItems(existing: FoodItem[], incoming: FoodItem[]): FoodItem[] {
  const merged = existing.map((item) => ({ ...item }))

  for (const item of incoming) {
    const incomingCount = roundPortionCount(item.count)
    if (incomingCount <= 0) continue

    const matchIndex = merged.findIndex((prev) => {
      if (prev.food_id !== undefined && item.food_id !== undefined) {
        return prev.food_id === item.food_id
      }
      return prev.name === item.name
    })

    if (matchIndex >= 0) {
      const prev = merged[matchIndex]
      merged[matchIndex] = {
        ...prev,
        food_id: item.food_id ?? prev.food_id,
        name: item.name,
        count: roundPortionCount(prev.count + incomingCount),
        protein: Number((prev.protein + item.protein).toFixed(2)),
        calories: Number((prev.calories + item.calories).toFixed(2)),
        carbs: Number((prev.carbs + item.carbs).toFixed(2))
      }
    } else {
      merged.push({ ...item, count: incomingCount })
    }
  }

  return merged
}

export function summarizeItems(items: FoodItem[]) {
  return {
    totalProtein: Number(items.reduce((total, item) => total + item.protein, 0).toFixed(2)),
    totalCalories: Number(items.reduce((total, item) => total + item.calories, 0).toFixed(2)),
    totalCarbs: Number(items.reduce((total, item) => total + item.carbs, 0).toFixed(2))
  }
}

export function getTodayDateInputValue(referenceDate: Date = new Date()): string {
  return format(referenceDate, 'yyyy-MM-dd')
}

/**
 * Validates a `yyyy-MM-dd` date input value and prevents future dates by clamping
 * any invalid or future value back to today's local calendar date.
 */
export function clampSaveDateValue(
  dateValue?: string,
  referenceDate: Date = new Date()
): string {
  const todayKey = getTodayDateInputValue(referenceDate)
  if (!dateValue) return todayKey
  const trimmed = dateValue.trim()
  if (!DATE_ONLY_PATTERN.test(trimmed)) return todayKey

  const parsed = parseSummaryDate(trimmed)
  if (Number.isNaN(parsed.getTime()) || format(parsed, 'yyyy-MM-dd') !== trimmed) {
    return todayKey
  }

  return trimmed > todayKey ? todayKey : trimmed
}

export interface ResolvedSummaryTargetDate {
  dateKey: string
  iso: string
  isToday: boolean
  label: string
  shortLabel: string
}

/**
 * Resolves an optional Save Day target date (`yyyy-MM-dd` string or Date) into an ISO
 * timestamp suitable for `food_summaries.date`.
 * - Today preserves the exact current timestamp (`referenceDate.toISOString()`).
 * - Past dates resolve to local noon (`12:00:00`) so timezone offsets never shift the day.
 * - Future dates are clamped to Today.
 */
export function resolveSummaryTargetDate(
  targetDate?: string | Date,
  referenceDate: Date = new Date()
): ResolvedSummaryTargetDate {
  const todayKey = getTodayDateInputValue(referenceDate)

  let dateKey = todayKey
  if (targetDate instanceof Date) {
    const rawKey = Number.isNaN(targetDate.getTime())
      ? todayKey
      : format(targetDate, 'yyyy-MM-dd')
    dateKey = clampSaveDateValue(rawKey, referenceDate)
  } else if (typeof targetDate === 'string') {
    dateKey = clampSaveDateValue(targetDate, referenceDate)
  }

  if (dateKey === todayKey) {
    return {
      dateKey: todayKey,
      iso: referenceDate.toISOString(),
      isToday: true,
      label: 'Today',
      shortLabel: 'Today'
    }
  }

  const parsed = parseSummaryDate(dateKey)
  const yesterdayKey = format(subDays(referenceDate, 1), 'yyyy-MM-dd')
  const shortLabel = format(parsed, 'MMM d')

  return {
    dateKey,
    iso: parsed.toISOString(),
    isToday: false,
    label: dateKey === yesterdayKey ? 'Yesterday' : shortLabel,
    shortLabel
  }
}

export interface ResolvedSummaryEntries {
  matched: { foodKey: string; count: number }[]
  missingNames: string[]
}

/**
 * Maps a saved FoodSummary's logged items back to live food catalog keys
 * (by food_id first, then case-insensitive name fallback) for 1-click re-logging.
 */
export function resolveSummaryToFoodEntries(
  summary: FoodSummary,
  foods: Food[]
): ResolvedSummaryEntries {
  const byId = new Map<number, Food>()
  const byNameLower = new Map<string, Food>()

  for (const food of foods) {
    if (food.id !== undefined) byId.set(food.id, food)
    const lower = food.name.toLowerCase()
    if (!byNameLower.has(lower)) {
      byNameLower.set(lower, food)
    }
  }

  const matched: { foodKey: string; count: number }[] = []
  const missingNames: string[] = []

  for (const item of summary.foods || []) {
    const count = roundPortionCount(item.count)
    if (count <= 0) continue

    const food =
      (item.food_id !== undefined ? byId.get(item.food_id) : undefined) ??
      byNameLower.get(item.name.toLowerCase())

    if (food) {
      matched.push({ foodKey: getFoodKey(food), count })
    } else {
      missingNames.push(item.name)
    }
  }

  return { matched, missingNames }
}

/**
 * Appends a transient synthetic "live-today" summary when the user has unsaved
 * calories logged today and no saved summary exists for today yet.
 */
export function mergeLiveTodaySummary(
  summaries: FoodSummary[],
  totals: { calories: number; protein: number; carbs: number },
  referenceDate: Date = new Date()
): FoodSummary[] {
  if (totals.calories <= 0) return summaries
  const hasTodaySaved = summaries.some((summary) => isSameSummaryDay(summary.date, referenceDate))
  if (hasTodaySaved) return summaries

  return [
    ...summaries,
    {
      id: 'live-today',
      date: referenceDate.toISOString(),
      user_id: '',
      totalCalories: totals.calories,
      totalProtein: totals.protein,
      totalCarbs: totals.carbs,
      foods: []
    }
  ]
}
