import { format, isSameMonth, isSameYear, startOfWeek, subWeeks } from 'date-fns'
import { parseSummaryDate } from '@/lib/food-summary-utils'
import type { FoodSummary } from '@/lib/types'

export interface HistoryGroup {
  id: string
  label: string
  dateRangeLabel: string | null
  summaries: FoodSummary[]
  defaultExpanded: boolean
  isPastMonth: boolean
  loggedDays: number
  hitDays: number
  avgProtein: number
  avgCalories: number
}

interface RawBucket {
  id: string
  label: string
  isPastMonth: boolean
  summaries: FoodSummary[]
}

function formatRangeLabel(summaries: FoodSummary[]): string | null {
  if (summaries.length === 0) return null
  const newest = parseSummaryDate(summaries[0].date)
  const oldest = parseSummaryDate(summaries[summaries.length - 1].date)
  const newestStr = format(newest, 'MMM d')
  const oldestStr = format(oldest, 'MMM d')
  return oldestStr === newestStr ? newestStr : `${oldestStr} – ${newestStr}`
}

/**
 * Groups saved FoodSummary entries using a hybrid recency + monthly cadence:
 * 1. THIS WEEK (Mon–Sun)
 * 2. LAST WEEK (prior Mon–Sun)
 * 3. EARLIER IN <MONTH> (remaining days in current month)
 * 4. Calendar months for older entries (collapsed by default unless it is the first group)
 */
export function groupHistorySummaries(
  summaries: FoodSummary[],
  proteinTarget: number,
  referenceDate: Date = new Date()
): HistoryGroup[] {
  if (summaries.length === 0) return []

  const validEntries = summaries
    .map((summary) => ({ summary, date: parseSummaryDate(summary.date) }))
    .filter((entry) => !Number.isNaN(entry.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime())

  if (validEntries.length === 0) return []

  const thisWeekStart = startOfWeek(referenceDate, { weekStartsOn: 1 })
  const lastWeekStart = subWeeks(thisWeekStart, 1)

  const buckets = new Map<string, RawBucket>()

  const pushToBucket = (
    id: string,
    label: string,
    isPastMonth: boolean,
    summary: FoodSummary
  ) => {
    const existing = buckets.get(id)
    if (existing) {
      existing.summaries.push(summary)
    } else {
      buckets.set(id, { id, label, isPastMonth, summaries: [summary] })
    }
  }

  for (const { summary, date } of validEntries) {
    const time = date.getTime()

    if (time >= thisWeekStart.getTime()) {
      pushToBucket('this-week', 'THIS WEEK', false, summary)
    } else if (time >= lastWeekStart.getTime()) {
      pushToBucket('last-week', 'LAST WEEK', false, summary)
    } else if (isSameMonth(date, referenceDate) && isSameYear(date, referenceDate)) {
      const monthName = format(referenceDate, 'MMMM').toUpperCase()
      pushToBucket('earlier-this-month', `EARLIER IN ${monthName}`, false, summary)
    } else {
      const monthKey = `month-${format(date, 'yyyy-MM')}`
      const monthLabel = format(date, 'MMMM yyyy').toUpperCase()
      pushToBucket(monthKey, monthLabel, true, summary)
    }
  }

  return Array.from(buckets.values()).map((bucket, idx) => {
    const loggedDays = bucket.summaries.length
    const hitDays =
      proteinTarget > 0
        ? bucket.summaries.filter((s) => s.totalProtein >= proteinTarget).length
        : 0
    const avgProtein = Math.round(
      bucket.summaries.reduce((acc, s) => acc + Number(s.totalProtein || 0), 0) / loggedDays
    )
    const avgCalories = Math.round(
      bucket.summaries.reduce((acc, s) => acc + Number(s.totalCalories || 0), 0) / loggedDays
    )

    return {
      id: bucket.id,
      label: bucket.label,
      dateRangeLabel: bucket.isPastMonth ? null : formatRangeLabel(bucket.summaries),
      summaries: bucket.summaries,
      defaultExpanded: !bucket.isPastMonth || idx === 0,
      isPastMonth: bucket.isPastMonth,
      loggedDays,
      hitDays,
      avgProtein,
      avgCalories
    }
  })
}
