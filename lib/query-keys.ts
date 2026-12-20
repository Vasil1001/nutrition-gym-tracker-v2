export const queryKeys = {
  foods: (userId?: string) => ['foods', userId] as const,
  foodSummaries: (userId?: string) => ['food_summaries', userId] as const,
  userTargets: (userId?: string) => ['user_targets', userId] as const,
  meals: (userId?: string) => ['meals', userId] as const
}
