import { auth } from '@clerk/nextjs/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const user = await prisma.user.findUnique({ where: { clerkId: userId } })
  const accountCount = await prisma.account.count({ where: { userId: user!.id } })
  const personCount = await prisma.person.count({ where: { userId: user!.id } })

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-3 gap-4">
        <div className="border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Target Accounts</div>
          <div className="text-3xl font-bold">{accountCount}</div>
        </div>
        <div className="border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Key People</div>
          <div className="text-3xl font-bold">{personCount}</div>
        </div>
        <div className="border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">Today's Digest</div>
          <div className="text-3xl font-bold">—</div>
        </div>
      </div>
    </div>
  )
}
