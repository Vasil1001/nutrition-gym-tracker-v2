import { MACRO_COLORS } from '@/lib/macro-colors'
import { formatMacro } from '@/lib/nutrition-totals'
import { cn } from '@/lib/utils'

interface MacroBarGridProps {
  calories: number
  protein: number
  carbs: number
  benchmarks: {
    calories: number
    protein: number
    carbs: number
  }
  activeSortMetric?: 'calories' | 'protein' | 'carbs' | null
  gapClassName?: string
  dimZeroGrams?: boolean
}

export function MacroBarGrid({
  calories,
  protein,
  carbs,
  benchmarks,
  activeSortMetric = null,
  gapClassName = 'gap-2.5',
  dimZeroGrams = false
}: MacroBarGridProps) {
  const cols = [
    {
      key: 'calories' as const,
      label: 'Calories',
      value: `${Math.round(calories)}`,
      fill: Math.min(100, (calories / benchmarks.calories) * 100),
      color: MACRO_COLORS.calories
    },
    {
      key: 'protein' as const,
      label: 'Protein',
      value: `${formatMacro(protein)}g`,
      fill: Math.min(100, (protein / benchmarks.protein) * 100),
      color: MACRO_COLORS.protein
    },
    {
      key: 'carbs' as const,
      label: 'Carbs',
      value: `${formatMacro(carbs)}g`,
      fill: Math.min(100, (carbs / benchmarks.carbs) * 100),
      color: MACRO_COLORS.carbs
    }
  ]

  return (
    <div className={cn('grid grid-cols-3 text-left tabular-nums', gapClassName)}>
      {cols.map((col) => (
        <div key={col.key} className="min-w-0 space-y-1">
          <div
            className={cn(
              'text-sm font-semibold leading-tight',
              dimZeroGrams && col.value === '0g' ? 'text-muted-foreground/60' : 'text-foreground'
            )}>
            {col.value}
          </div>
          <div
            className={cn(
              'text-[11px] leading-tight',
              activeSortMetric === col.key
                ? 'font-semibold text-foreground'
                : 'text-muted-foreground'
            )}>
            {col.label}
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-black/10 dark:bg-surface-inset">
            <div
              className="h-full rounded-[2px] transition-all duration-300"
              style={{ width: `${col.fill.toFixed(0)}%`, backgroundColor: col.color }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
