'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/app/context/AuthContext'
import { useUserTargets } from '@/hooks/useUserTargets'
import {
  CalculatedNutritionTargets,
  calculateNutritionTargets,
  convertToImperial,
  convertToMetric
} from '@/lib/nutrition-targets'
import { useTargetsModalStore } from '@/store/useTargetsModalStore'
import TargetsModal, { TargetsFormValues } from './targets-modal'
import TargetsResults from './targets-results'

export function TargetsModalHost() {
  const { session } = useAuth()
  const { targets: savedTargets, updateTargets } = useUserTargets(session)
  const isTargetsModalOpen = useTargetsModalStore((state) => state.isOpen)
  const setTargetsModalOpen = useTargetsModalStore((state) => state.setOpen)

  const [isResultsModalOpen, setIsResultsModalOpen] = useState(false)
  const [formValues, setFormValues] = useState<Partial<TargetsFormValues>>({
    unitSystem: 'metric'
  })
  const [calculatedResults, setCalculatedResults] = useState<CalculatedNutritionTargets | null>(
    null
  )

  useEffect(() => {
    if (isTargetsModalOpen || isResultsModalOpen) return
    setFormValues({
      unitSystem: 'metric',
      heightCm: savedTargets.heightCm,
      weightKg: savedTargets.weightKg
    })
  }, [savedTargets.heightCm, savedTargets.weightKg, isTargetsModalOpen, isResultsModalOpen])

  if (!session) return null

  const handleInputModalOpenChange = (open: boolean) => {
    setTargetsModalOpen(open)
    if (!open) {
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
          onSaveTargets={updateTargets}
          onStartOver={handleStartOver}
          onDiscard={handleDiscardResults}
        />
      )}
    </>
  )
}
