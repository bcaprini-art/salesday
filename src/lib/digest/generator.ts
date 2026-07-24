import { prisma } from '@/lib/prisma'
import { summarizeDigest } from './summarizer'

export interface AccountDigest {
  name: string
  description: string | null
  industry: string | null
  ticker: string | null
  isPublic: boolean
  news: { title: string; url: string; source: string; summary: string | null; publishedAt: Date }[]
  stock: { close: number; changePercent: number } | null
  filings: { type: string; filingDate: Date; periodEnd: Date; summary: string | null; rawUrl: string }[]
  people: { name: string; title: string | null }[]
  competitors: string[]
}

export interface DailyDigestData {
  date: string
  summary: string
  accounts: AccountDigest[]
}

export async function generateDailyDigest(userId: string): Promise<DailyDigestData> {
  const accounts = await prisma.account.findMany({
    where: { userId },
    include: {
      people: { select: { name: true, title: true } },
      competitors: { select: { name: true } },
    },
  })

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const accountDigests: AccountDigest[] = await Promise.all(
    accounts.map(async (account) => {
      const [news, stock, filings] = await Promise.all([
        prisma.newsItem.findMany({
          where: { accountId: account.id, publishedAt: { gte: yesterday } },
          orderBy: { publishedAt: 'desc' },
          take: 10,
        }),
        account.ticker
          ? prisma.stockSnapshot.findMany({
              where: { accountId: account.id },
              orderBy: { date: 'desc' },
              take: 5,
            })
          : Promise.resolve([]),
        prisma.secFiling.findMany({
          where: { accountId: account.id },
          orderBy: { filingDate: 'desc' },
          take: 3,
        }),
      ])

      return {
        name: account.name,
        description: account.description,
        industry: account.industry,
        ticker: account.ticker,
        isPublic: account.isPublic,
        news: news.map((n) => ({
          title: n.title,
          url: n.url,
          source: n.source,
          summary: n.summary,
          publishedAt: n.publishedAt,
        })),
        stock: stock.length > 0
          ? { close: Number(stock[0].close), changePercent: Number(stock[0].changePercent) }
          : null,
        filings: filings.map((f) => ({
          type: f.type,
          filingDate: f.filingDate,
          periodEnd: f.periodEnd,
          summary: f.summary,
          rawUrl: f.rawUrl,
        })),
        people: account.people.map((p) => ({ name: p.name, title: p.title })),
        competitors: account.competitors.map((c) => c.name),
      }
    })
  )

  // Generate AI summary
  const summary = await summarizeDigest(accountDigests)

  const digestData: DailyDigestData = {
    date: today.toISOString().split('T')[0],
    summary,
    accounts: accountDigests,
  }

  // Store in DB
  await prisma.dailyDigest.upsert({
    where: { userId_date: { userId, date: today } },
    update: { content: digestData as any },
    create: { userId, date: today, content: digestData as any },
  })

  return digestData
}
