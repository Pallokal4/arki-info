# Family Info Screen - Setup Guide

## Project Overview
A family information dashboard displaying:
- Real-time weather information
- Daycare news updates
- Smart clothing suggestions based on weather
- Searchable kids' clothing database

## Tech Stack
- **Framework**: Next.js 14+ with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: TailwindCSS
- **APIs**: OpenWeatherMap for weather data
- **Scraping**: Cheerio for daycare news

## Setup Instructions

### 1. Database Setup

**Option A: Local PostgreSQL (Self-hosted)**
```bash
# Install PostgreSQL (macOS)
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb family_info_screen

# Update .env with your connection string
DATABASE_URL="postgresql://localhost:5432/family_info_screen?schema=public"
```

**Option B: Docker**
```bash
# Run PostgreSQL in Docker
docker run --name family-postgres \
  -e POSTGRES_PASSWORD=mysecretpassword \
  -e POSTGRES_DB=family_info_screen \
  -p 5432:5432 \
  -d postgres:15

# Update .env
DATABASE_URL="postgresql://postgres:mysecretpassword@localhost:5432/family_info_screen?schema=public"
```

**Option C: Cloud (Vercel Postgres, Supabase, Railway)**
- Create a database on your preferred platform
- Copy the connection string to `.env`

### 2. Environment Configuration

Edit `.env` file:
```bash
# Get API key from: https://openweathermap.org/api
OPENWEATHER_API_KEY="your_api_key_here"

# Set your location coordinates
WEATHER_LOCATION_LAT="60.1699"  # Your latitude
WEATHER_LOCATION_LON="24.9384"  # Your longitude

# Your daycare website URL
DAYCARE_URL="https://your-daycare-website.com/news"
```

### 3. Database Migration

```bash
# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Optional: Open Prisma Studio to view/edit data
npx prisma studio
```

### 4. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000`

## API Endpoints

- `GET /api/weather` - Fetch current weather
- `GET /api/clothing` - List all clothing items
- `POST /api/clothing` - Add new clothing item
- `GET /api/clothing/suggestions?temperature=15&condition=Rain` - Get clothing suggestions
- `GET /api/daycare` - Fetch cached daycare news
- `POST /api/daycare` - Scrape and update daycare news

## Adding Clothing Items

Use Prisma Studio or create a form:
```bash
npx prisma studio
```

Or via API:
```bash
curl -X POST http://localhost:3000/api/clothing \
  -H "Content-Type: application/json" \
  -d '{
    "itemName": "Winter Jacket",
    "category": "jacket",
    "size": "110",
    "color": "blue",
    "minTemp": -10,
    "maxTemp": 5,
    "weatherConditions": ["snowy", "rainy"],
    "childName": "Emma",
    "tags": ["warm", "waterproof"]
  }'
```

## Daycare News Scraping

The daycare scraper needs customization based on your specific website. Edit:
`app/api/daycare/route.ts`

Update the CSS selectors to match your daycare's HTML structure:
```typescript
$('.news-item').each((_, element) => {
  const title = $(element).find('.news-title').text().trim()
  // ... customize selectors
})
```

Set up automatic scraping with a cron job or use a service like:
- Vercel Cron Jobs
- GitHub Actions
- Or call `POST /api/daycare` manually

## Deployment

### Self-hosted (Docker)
```dockerfile
# Create Dockerfile (example in project)
docker build -t family-info-screen .
docker run -p 3000:3000 --env-file .env family-info-screen
```

### Cloud (Vercel)
```bash
npm install -g vercel
vercel
```

## Next Steps

1. Set up OpenWeatherMap API key
2. Configure PostgreSQL database
3. Run migrations
4. Customize daycare scraper
5. Add clothing items to database
6. Build UI components (coming next!)
7. Deploy to production

## Troubleshooting

**Database connection issues:**
```bash
# Test connection
npx prisma db pull
```

**Prisma Client errors:**
```bash
# Regenerate client
npx prisma generate
```

**Port already in use:**
```bash
# Use different port
PORT=3001 npm run dev
```
