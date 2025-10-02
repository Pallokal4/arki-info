export interface WeatherData {
  temperature: number
  condition: string
  description: string
  humidity: number
  windSpeed: number
  icon: string
  feelsLike: number
}

export interface ClothingItem {
  id: string
  itemName: string
  category: string
  size: string
  color?: string
  minTemp?: number
  maxTemp?: number
  weatherConditions: string[]
  childName: string
  imageUrl?: string
  tags: string[]
}

export interface DaycareNewsItem {
  id: string
  title: string
  content: string
  publishedAt: Date
  sourceUrl?: string
}

export interface ClothingSuggestion {
  items: ClothingItem[]
  reason: string
}
