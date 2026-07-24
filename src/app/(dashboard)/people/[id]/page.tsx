import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function PersonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const { id } = await params

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) redirect('/sign-in')

  const person = await prisma.person.findFirst({
    where: { id, userId: user.id },
    include: {
      account: { select: { name: true, id: true } },
      newsItems: { orderBy: { publishedAt: 'desc' }, take: 10 },
    },
  })

  if (!person) return <div>Person not found</div>

  return (
    <div>
      <Link
        href="/people"
        className="text-sm text-muted-foreground hover:underline"
      >
        ← People
      </Link>
      <h1 className="text-2xl font-bold mt-1 mb-6">{person.name}</h1>

      <div className="grid grid-cols-2 gap-6">
        <div className="border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Details</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Title</dt>
              <dd>{person.title || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Account</dt>
              <dd>
                {person.account ? (
                  <Link
                    href={`/accounts/${person.account.id}`}
                    className="text-primary hover:underline"
                  >
                    {person.account.name}
                  </Link>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Email</dt>
              <dd>{person.email || '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">LinkedIn</dt>
              <dd>
                {person.linkedinUrl ? (
                  <a
                    href={person.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    View Profile
                  </a>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>
          {person.notes && (
            <div className="mt-4">
              <h3 className="text-sm font-medium text-muted-foreground mb-1">
                Notes
              </h3>
              <p className="text-sm whitespace-pre-wrap">{person.notes}</p>
            </div>
          )}
        </div>

        <div className="border rounded-lg p-4">
          <h2 className="font-semibold mb-3">Recent Mentions</h2>
          {person.newsItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No news mentions yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {person.newsItems.map((n) => (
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
