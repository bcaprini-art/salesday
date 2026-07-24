import { prisma } from '@/lib/prisma'
import { fetchCompanyNews } from './newsapi'
import { fetchRssFeed } from './rss'

export async function refreshNewsForAccount(accountId: string) {
  const account = await prisma.account.findUnique({ where: { id: accountId } })
  if (!account) return 0

  const allItems = [
    ...(await fetchCompanyNews(account.name, account.domain || '')),
  ]

  // Try RSS if domain is known
  if (account.domain) {
    const rssItems = await fetchRssFeed(
      `https://${account.domain}/blog/feed.rss`,
      `${account.domain} blog`
    )
    allItems.push(...rssItems)
  }

  // Deduplicate by URL
  const seen = new Set<string>()
  const unique = allItems.filter((item) => {
    if (seen.has(item.url)) return false
    seen.add(item.url)
    return true
  })

  // Store in DB — check for existing items by URL + accountId before inserting
  let added = 0
  for (const item of unique) {
    const existing = await prisma.newsItem.findFirst({
      where: { url: item.url, accountId: account.id },
    })
    if (!existing) {
      await prisma.newsItem.create({
        data: {
          source: item.source,
          title: item.title,
          url: item.url,
          summary: item.summary,
          publishedAt: item.publishedAt,
          accountId: account.id,
        },
      })
      added++
    }
  }

  return added
}

export async function refreshAllNews(userId: string) {
  const accounts = await prisma.account.findMany({ where: { userId } })
  let total = 0
  for (const account of accounts) {
    const count = await refreshNewsForAccount(account.id)
    total += count || 0
  }
  return total
}
