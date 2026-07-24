import { summarize } from '@/lib/ai'

export async function summarizeFiling(rawUrl: string, type: string, companyName: string): Promise<string | null> {
  try {
    // Fetch the filing text (first 50KB to stay within token limits)
    const res = await fetch(rawUrl, {
      headers: { 'User-Agent': 'SalesDayApp contact@example.com' },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) return null

    const text = await res.text()
    const truncated = text.slice(0, 50000) // ~12K tokens

    const prompt = `You are a financial analyst. Summarize the following ${type} filing for ${companyName} in 3-4 paragraphs covering:
1. Business overview and key developments
2. Financial highlights (revenue, profit, key metrics)
3. Risk factors mentioned
4. Management's discussion of operations

FILING TEXT:
${truncated.slice(0, 40000)}`

    return await summarize(prompt)
  } catch {
    return null
  }
}
