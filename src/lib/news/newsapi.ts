const NEWSAPI_KEY = process.env.NEWSAPI_KEY
const BASE = 'https://newsapi.org/v2'

interface RawArticle {
  title: string
  url: string
  description: string
  publishedAt: string
  source: { name: string }
}

export interface NewsItemInput {
  title: string
  url: string
  source: string
  publishedAt: Date
  summary: string | null
}

export async function fetchCompanyNews(companyName: string, domain: string): Promise<NewsItemInput[]> {
  if (!NEWSAPI_KEY) return []
  try {
    const res = await fetch(
      `${BASE}/everything?q=${encodeURIComponent(companyName)}&apiKey=${NEWSAPI_KEY}&pageSize=10&sortBy=publishedAt&language=en`,
      { signal: AbortSignal.timeout(10000) }
    )
    if (!res.ok) return []
    const data = await res.json()
    return (data.articles || []).map((a: RawArticle) => ({
      title: a.title,
      url: a.url,
      source: 'newsapi',
      publishedAt: new Date(a.publishedAt),
      summary: a.description || null,
    }))
  } catch {
    return []
  }
}
