'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type KpiDensity = 'compact' | 'large'
export type KpiMeterStyle = 'bar' | 'blocks'

interface DashboardPrefsState {
  kpiDensity: KpiDensity
  kpiMeter: KpiMeterStyle
  setKpiDensity: (kpiDensity: KpiDensity) => void
  setKpiMeter: (kpiMeter: KpiMeterStyle) => void
}

export const useDashboardPrefsStore = create<DashboardPrefsState>()(
  persist(
    (set) => ({
      kpiDensity: 'compact',
      kpiMeter: 'blocks',
      setKpiDensity: (kpiDensity) => set({ kpiDensity }),
      setKpiMeter: (kpiMeter) => set({ kpiMeter })
    }),
    {
      name: 'gram-dashboard-prefs',
      skipHydration: true
    }
  )
)
