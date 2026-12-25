import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/foods/search/route'

describe('GET /api/foods/search', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rejects queries shorter than 2 characters with 400', async () => {
    const req = new NextRequest('http://localhost:3000/api/foods/search?q=a')
    const res = await GET(req)
    expect(res.status).toBe(400)
  })

  it('merges USDA and Open Food Facts results and sets edge cache headers', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const hostname = new URL(String(input)).hostname
      if (hostname === 'api.nal.usda.gov') {
        return new Response(
          JSON.stringify({
            foods: [
              {
                fdcId: 101,
                description: 'Bananas, raw',
                foodNutrients: [
                  { nutrientNumber: '208', unitName: 'KCAL', value: 89 },
                  { nutrientNumber: '203', unitName: 'G', value: 1.1 },
                  { nutrientNumber: '205', unitName: 'G', value: 22.8 }
                ],
                foodMeasures: [{ disseminationText: '1 medium', gramWeight: 118 }]
              }
            ]
          }),
          { status: 200 }
        )
      }
      return new Response(
        JSON.stringify({
          products: [
            {
              code: '9001',
              product_name: 'Banana Protein Shake',
              brands: 'Fairlife',
              serving_quantity: 240,
              serving_size: '1 bottle (240ml)',
              nutriments: {
                'energy-kcal_100g': 62,
                proteins_100g: 12.5,
                carbohydrates_100g: 1.5
              }
            }
          ]
        }),
        { status: 200 }
      )
    })

    const req = new NextRequest('http://localhost:3000/api/foods/search?q=banana')
    const res = await GET(req)

    expect(res.status).toBe(200)
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=3600')

    const body = await res.json()
    expect(body.sources).toEqual({ usda: 'ok', off: 'ok' })
    expect(body.results).toHaveLength(2)
    expect(body.results[0].source).toBe('usda')
  })

  it('degrades gracefully when one upstream fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const hostname = new URL(String(input)).hostname
      if (hostname === 'api.nal.usda.gov') {
        return new Response('Rate limited', { status: 429 })
      }
      return new Response(
        JSON.stringify({
          products: [
            {
              code: '555',
              product_name: 'Greek Yogurt',
              brands: 'Chobani',
              nutriments: {
                'energy-kcal_100g': 59,
                proteins_100g: 10,
                carbohydrates_100g: 3.6
              }
            }
          ]
        }),
        { status: 200 }
      )
    })

    const req = new NextRequest('http://localhost:3000/api/foods/search?q=yogurt')
    const res = await GET(req)

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.sources).toEqual({ usda: 'degraded', off: 'ok' })
    expect(body.results).toHaveLength(1)
    expect(body.results[0].name).toBe('Greek Yogurt')
    expect(body.page).toBe(1)
    expect(body.hasMore).toBe(false)
  })

  it('forwards page query parameter to USDA and Open Food Facts', async () => {
    const requestedUrls: string[] = []
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      requestedUrls.push(url)
      return new Response(JSON.stringify({ foods: [], products: [] }), { status: 200 })
    })

    const req = new NextRequest('http://localhost:3000/api/foods/search?q=yogurt&page=2')
    const res = await GET(req)

    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.page).toBe(2)
    expect(requestedUrls.some((u) => new URL(u).searchParams.get('pageNumber') === '2')).toBe(true)
    expect(requestedUrls.some((u) => new URL(u).searchParams.get('page') === '2')).toBe(true)
  })
})

