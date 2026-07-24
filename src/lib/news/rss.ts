export interface NewsItemInput {
  title: string
  url: string
  source: string
  publishedAt: Date
  summary: string | null
}

export async function fetchRssFeed(feedUrl: string, sourceName: string): Promise<NewsItemInput[]> {
  try {
    const res = await fetch(feedUrl, { signal: AbortSignal.timeout(8000) })
    if (!res.ok) return []
    const text = await res.text()

    // Simple XML parser for RSS items
    const items: NewsItemInput[] = []
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi
    let match

    while ((match = itemRegex.exec(text)) !== null) {
      const item = match[1]
      const title = item.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] || ''
      const link = item.match(/<link[^>]*>([^<]*)<\/link>/i)?.[1] || ''
      const desc = item.match(/<description[^>]*>([^<]*)<\/description>/i)?.[1] || ''
      const pubDate = item.match(/<pubDate[^>]*>([^<]*)<\/pubDate>/i)?.[1]

      if (title && link) {
        items.push({
          title: title.replace(/<!\[CDATA\[|\]\]>/g, '').trim(),
          url: link.trim(),
          source: sourceName,
          publishedAt: pubDate ? new Date(pubDate) : new Date(),
          summary: desc.replace(/<!\[CDATA\[|\]\]>/g, '').trim().slice(0, 500) || null,
        })
      }
    }

    return items
  } catch {
    return []
  }
}
