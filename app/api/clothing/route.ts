import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const childName = searchParams.get('childName')
    const category = searchParams.get('category')

    const clothing = await prisma.clothing.findMany({
      where: {
        ...(childName && { childName }),
        ...(category && { category }),
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(clothing)
  } catch (error) {
    console.error('Clothing fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch clothing items' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const clothing = await prisma.clothing.create({
      data: {
        itemName: body.itemName,
        category: body.category,
        size: body.size,
        color: body.color,
        minTemp: body.minTemp,
        maxTemp: body.maxTemp,
        weatherConditions: body.weatherConditions,
        childName: body.childName,
        imageUrl: body.imageUrl,
        tags: body.tags || [],
      },
    })

    return NextResponse.json(clothing, { status: 201 })
  } catch (error) {
    console.error('Clothing creation error:', error)
    return NextResponse.json(
      { error: 'Failed to create clothing item' },
      { status: 500 }
    )
  }
}
