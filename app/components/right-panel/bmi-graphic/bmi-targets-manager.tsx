'use client'

import React, { useEffect, useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import TargetsModal, { TargetsFormValues } from './targets-modal'
import TargetsResults from './targets-results'
import { SavedTargets } from '@/lib/types'
import {
  CalculatedNutritionTargets,
  calculateNutritionTargets,
  convertToImperial,
  convertToMetric
} from '@/lib/nutrition-targets'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'

interface BMITargetsManagerProps {
  savedTargets: SavedTargets
  onSaveTargets: (targets: SavedTargets) => void
}

function BMITargetsManager({ savedTargets, onSaveTargets }: BMITargetsManagerProps) {
  const isTargetsModalOpen = useTargetsModalStore((state) => state.isOpen)
  const setTargetsModalOpen = useTargetsModalStore((state) => state.setOpen)
  const triggerDismissFlight = useTargetsModalStore((state) => state.triggerDismissFlight)

  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<Partial<TargetsFormValues>>({
    unitSystem: 'metric'
  })
  const [calculatedResults, setCalculatedResults] = useState<CalculatedNutritionTargets | null>(
    null
  )

  // Sync height/weight inputs from Supabase-backed savedTargets when modals are closed
  useEffect(() => {
    if (isTargetsModalOpen || isResultsModalOpen) return
    setFormValues({
      unitSystem: 'metric',
      heightCm: savedTargets.heightCm,
      weightKg: savedTargets.weightKg
    })
  }, [savedTargets.heightCm, savedTargets.weightKg, isTargetsModalOpen, isResultsModalOpen])

  const handleInputModalOpenChange = (open: boolean) => {
    setTargetsModalOpen(open)
    if (!open) {
      if (!savedTargets.bmi) triggerDismissFlight()
      setFormValues({
        unitSystem: 'metric',
        heightCm: savedTargets.heightCm,
        weightKg: savedTargets.weightKg
      })
    }
  }

  const handleTargetsSubmit = (data: TargetsFormValues) => {
    const { weightKg, heightCm } = convertToMetric(data.weight, data.height, data.unitSystem)
    const { weightLbs, heightInches } = convertToImperial(weightKg, heightCm)

    const calculated = calculateNutritionTargets({
      sex: data.sex,
      weightKg,
      heightCm,
      age: data.age,
      activityLevel: data.activityLevel,
      fitnessGoal: data.fitnessGoal
    })

    setFormValues({
      ...data,
      weightKg,
      heightCm,
      weightLbs,
      heightInches
    })
    setCalculatedResults(calculated)
    setTargetsModalOpen(false)
    setIsResultsModalOpen(true)
  }

  const handleStartOver = () => {
    setIsResultsModalOpen(false)
    setTargetsModalOpen(true)
  }

  const handleDiscardResults = () => {
    if (!savedTargets.bmi) triggerDismissFlight()
    setCalculatedResults(null)
    setIsResultsModalOpen(false)
    setFormValues({
      unitSystem: 'metric',
      heightCm: savedTargets.heightCm,
      weightKg: savedTargets.weightKg
    })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setTargetsModalOpen(true)}
        className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-black/5 bg-white/80 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:border-black/15 hover:bg-white dark:border-transparent dark:bg-[#19191f] dark:hover:border-white/15 dark:hover:bg-[#111116] sm:px-2.5 sm:py-1.5">
        <SlidersHorizontal className="h-3.5 w-3.5 text-muted-foreground transition-colors group-hover:text-foreground" />
        {savedTargets.bmi ? 'Edit' : 'Set Targets'}
      </button>

      <TargetsModal
        isOpen={isTargetsModalOpen}
        onOpenChange={handleInputModalOpenChange}
        onSubmit={handleTargetsSubmit}
        initialValues={formValues}
      />

      {calculatedResults && (
        <TargetsResults
          isOpen={isResultsModalOpen}
          onOpenChange={setIsResultsModalOpen}
          results={calculatedResults}
          onSaveTargets={onSaveTargets}
          onStartOver={handleStartOver}
          onDiscard={handleDiscardResults}
        />
      )}
    </>
  )
}

export default BMITargetsManager
