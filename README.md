# SalesDay — Bloomberg Terminal for Sales

A sales intelligence platform that gives sales reps a daily briefing on their target accounts, key people, competitors, and financials.

## Features

- **Account Tracking** — Add target accounts with company info, ticker, and domain
- **People Tracking** — Key contacts at each account with LinkedIn, email, notes
- **AI Company Enrichment** — Auto-generates company descriptions and competitor lists on account creation
- **News Aggregation** — Fetches news from NewsAPI and company RSS feeds
- **Stock Data** — Daily stock snapshots for public companies (Yahoo Finance)
- **SEC Filings** — 10-K and 10-Q filing discovery and AI summarization
- **Daily Digest** — AI-generated executive briefing with news, stock, filings, and people updates
- **Background Worker** — Scheduled daily digest generation at 7:00 AM

## Tech Stack

- **Frontend:** Next.js 14+ (App Router), Tailwind CSS, Recharts
- **Backend:** Next.js API routes
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** Clerk
- **AI:** OpenAI GPT-4o-mini
- **News:** NewsAPI, RSS
- **Stock:** Yahoo Finance API
- **SEC:** EDGAR API
- **Worker:** Node.js + node-cron (deployed on Railway)

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database (Neon recommended)
- Clerk account
- OpenAI API key
- NewsAPI key

### Setup

1. Clone the repo and install dependencies:

   ```bash
   cd salesday
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your credentials:

   ```bash
   cp .env.example .env.local
   ```

3. Run database migrations:

   ```bash
   npx prisma migrate dev --name init
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Visit `http://localhost:3000` and sign up.

### Background Worker

The worker runs separately and generates daily digests at 7:00 AM:

```bash
cd worker
npm install
npm start
```

## Deployment

### Frontend (Vercel)

```bash
npx vercel --prod
```

Set all environment variables in the Vercel dashboard.

### Worker (Railway)

1. Create a new Railway project from the `worker/` directory
2. Set `DATABASE_URL` in Railway environment variables
3. The worker starts automatically via the Procfile

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/accounts` | List accounts |
| POST | `/api/accounts` | Create account |
| GET | `/api/accounts/[id]` | Get account |
| PATCH | `/api/accounts/[id]` | Update account |
| DELETE | `/api/accounts/[id]` | Delete account |
| GET | `/api/people` | List people |
| POST | `/api/people` | Create person |
| GET | `/api/people/[id]` | Get person |
| PATCH | `/api/people/[id]` | Update person |
| DELETE | `/api/people/[id]` | Delete person |
| POST | `/api/news/refresh` | Refresh news for all accounts |
| POST | `/api/stock/refresh` | Refresh stock data |
| POST | `/api/sec/refresh` | Refresh SEC filings |
| GET | `/api/digest/today` | Get today's digest |
| POST | `/api/webhooks/clerk` | Clerk user sync webhook |

## Architecture

```
salesday/
├── prisma/schema.prisma    # Database schema
├── src/
│   ├── app/                # Next.js App Router pages & API
│   ├── components/         # React components
│   └── lib/                # Business logic
│       ├── ai.ts           # OpenAI client
│       ├── company-intel.ts # Company enrichment
│       ├── news/           # News aggregation
│       ├── stock/          # Stock data
│       ├── sec/            # SEC filings
│       └── digest/         # Daily digest generation
└── worker/                 # Background cron worker
```

## License

MIT
