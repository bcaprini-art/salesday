import { summarize } from '@/lib/ai'

export interface AccountDigest {
  name: string
  description: string | null
  industry: string | null
  ticker: string | null
  isPublic: boolean
  news: { title: string; url: string; source: string; summary: string | null; publishedAt: Date }[]
  stock: any | null
  filings: { type: string; filingDate: Date; periodEnd: Date; summary: string | null; rawUrl: string }[]
  people: { name: string; title: string | null }[]
  competitors: string[]
}

export async function summarizeDigest(accounts: AccountDigest[]): Promise<string> {
  if (accounts.length === 0) {
    return 'No accounts tracked yet. Add target accounts to start receiving daily intelligence briefings.'
  }

  const digestSummary = accounts.map((a) => {
    const newsItems = a.news.slice(0, 3).map((n) => `- ${n.title}`).join('\n')
    const stockInfo = a.stock
      ? `Close: $${Number(a.stock.close).toFixed(2)}, Change: ${Number(a.stock.changePercent).toFixed(2)}%`
      : a.isPublic ? 'No recent stock data' : 'Private company'
    const filings = a.filings.slice(0, 2).map((f) => `- ${f.type} filed ${new Date(f.filingDate).toLocaleDateString()}`).join('\n')
    const people = a.people.map((p) => p.name).join(', ')

    return `
### ${a.name}${a.ticker ? ` (${a.ticker})` : ''}
Industry: ${a.industry || 'N/A'}
Description: ${a.description || 'N/A'}
Stock: ${stockInfo}
News:
${newsItems || 'No recent news'}
Filings:
${filings || 'No recent filings'}
Key People: ${people || 'None tracked'}
Competitors: ${a.competitors.join(', ') || 'None'}
`
  }).join('\n---\n')

  const prompt = `You are a sales intelligence briefing writer. Today's date is ${new Date().toLocaleDateString()}. Write a concise, actionable briefing for a sales rep based on the following account intelligence:

${digestSummary}

Write a 3-5 paragraph executive summary covering:
1. Major company news that impacts sales strategy or positioning
2. Notable stock movements or financial developments
3. Key personnel or competitive changes worth noting
4. Actionable talking points or insights for sales conversations

Keep it direct and actionable. The rep needs to be informed in under 2 minutes. Do not use markdown formatting in your response — just plain paragraphs.`

  return await summarize(prompt)
}
