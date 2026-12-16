import React, { useEffect, useRef, useState } from 'react'

interface ProgressRingsProps {
  calories: { current: number; target: number }
  protein: { current: number; target: number }
  carbs: { current: number; target: number }
  showLabels?: boolean
  animateFromZero?: boolean
}

function useAnimatedValue(target: number, animateFromZero = false, duration = 650) {
  const initialValue = animateFromZero ? 0 : target
  const [displayValue, setDisplayValue] = useState(initialValue)
  const currentRef = useRef(initialValue)

  useEffect(() => {
    const startValue = currentRef.current
    if (startValue === target) return

    let frameId = 0
    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      const nextValue = startValue + (target - startValue) * eased

      currentRef.current = nextValue
      setDisplayValue(nextValue)

      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      } else {
        currentRef.current = target
        setDisplayValue(target)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, duration])

  return displayValue
}

export const ProgressRings: React.FC<ProgressRingsProps> = ({
  calories,
  protein,
  carbs,
  showLabels = true,
  animateFromZero = false
}) => {
  const animatedCalories = useAnimatedValue(calories.current, animateFromZero)
  const animatedProtein = useAnimatedValue(protein.current, animateFromZero)
  const animatedCarbs = useAnimatedValue(carbs.current, animateFromZero)

  const rings = [
    {
      current: animatedCalories,
      target: calories.target,
      color: '#FF9800',
      mutedColor: 'rgba(255, 152, 0, 0.2)',
      radius: 36
    },
    {
      current: animatedProtein,
      target: protein.target,
      color: '#2196F3',
      mutedColor: 'rgba(33, 150, 243, 0.2)',
      radius: 27
    },
    {
      current: animatedCarbs,
      target: carbs.target,
      color: '#4CAF50',
      mutedColor: 'rgba(76, 175, 80, 0.2)',
      radius: 18
    }
  ]

  const circleProps = (current: number, target: number, radius: number) => {
    const percentage = target > 0 ? Math.min(100, (current / target) * 100) : 0
    const circumference = 2 * Math.PI * radius
    const offset = circumference * (1 - percentage / 100)
    return { circumference, offset }
  }

  return (
    <div className="flex flex-row items-center justify-center gap-4 sm:flex-col sm:gap-1.5">
      <svg className="h-20 w-20" viewBox="0 0 100 100">
        {rings.map((ring, i) => {
          const { circumference, offset } = circleProps(ring.current, ring.target, ring.radius)
          return (
            <React.Fragment key={i}>
              {/* Background circle (muted) */}
              <circle
                cx="50"
                cy="50"
                r={ring.radius}
                stroke={ring.mutedColor}
                strokeWidth="5"
                fill="none"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
              {/* Progress circle */}
              <circle
                cx="50"
                cy="50"
                r={ring.radius}
                stroke={ring.color}
                strokeWidth="5"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                strokeLinecap="round"
                style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
              />
            </React.Fragment>
          )
        })}
      </svg>
      {showLabels && (
        <div className="flex flex-col items-start justify-center gap-0.5 sm:items-center">
          <div className="flex items-start gap-1 text-xs" style={{ color: '#FF9800' }}>
            <span>{Math.round(animatedCalories)}c</span>
            <span className="xs:hidden">{calories.current >= calories.target ? 'cal' : ''}</span>
            <span className="hidden xs:inline">
              {calories.current >= calories.target ? 'cal' : `/ ${calories.target}cal`}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: '#2196F3' }}>
            <span>{Number(animatedProtein).toFixed(1)}g</span>
            <span className="xs:hidden">{protein.current >= protein.target ? '' : ''}</span>
            <span className="hidden xs:inline">
              {protein.current >= protein.target ? '' : `/ ${protein.target}g`}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs" style={{ color: '#4CAF50' }}>
            <span>{Math.round(animatedCarbs)}ca</span>
            <span className="xs:hidden">{carbs.current >= carbs.target ? 'Carbs' : ''}</span>
            <span className="hidden xs:inline">
              {carbs.current >= carbs.target ? 'Carbs' : `/ ${carbs.target}carb`}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
