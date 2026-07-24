import NewsCard from './NewsCard'
import StockChart from './StockChart'

interface AccountDigest {
  name: string
  description: string | null
  industry: string | null
  ticker: string | null
  isPublic: boolean
  news: any[]
  stock: any | null
  filings: any[]
  people: { name: string; title: string | null }[]
  competitors: string[]
}

interface DigestViewProps {
  data: {
    date: string
    summary: string
    accounts: AccountDigest[]
  }
}

export default function DigestView({ data }: DigestViewProps) {
  if (!data?.accounts || data.accounts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No accounts tracked yet. Add target accounts to start receiving daily intelligence briefings.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Executive Summary */}
      <div className="border rounded-lg p-6 bg-muted/20">
        <h2 className="font-semibold mb-3 text-lg">Executive Summary</h2>
        <div className="text-sm leading-relaxed whitespace-pre-wrap">{data.summary}</div>
      </div>

      {/* Per-Account Sections */}
      {data.accounts.map((account) => (
        <div key={account.name} className="border rounded-lg overflow-hidden">
          {/* Account Header */}
          <div className="bg-muted/30 px-4 py-3 border-b flex items-center justify-between">
            <div>
              <h2 className="font-semibold">{account.name}</h2>
              {account.description && (
                <p className="text-xs text-muted-foreground mt-0.5">{account.description}</p>
              )}
            </div>
            {account.ticker && (
              <span className="text-xs font-mono bg-background px-2 py-1 rounded border">
                {account.ticker}
              </span>
            )}
          </div>

          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* News Column */}
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
                  <span>📰</span> News
                </h3>
                <div className="space-y-2">
                  {account.news?.length > 0 ? (
                    account.news.slice(0, 5).map((n: any, i: number) => (
                      <NewsCard key={i} {...n} />
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No recent news</p>
                  )}
                </div>
              </div>

              {/* Stock Column */}
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
                  <span>📈</span> Stock
                </h3>
                {account.stock ? (
                  <div>
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-2xl font-bold">${Number(account.stock.close).toFixed(2)}</span>
                      <span className={Number(account.stock.changePercent) >= 0 ? 'text-green-600 text-sm' : 'text-red-600 text-sm'}>
                        {Number(account.stock.changePercent) >= 0 ? '+' : ''}{Number(account.stock.changePercent).toFixed(2)}%
                      </span>
                    </div>
                    <StockChart
                      data={[{ date: account.stock.date, close: Number(account.stock.close) }]}
                      ticker={account.ticker || ''}
                    />
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {account.isPublic ? 'No recent stock data' : 'Private company'}
                  </p>
                )}

                {/* SEC Filings */}
                <div className="mt-4">
                  <h4 className="text-xs font-semibold text-muted-foreground mb-1">SEC Filings</h4>
                  {account.filings?.length > 0 ? (
                    <ul className="space-y-1">
                      {account.filings.map((f: any, i: number) => (
                        <li key={i}>
                          <a
                            href={f.rawUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            {f.type} — {new Date(f.filingDate).toLocaleDateString()}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">No recent filings</p>
                  )}
                </div>
              </div>

              {/* People & Competitors Column */}
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
                  <span>👤</span> Key People
                </h3>
                {account.people?.length > 0 ? (
                  <ul className="space-y-1 mb-4">
                    {account.people.map((p: any, i: number) => (
                      <li key={i} className="text-xs">
                        <span className="font-medium">{p.name}</span>
                        {p.title && <span className="text-muted-foreground"> — {p.title}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground mb-4">No people tracked</p>
                )}

                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1">
                  <span>🏢</span> Competitors
                </h3>
                {account.competitors?.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {account.competitors.map((c: string, i: number) => (
                      <span key={i} className="text-xs bg-muted px-2 py-0.5 rounded">
                        {c}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">No competitors tracked</p>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
