import { NextResponse } from 'next/server'
import type { WeatherData } from '@/app/types'

export async function GET() {
  try {
    const apiKey = process.env.OPENWEATHER_API_KEY
    const lat = process.env.WEATHER_LOCATION_LAT
    const lon = process.env.WEATHER_LOCATION_LON

    if (!apiKey || !lat || !lon) {
      return NextResponse.json(
        { error: 'Weather API configuration missing' },
        { status: 500 }
      )
    }

    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    )

    if (!response.ok) {
      throw new Error('Weather API request failed')
    }

    const data = await response.json()

    const weatherData: WeatherData = {
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].main,
      description: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      icon: data.weather[0].icon,
      feelsLike: Math.round(data.main.feels_like),
    }

    return NextResponse.json(weatherData)
  } catch (error) {
    console.error('Weather API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch weather data' },
      { status: 500 }
    )
  }
}
