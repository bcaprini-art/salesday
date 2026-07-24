import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import { generateDailyDigest } from '@/lib/digest/generator'
import DigestView from '@/components/DigestView'

export default async function DigestPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  if (!user) redirect('/sign-in')

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  let digest = await prisma.dailyDigest.findUnique({
    where: { userId_date: { userId: user.id, date: today } },
  })

  const data = (digest?.content as any) || (await generateDailyDigest(user.id))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Daily Intelligence Briefing</h1>
          <p className="text-sm text-muted-foreground">{data.date}</p>
        </div>
        <form action="/api/news/refresh" method="POST" className="inline">
          <button
            type="submit"
            className="border px-4 py-2 rounded-md text-sm font-medium hover:bg-muted"
          >
            Refresh News
          </button>
        </form>
      </div>
      <DigestView data={data} />
    </div>
  )
}
