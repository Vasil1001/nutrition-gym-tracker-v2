import { describe, expect, it } from 'vitest'
import {
  calculateBmi,
  calculateBmiPosition,
  getBmiRangePositions,
  getBmiStatus
} from '@/lib/bmi-utils'

describe('bmi-utils', () => {
  it('calculates BMI from weight (kg) and height (cm)', () => {
    expect(calculateBmi(75, 180)).toBeCloseTo(23.15, 2)
    expect(calculateBmi(60, 165)).toBeCloseTo(22.04, 2)
  })

  it('classifies BMI status boundaries with valid hex colors', () => {
    expect(getBmiStatus(18.4)).toEqual({ status: 'Underweight', color: '#3b82f6' })
    expect(getBmiStatus(18.5)).toEqual({ status: 'Normal weight', color: '#22c55e' })
    expect(getBmiStatus(24.9)).toEqual({ status: 'Normal weight', color: '#22c55e' })
    expect(getBmiStatus(25)).toEqual({ status: 'Overweight', color: '#f97316' })
    expect(getBmiStatus(29.9)).toEqual({ status: 'Overweight', color: '#f97316' })
    expect(getBmiStatus(30)).toEqual({ status: 'Obese', color: '#ef4444' })
  })

  it('clamps BMI indicator position between 0 and 100', () => {
    expect(calculateBmiPosition(10)).toBe(0)
    expect(calculateBmiPosition(15)).toBe(0)
    expect(calculateBmiPosition(25)).toBe(50)
    expect(calculateBmiPosition(35)).toBe(100)
    expect(calculateBmiPosition(45)).toBe(100)
  })

  it('returns consistent segment boundary percentages', () => {
    expect(getBmiRangePositions()).toEqual({
      underweightMax: 17.5,
      normalMax: 50,
      overweightMax: 75
    })
  })
})
