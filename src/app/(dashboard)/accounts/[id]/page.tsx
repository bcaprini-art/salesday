import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const { id } = await params

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) redirect('/sign-in')

  const account = await prisma.account.findFirst({
    where: { id, userId: user.id },
    include: {
      people: true,
      competitors: true,
      newsItems: {
        orderBy: { publishedAt: 'desc' },
        take: 10,
      },
    },
  })

  if (!account) return <div>Account not found</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link
            href="/accounts"
            className="text-sm text-muted-foreground hover:underline"
          >
            ← Accounts
          </Link>
          <h1 className="text-2xl font-bold mt-1">{account.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Company Info */}
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Company Info</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Domain</dt>
              <dd>{account.domain || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Industry</dt>
              <dd>{account.industry || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Ticker</dt>
              <dd>{account.ticker || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Public</dt>
              <dd>{account.isPublic ? 'Yes' : 'No'}</dd>
            </div>
          </dl>
          {account.description && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Description
              </h3>
              <p className="text-sm">{account.description}</p>
            </div>
          )}
        </div>

        {/* Key People */}
        <div className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Key People</h2>
            <Link
              href={`/people/new?accountId=${account.id}`}
              className="text-sm text-primary hover:underline"
            >
              + Add
            </Link>
          </div>
          {account.people.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No people added yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {account.people.map((p) => (
                <li key={p.id} className="text-sm">
                  <Link
                    href={`/people/${p.id}`}
                    className="font-medium hover:underline"
                  >
                    {p.name}
                  </Link>
                  {p.title && (
                    <span className="text-muted-foreground"> — {p.title}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Competitors */}
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Competitors</h2>
          {account.competitors.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No competitors tracked.
            </p>
          ) : (
            <ul className="space-y-1">
              {account.competitors.map((c) => (
                <li key={c.id} className="text-sm">
                  {c.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent News */}
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Recent News</h2>
          {account.newsItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No news yet. Refresh to fetch.
            </p>
          ) : (
            <ul className="space-y-2">
              {account.newsItems.map((n) => (
                <li key={n.id} className="text-sm">
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium hover:underline"
                  >
                    {n.title}
                  </a>
                  <span className="text-muted-foreground block text-xs">
                    {n.source} ·{' '}
                    {new Date(n.publishedAt).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
