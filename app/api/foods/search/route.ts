import { NextRequest, NextResponse } from 'next/server'
import {
  FoodSearchQuerySchema,
  FoodSearchResponse,
  mergeAndRankSearchResults,
  NormalizedFoodResult,
  normalizeOffFood,
  normalizeUsdaFood,
  OffSearchPayloadSchema,
  UsdaSearchPayloadSchema
} from '@/lib/food-search-types'

const USDA_SEARCH_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search'
const OFF_SEARCH_URL = 'https://world.openfoodfacts.org/cgi/search.pl'
const UPSTREAM_TIMEOUT_MS = 5000
const OFF_USER_AGENT =
  'GramNutritionTracker/1.0 (+https://github.com/Vasil1001/nutrition-gym-tracker-v2)'

async function fetchUsdaFoods(query: string): Promise<NormalizedFoodResult[]> {
  const apiKey = process.env.USDA_FDC_API_KEY?.trim() || 'DEMO_KEY'
  const url = new URL(USDA_SEARCH_URL)
  url.searchParams.set('api_key', apiKey)
  url.searchParams.set('query', query)
  url.searchParams.set('pageSize', '10')
  url.searchParams.set('dataType', 'Foundation,SR Legacy')

  const res = await fetch(url.toString(), {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  })

  if (!res.ok) {
    throw new Error(`USDA upstream error: ${res.status}`)
  }

  const json: unknown = await res.json()
  const parsed = UsdaSearchPayloadSchema.safeParse(json)
  if (!parsed.success) {
    throw new Error('USDA response schema mismatch')
  }

  const results: NormalizedFoodResult[] = []
  for (const raw of parsed.data.foods) {
    const normalized = normalizeUsdaFood(raw)
    if (normalized) results.push(normalized)
  }
  return results
}

async function fetchOffFoods(query: string): Promise<NormalizedFoodResult[]> {
  const url = new URL(OFF_SEARCH_URL)
  url.searchParams.set('search_terms', query)
  url.searchParams.set('search_simple', '1')
  url.searchParams.set('action', 'process')
  url.searchParams.set('json', '1')
  url.searchParams.set('page_size', '12')
  url.searchParams.set(
    'fields',
    'code,product_name,brands,serving_size,serving_quantity,nutriments'
  )

  const res = await fetch(url.toString(), {
    headers: {
      Accept: 'application/json',
      'User-Agent': OFF_USER_AGENT
    },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS)
  })

  if (!res.ok) {
    throw new Error(`Open Food Facts upstream error: ${res.status}`)
  }

  const json: unknown = await res.json()
  const parsed = OffSearchPayloadSchema.safeParse(json)
  if (!parsed.success) {
    throw new Error('Open Food Facts response schema mismatch')
  }

  const results: NormalizedFoodResult[] = []
  for (const raw of parsed.data.products) {
    const normalized = normalizeOffFood(raw)
    if (normalized) results.push(normalized)
  }
  return results
}

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get('q') ?? ''
  const parsedQuery = FoodSearchQuerySchema.safeParse(rawQuery)

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: parsedQuery.error.issues[0]?.message ?? 'Invalid query' },
      { status: 400 }
    )
  }

  const query = parsedQuery.data
  const [usdaSettlement, offSettlement] = await Promise.allSettled([
    fetchUsdaFoods(query),
    fetchOffFoods(query)
  ])

  const usdaOk = usdaSettlement.status === 'fulfilled'
  const offOk = offSettlement.status === 'fulfilled'

  const usdaResults = usdaOk ? usdaSettlement.value : []
  const offResults = offOk ? offSettlement.value : []

  const payload: FoodSearchResponse = {
    results: mergeAndRankSearchResults(usdaResults, offResults, query),
    sources: {
      usda: usdaOk ? 'ok' : 'degraded',
      off: offOk ? 'ok' : 'degraded'
    }
  }

  const cacheHeader =
    usdaOk && offOk
      ? 'public, s-maxage=3600, stale-while-revalidate=86400'
      : 'public, s-maxage=120, stale-while-revalidate=300'

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': cacheHeader
    }
  })
}

