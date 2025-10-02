import { NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import * as cheerio from 'cheerio'

export async function GET() {
  try {
    // Fetch from database (cached news)
    const news = await prisma.daycareNews.findMany({
      orderBy: {
        publishedAt: 'desc',
      },
      take: 10,
    })

    return NextResponse.json(news)
  } catch (error) {
    console.error('Daycare news fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch daycare news' },
      { status: 500 }
    )
  }
}

// Manual scrape endpoint (call this periodically via cron or manually)
export async function POST() {
  try {
    const daycareUrl = process.env.DAYCARE_URL

    if (!daycareUrl) {
      return NextResponse.json(
        { error: 'DAYCARE_URL not configured' },
        { status: 500 }
      )
    }

    // Fetch the daycare website
    const response = await fetch(daycareUrl)
    const html = await response.text()
    const $ = cheerio.load(html)

    // TODO: Customize these selectors based on your daycare's website structure
    // This is a generic example - you'll need to inspect the actual HTML
    const newsItems: Array<{
      title: string
      content: string
      publishedAt: Date
      sourceUrl?: string
    }> = []

    $('.news-item').each((_, element) => {
      const title = $(element).find('.news-title').text().trim()
      const content = $(element).find('.news-content').text().trim()
      const dateStr = $(element).find('.news-date').text().trim()
      const link = $(element).find('a').attr('href')

      if (title && content) {
        newsItems.push({
          title,
          content,
          publishedAt: dateStr ? new Date(dateStr) : new Date(),
          sourceUrl: link ? new URL(link, daycareUrl).toString() : undefined,
        })
      }
    })

    // Store in database
    for (const item of newsItems) {
      await prisma.daycareNews.upsert({
        where: {
          id: `${item.title}-${item.publishedAt.toISOString()}`,
        },
        create: {
          id: `${item.title}-${item.publishedAt.toISOString()}`,
          ...item,
        },
        update: item,
      })
    }

    return NextResponse.json({
      message: `Successfully scraped ${newsItems.length} news items`,
      items: newsItems.length,
    })
  } catch (error) {
    console.error('Daycare scraping error:', error)
    return NextResponse.json(
      { error: 'Failed to scrape daycare news' },
      { status: 500 }
    )
  }
}
