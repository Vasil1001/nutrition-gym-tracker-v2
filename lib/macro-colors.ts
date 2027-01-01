export const MACRO_COLORS = {
  calories: '#FF9800',
  protein: '#2196F3',
  carbs: '#4CAF50',
  lime: '#84E83B'
} as const

export type MacroColorKey = keyof typeof MACRO_COLORS
