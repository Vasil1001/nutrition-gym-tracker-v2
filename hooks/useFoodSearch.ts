import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { FoodSearchResponse, FoodSearchResponseSchema } from '@/lib/food-search-types'

async function fetchFoodSearch(
  query: string,
  page: number,
  signal?: AbortSignal
): Promise<FoodSearchResponse> {
  const res = await fetch(
    `/api/foods/search?q=${encodeURIComponent(query)}&page=${encodeURIComponent(String(page))}`,
    {
      signal
    }
  )

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null
    throw new Error(body?.error ?? 'Food search is temporarily unavailable')
  }

  const json: unknown = await res.json()
  const parsed = FoodSearchResponseSchema.safeParse(json)
  if (!parsed.success) {
    throw new Error('Unexpected response from food search')
  }
  return parsed.data
}

export function useFoodSearch(rawQuery: string, page = 1, debounceMs = 280) {
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const trimmed = rawQuery.trim()
    if (trimmed.length < 2) {
      setDebouncedQuery('')
      return
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(trimmed)
    }, debounceMs)
    return () => window.clearTimeout(timer)
  }, [rawQuery, debounceMs])

  const query = useQuery({
    queryKey: ['food-search', debouncedQuery.toLowerCase(), page],
    queryFn: ({ signal }) => fetchFoodSearch(debouncedQuery, page, signal),
    enabled: debouncedQuery.length >= 2,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: false
  })

  return {
    ...query,
    debouncedQuery,
    isDebouncing: rawQuery.trim().length >= 2 && rawQuery.trim() !== debouncedQuery
  }
}

