import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const temperature = parseFloat(searchParams.get('temperature') || '20')
    const condition = searchParams.get('condition') || 'clear'
    const childName = searchParams.get('childName')

    // Map weather conditions to our database format
    const weatherConditionMap: Record<string, string> = {
      Clear: 'sunny',
      Clouds: 'cloudy',
      Rain: 'rainy',
      Drizzle: 'rainy',
      Snow: 'snowy',
      Thunderstorm: 'rainy',
      Mist: 'cloudy',
      Fog: 'cloudy',
    }

    const mappedCondition = weatherConditionMap[condition] || 'sunny'

    const clothing = await prisma.clothing.findMany({
      where: {
        ...(childName && { childName }),
        OR: [
          {
            AND: [
              { minTemp: { lte: temperature } },
              { maxTemp: { gte: temperature } },
            ],
          },
          {
            AND: [{ minTemp: null }, { maxTemp: null }],
          },
        ],
      },
    })

    // Filter by weather conditions
    const suggestions = clothing.filter((item) => {
      if (item.weatherConditions.length === 0) return true
      return item.weatherConditions.includes(mappedCondition)
    })

    // Group by category for complete outfit
    const groupedByCategory = suggestions.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = []
      }
      acc[item.category].push(item)
      return acc
    }, {} as Record<string, typeof suggestions>)

    return NextResponse.json({
      suggestions: groupedByCategory,
      temperature,
      condition: mappedCondition,
    })
  } catch (error) {
    console.error('Clothing suggestions error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clothing suggestions' },
      { status: 500 }
    )
  }
}
