import { summarize } from './ai'

export interface CompanyIntel {
  description: string
  competitors: string[]
  isPublic: boolean
  ticker: string | null
}

/**
 * Verify a ticker exists by checking Yahoo Finance chart data
 */
async function verifyTicker(ticker: string): Promise<boolean> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=1d&interval=1d`,
      { signal: AbortSignal.timeout(5000) }
    )
    return res.ok
  } catch {
    return false
  }
}

export async function enrichAccount(name: string, domain: string): Promise<CompanyIntel> {
  // Use AI for description and competitors
  const prompt = `You are a sales intelligence analyst. For the company "${name}" (${domain}), provide:
1. A 2-3 sentence summary of what the company does
2. A list of their top 3-5 competitors
3. Their stock ticker symbol if they are a public company (e.g. AAPL for Apple, CAT for Caterpillar). If private, say null.

Format as JSON: { "description": "...", "competitors": ["...", "..."], "ticker": "CAT" or null }`

  const result = await summarize(prompt)
  let description = ''
  let competitors: string[] = []
  let ticker: string | null = null

  try {
    const parsed = JSON.parse(result)
    description = parsed.description || result
    competitors = parsed.competitors || []
    ticker = parsed.ticker || null
  } catch {
    description = result
  }

  // Verify the ticker against Yahoo Finance
  let isPublic = false
  if (ticker) {
    isPublic = await verifyTicker(ticker)
    if (!isPublic) ticker = null // AI hallucinated
  }

  return { description, competitors, isPublic, ticker }
}
