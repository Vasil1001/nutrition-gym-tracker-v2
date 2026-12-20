import type { Food } from '@/lib/types'

export type SortOption =
  | 'default'
  | 'name-asc'
  | 'name-desc'
  | 'protein-desc'
  | 'protein-asc'
  | 'cal-asc'
  | 'cal-desc'
  | 'carbs-desc'
  | 'carbs-asc'

export const SORT_OPTIONS: {
  value: SortOption
  label: string
  description: string
  dotColor?: string
}[] = [
  { value: 'default', label: 'Default', description: 'Saved list order' },
  { value: 'name-asc', label: 'Name (A–Z)', description: 'Alphabetical order' },
  { value: 'name-desc', label: 'Name (Z–A)', description: 'Reverse alphabetical' },
  { value: 'protein-desc', label: 'High Protein', description: 'Most protein per serving', dotColor: '#2196F3' },
  { value: 'protein-asc', label: 'Low Protein', description: 'Least protein per serving', dotColor: '#2196F3' },
  { value: 'cal-asc', label: 'Low Cal', description: 'Fewest calories per serving', dotColor: '#FF9800' },
  { value: 'cal-desc', label: 'High Cal', description: 'Most calories per serving', dotColor: '#FF9800' },
  { value: 'carbs-desc', label: 'High Carbs', description: 'Most carbs per serving', dotColor: '#4CAF50' },
  { value: 'carbs-asc', label: 'Low Carb', description: 'Fewest carbs per serving', dotColor: '#4CAF50' }
]

export function getActiveSortMetric(sortBy: SortOption): 'protein' | 'calories' | 'carbs' | null {
  if (sortBy.startsWith('protein-')) return 'protein'
  if (sortBy.startsWith('cal-')) return 'calories'
  if (sortBy.startsWith('carbs-')) return 'carbs'
  return null
}

const COMPARATORS: Record<Exclude<SortOption, 'default'>, (a: Food, b: Food) => number> = {
  'name-asc': (a, b) => a.name.localeCompare(b.name),
  'name-desc': (a, b) => b.name.localeCompare(a.name),
  'protein-desc': (a, b) => b.protein - a.protein,
  'protein-asc': (a, b) => a.protein - b.protein,
  'cal-asc': (a, b) => a.calories - b.calories,
  'cal-desc': (a, b) => b.calories - a.calories,
  'carbs-desc': (a, b) => b.carbs - a.carbs,
  'carbs-asc': (a, b) => a.carbs - b.carbs
}

export function sortFoods(foods: Food[], sortBy: SortOption): Food[] {
  if (sortBy === 'default') return foods
  return [...foods].sort(COMPARATORS[sortBy])
}
