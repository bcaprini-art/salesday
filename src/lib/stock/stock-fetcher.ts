import { prisma } from '@/lib/prisma'

interface YahooChartResult {
  meta: { regularMarketPrice: number; previousClose: number; currency: string }
  timestamp: number[]
  indicators: {
    quote: Array<{
      open: number[]
      close: number[]
      high: number[]
      low: number[]
      volume: number[]
    }>
  }
}

export async function fetchAndStoreStockData(ticker: string, accountId: string) {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=1mo&interval=1d`,
      { signal: AbortSignal.timeout(10000) }
    )
    if (!res.ok) return null

    const data = await res.json()
    const result: YahooChartResult | undefined = data?.chart?.result?.[0]
    if (!result) return null

    const timestamps = result.timestamp || []
    const quote = result.indicators?.quote?.[0]
    if (!quote) return null

    let count = 0
    for (let i = 0; i < timestamps.length; i++) {
      const date = new Date(timestamps[i] * 1000)
      const open = quote.open[i]
      const close = quote.close[i]
      const high = quote.high[i]
      const low = quote.low[i]
      const volume = quote.volume[i]

      if (close == null || open == null) continue

      const changePercent = result.meta.previousClose
        ? ((close - result.meta.previousClose) / result.meta.previousClose) * 100
        : 0

      await prisma.stockSnapshot.upsert({
        where: { accountId_date: { accountId, date } },
        update: { open, close, high, low, volume, changePercent },
        create: {
          accountId,
          date,
          open: open ?? 0,
          close: close ?? 0,
          high: high ?? 0,
          low: low ?? 0,
          volume: BigInt(Math.round(volume ?? 0)),
          changePercent,
        },
      }).catch(() => {})
      count++
    }

    return count
  } catch {
    return null
  }
}

export async function fetchLatestPrice(ticker: string): Promise<{ price: number; change: number; changePercent: number } | null> {
  try {
    const res = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?range=1d&interval=1d`,
      { signal: AbortSignal.timeout(8000) }
    )
    if (!res.ok) return null
    const data = await res.json()
    const result = data?.chart?.result?.[0]
    if (!result) return null
    const meta = result.meta
    return {
      price: meta.regularMarketPrice,
      change: meta.regularMarketPrice - meta.previousClose,
      changePercent: ((meta.regularMarketPrice - meta.previousClose) / meta.previousClose) * 100,
    }
  } catch {
    return null
  }
}
