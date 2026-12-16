'use client'

import { useAuth } from '@/app/context/AuthContext'
import { LandingPage } from '@/app/components/landing/landing-page'
import { NutritionDashboard } from '@/app/components/dashboard/nutrition-dashboard'

export default function HomePage() {
  const { user } = useAuth()

  if (!user) {
    return <LandingPage />
  }

  return <NutritionDashboard />
}
