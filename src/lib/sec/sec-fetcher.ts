import { prisma } from '@/lib/prisma'

export async function fetchAndStoreFilings(ticker: string, accountId: string) {
  try {
    // First, get CIK from ticker
    const cikRes = await fetch(
      `https://www.sec.gov/files/company_tickers.json`,
      { headers: { 'User-Agent': 'SalesDayApp contact@example.com' }, signal: AbortSignal.timeout(10000) }
    )
    if (!cikRes.ok) return null
    const cikData = await cikRes.json()

    let cik: string | null = null
    for (const entry of Object.values(cikData) as any[]) {
      if (entry.ticker?.toUpperCase() === ticker.toUpperCase()) {
        cik = String(entry.cik_str).padStart(10, '0')
        break
      }
    }
    if (!cik) return null

    // Fetch filings
    const filingsRes = await fetch(
      `https://data.sec.gov/submissions/CIK${cik}.json`,
      { headers: { 'User-Agent': 'SalesDayApp contact@example.com' }, signal: AbortSignal.timeout(10000) }
    )
    if (!filingsRes.ok) return null
    const filingsData = await filingsRes.json()

    const recentFilings = filingsData?.filings?.recent || { form: [], filingDate: [], reportDate: [], primaryDocument: [], primaryDocDescription: [] }

    let count = 0
    for (let i = 0; i < (recentFilings as any).form?.length; i++) {
      const form = (recentFilings as any).form[i]
      if (form !== '10-K' && form !== '10-Q') continue

      const filingDate = new Date((recentFilings as any).filingDate[i])
      const periodEnd = new Date((recentFilings as any).reportDate[i])
      const doc = (recentFilings as any).primaryDocument[i]
      const rawUrl = `https://www.sec.gov/Archives/edgar/data/${cik}/${doc.replace(/-/g, '').replace(/\.txt$/i, '')}/${doc}`

      // Check if filing already exists before creating
      const existing = await prisma.secFiling.findFirst({
        where: { accountId, type: form, filingDate },
      })
      if (!existing) {
        await prisma.secFiling.create({
          data: {
            accountId,
            type: form,
            filingDate,
            periodEnd,
            rawUrl,
          },
        }).catch(() => {})
        count++
      }
    }

    return count
  } catch {
    return null
  }
}
