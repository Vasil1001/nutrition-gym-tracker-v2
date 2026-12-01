import { useState, useEffect, useRef } from 'react'

export const useLocalStorageFoodCounts = () => {
  const [foodCounts, setFoodCounts] = useState<{ [key: string]: number }>({})
  const hasHydratedRef = useRef(false)

  useEffect(() => {
    try {
      const savedFoodCounts = localStorage.getItem('foodCounts')
      if (savedFoodCounts) {
        setFoodCounts(JSON.parse(savedFoodCounts))
      }
    } catch (error) {
      console.error('Error reading foodCounts from localStorage:', error)
    } finally {
      hasHydratedRef.current = true
    }
  }, [])

  useEffect(() => {
    if (!hasHydratedRef.current) return
    try {
      localStorage.setItem('foodCounts', JSON.stringify(foodCounts))
    } catch (error) {
      console.error('Error saving foodCounts to localStorage:', error)
    }
  }, [foodCounts])

  return { foodCounts, setFoodCounts }
}
